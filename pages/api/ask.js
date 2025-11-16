import fs from 'fs'
import path from 'path'
import crypto from 'crypto'
import https from 'https'

// In-memory cache (replace with Redis in production)
const cache = new Map()

// Profanity filter - basic words to block (expand for production)
const profanityWords = ['badword1', 'badword2'] // Add actual profanity list

function sanitizeInput(text) {
  if (!text || typeof text !== 'string') return ''
  
  // Remove HTML tags
  let sanitized = text.replace(/<[^>]*>/g, '')
  
  // Remove script tags
  sanitized = sanitized.replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
  
  // Check for profanity
  const lowerText = sanitized.toLowerCase()
  for (const word of profanityWords) {
    if (lowerText.includes(word)) {
      return null // Block profanity
    }
  }
  
  // Limit length
  if (sanitized.length > 500) {
    sanitized = sanitized.substring(0, 500)
  }
  
  return sanitized.trim()
}

function getCacheKey(type, questionIdOrText) {
  const hash = crypto.createHash('sha256')
  hash.update(`${type}:${questionIdOrText}`)
  return hash.digest('hex')
}

async function callOpenAI(question) {
  return new Promise((resolve, reject) => {
    const apiKey = process.env.OPENAI_API_KEY
    
    if (!apiKey) {
      reject(new Error('OpenAI API key not configured'))
      return
    }

    const systemPrompt = `You are a government communications assistant for Telangana Transport Department. 
Respond ONLY in Telugu language. 
Keep answers concise (100-140 words). 
Do not make policy commitments or promises. 
Be factual, respectful, and official in tone.
End the reply with 'నమస్తే.' (Namasthe in Telugu).
Focus on transport and road safety topics.`

    const requestBody = {
      model: 'gpt-4o',
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: question }
      ],
      max_tokens: 300,
      temperature: 0.7
    }

    let data
    try {
      data = JSON.stringify(requestBody)
    } catch (err) {
      reject(new Error(`Failed to stringify request body: ${err.message}`))
      return
    }

    // Convert to buffer for accurate byte length
    const dataBuffer = Buffer.from(data, 'utf8')

    const options = {
      hostname: 'api.openai.com',
      path: '/v1/chat/completions',
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`,
        'Content-Length': dataBuffer.length
      }
    }

    const req = https.request(options, (res) => {
      let responseData = ''
      res.on('data', (chunk) => {
        responseData += chunk
      })
      res.on('end', () => {
        if (res.statusCode === 200) {
          try {
            const result = JSON.parse(responseData)
            const answer = result.choices[0]?.message?.content || ''
            resolve(answer.trim())
          } catch (err) {
            reject(new Error('Failed to parse OpenAI response'))
          }
        } else {
          reject(new Error(`OpenAI API error: ${res.statusCode} - ${responseData.substring(0, 200)}`))
        }
      })
    })

    req.on('error', (error) => {
      reject(new Error(`Request error: ${error.message}`))
    })

    // Write the buffer instead of string
    req.write(dataBuffer)
    req.end()
  })
}

// Convert Telugu text to romanized/English phonetic form for better pronunciation
async function convertTeluguToRomanized(teluguText) {
  return new Promise((resolve, reject) => {
    const apiKey = process.env.OPENAI_API_KEY
    
    if (!apiKey) {
      // If OpenAI not available, return original text
      resolve(teluguText)
      return
    }

    const prompt = `Convert the following Telugu text to romanized Telugu (Telugu written in English/Latin script with proper phonetic spelling). 
Keep the meaning and structure exactly the same. Use standard Telugu romanization (like "namasthe" for నమస్తే, "telangana" for తెలంగాణ).
Only return the romanized text, nothing else.

Telugu text: ${teluguText}`

    const data = JSON.stringify({
      model: 'gpt-4o-mini',
      messages: [
        { role: 'user', content: prompt }
      ],
      max_tokens: 500,
      temperature: 0.3
    })

    const options = {
      hostname: 'api.openai.com',
      path: '/v1/chat/completions',
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`,
        'Content-Length': data.length
      }
    }

    const req = https.request(options, (res) => {
      let responseData = ''
      res.on('data', (chunk) => {
        responseData += chunk
      })
      res.on('end', () => {
        if (res.statusCode === 200) {
          try {
            const result = JSON.parse(responseData)
            const romanized = result.choices[0]?.message?.content?.trim() || teluguText
            resolve(romanized)
          } catch (err) {
            console.error('Failed to parse romanization response, using original:', err)
            resolve(teluguText)
          }
        } else {
          console.error('Romanization failed, using original text')
          resolve(teluguText)
        }
      })
    })

    req.on('error', (error) => {
      console.error('Romanization error, using original:', error.message)
      resolve(teluguText)
    })

    req.write(data)
    req.end()
  })
}

// Google Cloud TTS for natural Telugu pronunciation (using REST API)
async function callGoogleCloudTTS(text) {
  return new Promise((resolve, reject) => {
    const apiKey = process.env.GOOGLE_CLOUD_API_KEY
    
    if (!apiKey) {
      reject(new Error('Google Cloud API key not configured'))
      return
    }

    // Clean and validate text
    if (!text || typeof text !== 'string' || text.trim().length === 0) {
      reject(new Error('Text is empty or invalid'))
      return
    }

    let processedText = text.trim()
    
    // Clean up the text
    processedText = processedText
      .replace(/\s+/g, ' ')
      .replace(/\s+([.,।!?])/g, '$1')
      .trim()

    console.log('Using Google Cloud TTS for natural Telugu pronunciation')
    console.log('Text preview:', processedText.substring(0, 100))

    // Use Telugu Wavenet voice for most natural pronunciation
    // Options: te-IN-Wavenet-A (Female), te-IN-Wavenet-B (Male), te-IN-Wavenet-C (Female), te-IN-Wavenet-D (Male)
    const requestBody = {
      input: { text: processedText },
      voice: {
        languageCode: 'te-IN',
        name: 'te-IN-Wavenet-A', // Natural female Telugu voice - best for Telugu
        ssmlGender: 'FEMALE'
      },
      audioConfig: {
        audioEncoding: 'MP3',
        speakingRate: 0.7, // 50% slower (0.7 = 70% speed)
        pitch: 0,
        volumeGainDb: 0
      }
    }

    const data = JSON.stringify(requestBody)
    const dataBuffer = Buffer.from(data, 'utf8')

    const options = {
      hostname: 'texttospeech.googleapis.com',
      path: `/v1/text:synthesize?key=${apiKey}`,
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Content-Length': dataBuffer.length
      }
    }

    const req = https.request(options, (res) => {
      let responseData = ''
      res.on('data', (chunk) => {
        responseData += chunk
      })
      res.on('end', () => {
        if (res.statusCode === 200) {
          try {
            const result = JSON.parse(responseData)
            const audioContent = result.audioContent
            if (audioContent) {
              const audioUrl = `data:audio/mp3;base64,${audioContent}`
              console.log('Google Cloud TTS audio generated successfully')
              resolve(audioUrl)
            } else {
              reject(new Error('No audio content in response'))
            }
          } catch (err) {
            reject(new Error(`Failed to parse Google Cloud TTS response: ${err.message}`))
          }
        } else {
          reject(new Error(`Google Cloud TTS API error: ${res.statusCode} - ${responseData.substring(0, 200)}`))
        }
      })
    })

    req.on('error', (error) => {
      reject(new Error(`Google Cloud TTS request error: ${error.message}`))
    })

    req.write(dataBuffer)
    req.end()
  })
}


async function callElevenLabs(text, voiceId) {
  return new Promise(async (resolve, reject) => {
    const apiKey = process.env.ELEVENLABS_API_KEY
    
    if (!apiKey) {
      reject(new Error('ElevenLabs API key not configured'))
      return
    }

    // Clean and validate text
    if (!text || typeof text !== 'string' || text.trim().length === 0) {
      reject(new Error('Text is empty or invalid'))
      return
    }

    // Enhanced Telugu text processing for better pronunciation with Minister's voice
    let processedText = text.trim()
    
    // Clean up the text: remove extra spaces, ensure proper formatting
    processedText = processedText
      .replace(/\s+/g, ' ')  // Replace multiple spaces with single space
      .replace(/\s+([.,।!?])/g, '$1')  // Remove space before punctuation
      .trim()

    // Add pauses for better pronunciation (SSML-like approach)
    // Add slight pauses after punctuation for clearer speech
    processedText = processedText
      .replace(/([।.])/g, '$1 ')  // Add space after Telugu full stop
      .replace(/([,])/g, '$1 ')    // Add space after comma
      .replace(/\s+/g, ' ')        // Normalize spaces again
      .trim()

    console.log('Using enhanced Telugu text processing with Minister voice clone')
    console.log('Text preview:', processedText.substring(0, 100))

    // Optimized settings for Telugu pronunciation with cloned voice
    // Using multilingual_v2 model which supports Telugu better
    const requestBody = {
      text: processedText,
      model_id: 'eleven_multilingual_v2',  // Best model for Telugu
      voice_settings: {
        stability: 0.65,  // Higher stability for consistent pronunciation
        similarity_boost: 0.85,  // Higher for better voice cloning match
        style: 0.3,  // Lower style for more natural, less dramatic speech
        use_speaker_boost: true,  // Enhance voice characteristics
        speed: 0.75  // Slightly faster than 0.7 for more natural flow (still slower)
      }
    }

    // Convert to JSON string
    let data
    try {
      data = JSON.stringify(requestBody)
    } catch (err) {
      reject(new Error(`Failed to stringify request body: ${err.message}`))
      return
    }

    // Convert to buffer to get accurate byte length
    const dataBuffer = Buffer.from(data, 'utf8')

    const options = {
      hostname: 'api.elevenlabs.io',
      path: `/v1/text-to-speech/${voiceId}`,
      method: 'POST',
      headers: {
        'xi-api-key': apiKey,
        'Content-Type': 'application/json',
        'Content-Length': dataBuffer.length,
        'Accept': 'audio/mpeg'
      }
    }

    const req = https.request(options, (res) => {
      const audioChunks = []
      
      res.on('data', (chunk) => {
        audioChunks.push(chunk)
      })
      
      res.on('end', () => {
        if (res.statusCode === 200) {
          const audioBuffer = Buffer.concat(audioChunks)
          const base64Audio = audioBuffer.toString('base64')
          const audioUrl = `data:audio/mpeg;base64,${base64Audio}`
          resolve(audioUrl)
        } else {
          const errorText = Buffer.concat(audioChunks).toString()
          let errorMessage = `ElevenLabs API error: ${res.statusCode}`
          try {
            const errorJson = JSON.parse(errorText)
            errorMessage += ` - ${errorJson.detail || errorJson.message || errorText.substring(0, 200)}`
          } catch {
            errorMessage += ` - ${errorText.substring(0, 200)}`
          }
          reject(new Error(errorMessage))
        }
      })
    })

    req.on('error', (error) => {
      reject(new Error(`Request error: ${error.message}`))
    })

    // Write the buffer instead of string
    req.write(dataBuffer)
    req.end()
  })
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' })
  }

  try {
    const { type, questionId, question } = req.body

    // Validate input
    if (!type || (type !== 'predefined' && type !== 'custom')) {
      return res.status(400).json({ error: 'Invalid type. Must be "predefined" or "custom"' })
    }

    // Check cache first
    const cacheKey = getCacheKey(type, type === 'predefined' ? questionId : question)
    if (cache.has(cacheKey)) {
      const cached = cache.get(cacheKey)
      return res.status(200).json({
        text: cached.text,
        audioUrl: cached.audioUrl,
        cached: true
      })
    }

    let answerText = ''

    if (type === 'predefined') {
      // Handle predefined question
      if (!questionId) {
        return res.status(400).json({ error: 'Question ID is required for predefined questions' })
      }

      // Load questions from JSON
      const questionsPath = path.join(process.cwd(), 'public', 'data', 'questions.json')
      const questionsData = JSON.parse(fs.readFileSync(questionsPath, 'utf8'))
      const selectedQuestion = questionsData.questions.find(q => q.id === questionId)

      if (!selectedQuestion) {
        return res.status(404).json({ error: 'Question not found' })
      }

      // ALWAYS use Telugu answer (answer_te) - English answers are only for testing specific questions
      // If you want English for specific questions, add a flag like "use_english: true" in the question
      answerText = selectedQuestion.answer_te || 'సమాధానం అందుబాటులో లేదు.'

    } else if (type === 'custom') {
      // Handle custom question
      if (!question || typeof question !== 'string') {
        return res.status(400).json({ error: 'Question text is required for custom questions' })
      }

      // Sanitize input
      const sanitizedQuestion = sanitizeInput(question)
      
      if (!sanitizedQuestion) {
        return res.status(400).json({ 
          error: 'మీ ప్రశ్న అనుమతించబడదు. దయచేసి మరొక ప్రశ్న అడగండి.' 
        })
      }

      // Call OpenAI to generate answer
      try {
        console.log('Calling OpenAI for custom question:', sanitizedQuestion.substring(0, 50))
        answerText = await callOpenAI(sanitizedQuestion)
        console.log('OpenAI response received, length:', answerText.length)
      } catch (err) {
        console.error('OpenAI error details:', err.message)
        console.error('Full OpenAI error:', err)
        return res.status(500).json({ 
          error: `AI సమాధానం ఉత్పత్తి చేయడంలో దోషం సంభవించింది: ${err.message}. దయచేసి మళ్లీ ప్రయత్నించండి.` 
        })
      }
    }

    // Generate audio using ElevenLabs (for both predefined and custom questions)
    const voiceId = process.env.ELEVEN_VOICE_ID
    const elevenLabsKey = process.env.ELEVENLABS_API_KEY
    
    if (!voiceId) {
      console.error('ELEVEN_VOICE_ID not found in environment variables')
      return res.status(500).json({ error: 'Voice ID not configured. Please check .env.local file.' })
    }

    if (!elevenLabsKey) {
      console.error('ELEVENLABS_API_KEY not found in environment variables')
      return res.status(500).json({ error: 'ElevenLabs API key not configured. Please check .env.local file.' })
    }

    if (!answerText || answerText.trim().length === 0) {
      return res.status(500).json({ error: 'Answer text is empty. Cannot generate audio.' })
    }

    let audioUrl = ''
    try {
      console.log('Generating audio for text length:', answerText.length)
      console.log('Text preview:', answerText.substring(0, 100))
      // Ensure text is properly cleaned
      const cleanText = answerText.trim().replace(/\s+/g, ' ')
      
      // Use ElevenLabs with Minister's cloned voice + improved Telugu pronunciation
      // Enhanced settings for better Telugu pronunciation while keeping Minister's voice
      console.log('Using ElevenLabs with Minister voice clone + enhanced Telugu pronunciation')
      audioUrl = await callElevenLabs(cleanText, voiceId)
      console.log('Audio generated successfully, length:', audioUrl ? audioUrl.length : 0)
    } catch (err) {
      console.error('ElevenLabs error details:', err.message)
      console.error('Full error:', err)
      // Still return text answer even if audio fails, but log the error
      return res.status(200).json({
        text: answerText,
        audioUrl: null,
        error: `Audio generation failed: ${err.message}. Text answer is available.`
      })
    }

    // Cache the result
    cache.set(cacheKey, {
      text: answerText,
      audioUrl: audioUrl,
      timestamp: Date.now()
    })

    // Return response
    return res.status(200).json({
      text: answerText,
      audioUrl: audioUrl
    })

  } catch (error) {
    console.error('API error:', error)
    console.error('Error stack:', error.stack)
    return res.status(500).json({ 
      error: error.message || 'Internal server error',
      details: process.env.NODE_ENV === 'development' ? error.stack : undefined
    })
  }
}


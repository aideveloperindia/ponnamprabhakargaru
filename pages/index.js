import { useState, useRef, useEffect } from 'react'
import axios from 'axios'
import Head from 'next/head'

export default function Home() {
  const [activeTab, setActiveTab] = useState('talk-to-minister')
  const [predefinedQuestions, setPredefinedQuestions] = useState([])
  const [selectedQuestionId, setSelectedQuestionId] = useState('')
  const [customQuestion, setCustomQuestion] = useState('')
  const [answer, setAnswer] = useState('')
  const [audioUrl, setAudioUrl] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')
  const audioRef = useRef(null)

  // Load predefined questions on mount
  useEffect(() => {
    fetch('/data/questions.json')
      .then(res => res.json())
      .then(data => setPredefinedQuestions(data.questions || []))
      .catch(err => console.error('Error loading questions:', err))
  }, [])

  const handlePredefinedQuestion = async () => {
    if (!selectedQuestionId) {
      setError('దయచేసి ప్రశ్నను ఎంచుకోండి')
      return
    }

    setIsLoading(true)
    setError('')
    setAnswer('')
    setAudioUrl('')

    try {
      const response = await axios.post('/api/ask', {
        type: 'predefined',
        questionId: selectedQuestionId
      })

      setAnswer(response.data.text)
      setAudioUrl(response.data.audioUrl || null)
      
      // Show warning if audio generation failed but text is available
      if (response.data.error && response.data.audioUrl === null) {
        setError(`⚠️ ${response.data.error}`)
      }
    } catch (err) {
      console.error('API Error:', err)
      const errorMsg = err.response?.data?.error || err.message || 'దోషం సంభవించింది. దయచేసి మళ్లీ ప్రయత్నించండి.'
      setError(errorMsg)
    } finally {
      setIsLoading(false)
    }
  }

  const handleCustomQuestion = async () => {
    if (!customQuestion.trim()) {
      setError('దయచేసి ప్రశ్నను టైప్ చేయండి')
      return
    }

    setIsLoading(true)
    setError('')
    setAnswer('')
    setAudioUrl('')

    try {
      const response = await axios.post('/api/ask', {
        type: 'custom',
        question: customQuestion.trim()
      })

      setAnswer(response.data.text)
      setAudioUrl(response.data.audioUrl || null)
      setCustomQuestion('') // Clear input after successful submission
      
      // Show warning if audio generation failed but text is available
      if (response.data.error && response.data.audioUrl === null) {
        setError(`⚠️ ${response.data.error}`)
      }
    } catch (err) {
      console.error('API Error:', err)
      const errorMsg = err.response?.data?.error || err.message || 'దోషం సంభవించింది. దయచేసి మళ్లీ ప్రయత్నించండి.'
      setError(errorMsg)
    } finally {
      setIsLoading(false)
    }
  }

  const downloadBadge = () => {
    const canvas = document.createElement('canvas')
    canvas.width = 400
    canvas.height = 200
    const ctx = canvas.getContext('2d')
    
    // Background gradient
    const gradient = ctx.createLinearGradient(0, 0, 400, 200)
    gradient.addColorStop(0, '#667eea')
    gradient.addColorStop(1, '#764ba2')
    ctx.fillStyle = gradient
    ctx.fillRect(0, 0, 400, 200)
    
    // Text
    ctx.fillStyle = 'white'
    ctx.font = 'bold 24px Inter'
    ctx.textAlign = 'center'
    ctx.fillText('Appreciation', 200, 60)
    ctx.font = '20px Inter'
    ctx.fillText('Transport Department', 200, 100)
    ctx.font = '16px Inter'
    ctx.fillText('Telangana Government', 200, 130)
    
    // Download
    canvas.toBlob(blob => {
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = 'appreciation-badge.png'
      a.click()
      URL.revokeObjectURL(url)
    })
  }

  return (
    <>
      <Head>
        <title>Telangana Transport - Minister AI Response</title>
        <meta name="description" content="Talk to Minister and Phone with Ponnam - AI-powered Q&A for Transport & Road Safety" />
      </Head>

      <div className="min-h-screen bg-gradient-to-br from-purple-600 via-blue-600 to-indigo-800">
        {/* Header */}
        <header className="glass-effect border-b border-white/20">
          <div className="container mx-auto px-4 py-4">
            <div className="flex items-center justify-between flex-wrap gap-4">
              {/* CM Photo Left */}
              <div className="w-24 h-24 md:w-32 md:h-32 rounded-full overflow-hidden border-4 border-white shadow-xl">
                <img 
                  src="/media/CM.png" 
                  alt="CM" 
                  className="w-full h-full object-cover bg-gradient-to-br from-blue-400 to-purple-500"
                  onError={(e) => {
                    e.target.style.display = 'none'
                    e.target.parentElement.innerHTML = '<div class="w-full h-full bg-gradient-to-br from-blue-400 to-purple-500 flex items-center justify-center text-white font-bold text-xs">CM</div>'
                  }}
                />
              </div>

              {/* Government Logo Center */}
              <div className="flex-1 flex justify-center">
                <div className="w-32 h-32 md:w-40 md:h-40 rounded-full bg-white shadow-2xl flex items-center justify-center border-4 border-yellow-400">
                  <img 
                    src="/media/Telangana-LOGO.png" 
                    alt="Telangana Government Logo" 
                    className="w-full h-full object-contain p-4"
                    onError={(e) => {
                      e.target.style.display = 'none'
                      e.target.parentElement.innerHTML = '<div class="text-4xl font-bold text-gov-blue">తెలంగాణ</div>'
                    }}
                  />
                </div>
              </div>

              {/* Minister Photo Right */}
              <div className="w-24 h-24 md:w-32 md:h-32 rounded-full overflow-hidden border-4 border-white shadow-xl">
                <img 
                  src="/media/Sri-Ponnam-Prabhakar.jpg" 
                  alt="Minister Ponnam Prabhakar" 
                  className="w-full h-full object-cover bg-gradient-to-br from-purple-400 to-pink-500"
                  onError={(e) => {
                    e.target.style.display = 'none'
                    e.target.parentElement.innerHTML = '<div class="w-full h-full bg-gradient-to-br from-purple-400 to-pink-500 flex items-center justify-center text-white font-bold text-xs">Minister</div>'
                  }}
                />
              </div>
            </div>
          </div>
        </header>

        {/* Main Content */}
        <main className="container mx-auto px-4 py-8 md:py-12">
          {/* Tab Navigation */}
          <div className="flex justify-center mb-8">
            <div className="glass-effect rounded-full p-2 flex gap-2">
              <button
                onClick={() => setActiveTab('talk-to-minister')}
                className={`px-8 py-3 rounded-full font-semibold transition-all duration-300 ${
                  activeTab === 'talk-to-minister'
                    ? 'bg-white text-purple-600 shadow-lg scale-105'
                    : 'text-white hover:bg-white/20'
                }`}
              >
                💬 Talk to Minister
              </button>
              <button
                onClick={() => setActiveTab('phone-with-ponnam')}
                className={`px-8 py-3 rounded-full font-semibold transition-all duration-300 ${
                  activeTab === 'phone-with-ponnam'
                    ? 'bg-white text-purple-600 shadow-lg scale-105'
                    : 'text-white hover:bg-white/20'
                }`}
              >
                📞 Phone with Ponnam
              </button>
            </div>
          </div>

          {/* Content Cards */}
          <div className="max-w-4xl mx-auto">
            {/* Talk to Minister Section */}
            {activeTab === 'talk-to-minister' && (
              <div className="card animate-fadeIn">
                <div className="text-center mb-6">
                  <h2 className="text-3xl md:text-4xl font-bold text-gray-800 mb-2">
                    💬 Talk to Minister
                  </h2>
                  <p className="text-gray-600">Select a predefined question to get an answer</p>
                </div>

                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      Select a Question (ప్రశ్నను ఎంచుకోండి)
                    </label>
                    <select
                      value={selectedQuestionId}
                      onChange={(e) => setSelectedQuestionId(e.target.value)}
                      className="input-field text-gray-800"
                    >
                      <option value="">-- Select a question --</option>
                      {predefinedQuestions.map((q) => (
                        <option key={q.id} value={q.id}>
                          {q.question_en}
                        </option>
                      ))}
                    </select>
                  </div>

                  <button
                    onClick={handlePredefinedQuestion}
                    disabled={isLoading || !selectedQuestionId}
                    className="btn-primary w-full disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {isLoading ? (
                      <span className="flex items-center justify-center">
                        <svg className="animate-spin h-5 w-5 mr-2" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                        </svg>
                        Processing...
                      </span>
                    ) : (
                      'Ask Minister'
                    )}
                  </button>
                </div>
              </div>
            )}

            {/* Phone with Ponnam Section */}
            {activeTab === 'phone-with-ponnam' && (
              <div className="card animate-fadeIn">
                <div className="text-center mb-6">
                  <h2 className="text-3xl md:text-4xl font-bold text-gray-800 mb-2">
                    📞 Phone with Ponnam
                  </h2>
                  <p className="text-gray-600">Type your custom question and get an AI-generated answer in Telugu</p>
                </div>

                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      Your Question (మీ ప్రశ్న)
                    </label>
                    <textarea
                      value={customQuestion}
                      onChange={(e) => setCustomQuestion(e.target.value)}
                      placeholder="Type your question here... (మీ ప్రశ్నను ఇక్కడ టైప్ చేయండి...)"
                      rows="4"
                      className="input-field resize-none"
                    />
                  </div>

                  <button
                    onClick={handleCustomQuestion}
                    disabled={isLoading || !customQuestion.trim()}
                    className="btn-primary w-full disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {isLoading ? (
                      <span className="flex items-center justify-center">
                        <svg className="animate-spin h-5 w-5 mr-2" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                        </svg>
                        Generating Answer...
                      </span>
                    ) : (
                      '📞 Call Ponnam'
                    )}
                  </button>
                </div>
              </div>
            )}

            {/* Error Message */}
            {error && (
              <div className="mt-4 p-4 bg-red-100 border-l-4 border-red-500 text-red-700 rounded">
                <p className="font-semibold">Error:</p>
                <p>{error}</p>
              </div>
            )}

            {/* Answer Display */}
            {answer && (
              <div className="card mt-6 animate-fadeIn">
                <div className="mb-4 p-3 bg-yellow-50 border-l-4 border-yellow-400 rounded">
                  <p className="text-sm font-semibold text-yellow-800">
                    ⚠️ AI-generated content — Produced with Minister's explicit consent. 
                    For official matters, contact the Ministry.
                  </p>
                </div>

                <div className="mb-4">
                  <h3 className="text-xl font-bold text-gray-800 mb-3">Answer (సమాధానం):</h3>
                  <div className="bg-gray-50 p-4 rounded-lg border-2 border-gray-200">
                    <p className="text-gray-800 text-lg leading-relaxed">{answer}</p>
                  </div>
                </div>

                {/* Audio Player */}
                {audioUrl ? (
                  <div className="mb-4">
                    <h3 className="text-xl font-bold text-gray-800 mb-3">Audio (ఆడియో):</h3>
                    <div className="bg-gradient-to-r from-purple-100 to-blue-100 p-4 rounded-lg">
                      <audio ref={audioRef} controls className="w-full" autoPlay>
                        <source src={audioUrl} type="audio/mpeg" />
                        Your browser does not support the audio element.
                      </audio>
                    </div>
                  </div>
                ) : answer && (
                  <div className="mb-4 p-3 bg-yellow-50 border-l-4 border-yellow-400 rounded">
                    <p className="text-sm text-yellow-800">
                      ⚠️ Audio generation is in progress or failed. Text answer is available above.
                    </p>
                  </div>
                )}

                {/* Download Badge Button */}
                <button
                  onClick={downloadBadge}
                  className="btn-secondary w-full mt-4"
                >
                  📥 Download Appreciation Badge
                </button>
              </div>
            )}
          </div>

          {/* Consent Badge */}
          <div className="mt-8 text-center">
            <div className="inline-block glass-effect px-6 py-3 rounded-full">
              <p className="text-white text-sm font-semibold">
                ✅ Consent: Minister approved AI voice | AI-generated with Minister's explicit consent
              </p>
            </div>
          </div>
        </main>

        {/* Footer */}
        <footer className="mt-12 py-6 text-center text-white/80">
          <p className="text-sm">
            Telangana Transport Department | AI Response Demo
          </p>
        </footer>
      </div>

      <style jsx>{`
        @keyframes fadeIn {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        .animate-fadeIn {
          animation: fadeIn 0.5s ease-out;
        }
      `}</style>
    </>
  )
}


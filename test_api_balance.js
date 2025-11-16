const https = require('https');
const fs = require('fs');

// Read API keys
const openaiKey = fs.readFileSync('openaikey.txt', 'utf8').trim();
const elevenlabsKey = fs.readFileSync('elevenlabsapikey.txt', 'utf8').trim();
const voiceId = fs.readFileSync('tempvoiceid.txt', 'utf8').trim();

console.log('🔍 Testing API Keys and Checking Balance...\n');
console.log('='.repeat(60));

// Test OpenAI API and check usage
function testOpenAI() {
  return new Promise((resolve, reject) => {
    const data = JSON.stringify({
      model: 'gpt-4o-mini',
      messages: [
        { role: 'user', content: 'Say "test" in one word.' }
      ],
      max_tokens: 10
    });

    const options = {
      hostname: 'api.openai.com',
      path: '/v1/chat/completions',
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${openaiKey}`,
        'Content-Length': data.length
      }
    };

    const req = https.request(options, (res) => {
      let responseData = '';
      res.on('data', (chunk) => {
        responseData += chunk;
      });
      res.on('end', () => {
        if (res.statusCode === 200) {
          const result = JSON.parse(responseData);
          console.log('✅ OpenAI API Key: WORKING');
          console.log('   Response:', result.choices[0]?.message?.content);
          console.log('   Model:', result.model);
          console.log('   Usage:', JSON.stringify(result.usage, null, 2));
          resolve(true);
        } else if (res.statusCode === 401) {
          console.log('❌ OpenAI API Key: INVALID or EXPIRED');
          console.log('   Status:', res.statusCode);
          resolve(false);
        } else if (res.statusCode === 429) {
          console.log('⚠️  OpenAI API Key: RATE LIMIT or NO CREDITS');
          console.log('   Status:', res.statusCode);
          console.log('   Response:', responseData.substring(0, 300));
          resolve(false);
        } else {
          console.log('❌ OpenAI API Key: ERROR');
          console.log('   Status:', res.statusCode);
          console.log('   Response:', responseData.substring(0, 300));
          resolve(false);
        }
      });
    });

    req.on('error', (error) => {
      console.log('❌ OpenAI API Key: NETWORK ERROR');
      console.log('   Error:', error.message);
      resolve(false);
    });

    req.write(data);
    req.end();
  });
}

// Check OpenAI usage/billing
function checkOpenAIBilling() {
  return new Promise((resolve) => {
    const options = {
      hostname: 'api.openai.com',
      path: '/v1/usage',
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${openaiKey}`
      }
    };

    const req = https.request(options, (res) => {
      let responseData = '';
      res.on('data', (chunk) => {
        responseData += chunk;
      });
      res.on('end', () => {
        if (res.statusCode === 200) {
          try {
            const usage = JSON.parse(responseData);
            console.log('📊 OpenAI Usage Info:', JSON.stringify(usage, null, 2));
          } catch (e) {
            console.log('   (Usage info not available in this format)');
          }
        }
        resolve();
      });
    });

    req.on('error', () => resolve());
    req.end();
  });
}

// Test ElevenLabs API
function testElevenLabs() {
  return new Promise((resolve) => {
    const testText = "Hello test";
    const data = JSON.stringify({
      text: testText,
      model_id: "eleven_multilingual_v2",
      voice_settings: {
        stability: 0.5,
        similarity_boost: 0.75,
        speed: 0.7
      }
    });

    const options = {
      hostname: 'api.elevenlabs.io',
      path: `/v1/text-to-speech/${voiceId}`,
      method: 'POST',
      headers: {
        'xi-api-key': elevenlabsKey,
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(data, 'utf8')
      }
    };

    const req = https.request(options, (res) => {
      const audioChunks = [];
      res.on('data', (chunk) => {
        audioChunks.push(chunk);
      });
      res.on('end', () => {
        if (res.statusCode === 200) {
          console.log('✅ ElevenLabs API Key: WORKING');
          console.log('   Audio generated:', audioChunks.length, 'bytes');
          resolve(true);
        } else if (res.statusCode === 401) {
          console.log('❌ ElevenLabs API Key: INVALID or EXPIRED');
          console.log('   Status:', res.statusCode);
          const errorText = Buffer.concat(audioChunks).toString();
          console.log('   Response:', errorText.substring(0, 200));
          resolve(false);
        } else if (res.statusCode === 429) {
          console.log('⚠️  ElevenLabs API Key: RATE LIMIT or NO CREDITS');
          console.log('   Status:', res.statusCode);
          const errorText = Buffer.concat(audioChunks).toString();
          console.log('   Response:', errorText.substring(0, 200));
          resolve(false);
        } else {
          console.log('❌ ElevenLabs API Key: ERROR');
          console.log('   Status:', res.statusCode);
          const errorText = Buffer.concat(audioChunks).toString();
          console.log('   Response:', errorText.substring(0, 200));
          resolve(false);
        }
      });
    });

    req.on('error', (error) => {
      console.log('❌ ElevenLabs API Key: NETWORK ERROR');
      console.log('   Error:', error.message);
      resolve(false);
    });

    req.write(data);
    req.end();
  });
}

// Check ElevenLabs user info (subscription/credits)
function checkElevenLabsUser() {
  return new Promise((resolve) => {
    const options = {
      hostname: 'api.elevenlabs.io',
      path: '/v1/user',
      method: 'GET',
      headers: {
        'xi-api-key': elevenlabsKey
      }
    };

    const req = https.request(options, (res) => {
      let responseData = '';
      res.on('data', (chunk) => {
        responseData += chunk;
      });
      res.on('end', () => {
        if (res.statusCode === 200) {
          try {
            const user = JSON.parse(responseData);
            console.log('📊 ElevenLabs User Info:');
            console.log('   Subscription:', user.subscription?.tier || 'N/A');
            console.log('   Character Count:', user.subscription?.character_count || 'N/A');
            console.log('   Character Limit:', user.subscription?.character_limit || 'N/A');
            console.log('   Can Extend:', user.subscription?.can_extend_character_limit || 'N/A');
          } catch (e) {
            console.log('   (User info not available)');
          }
        }
        resolve();
      });
    });

    req.on('error', () => resolve());
    req.end();
  });
}

// Run all tests
async function runTests() {
  console.log('\n1. Testing OpenAI API...');
  console.log('-'.repeat(60));
  await testOpenAI();
  
  console.log('\n2. Checking OpenAI Usage/Billing...');
  console.log('-'.repeat(60));
  await checkOpenAIBilling();
  
  console.log('\n3. Testing ElevenLabs API...');
  console.log('-'.repeat(60));
  await testElevenLabs();
  
  console.log('\n4. Checking ElevenLabs User/Subscription...');
  console.log('-'.repeat(60));
  await checkElevenLabsUser();
  
  console.log('\n' + '='.repeat(60));
  console.log('✅ Testing Complete!');
  console.log('='.repeat(60));
  console.log('\n💡 Tips:');
  console.log('   - If OpenAI shows 401: Check API key validity');
  console.log('   - If OpenAI shows 429: No credits/balance, add funds');
  console.log('   - If ElevenLabs shows 401: Check API key validity');
  console.log('   - If ElevenLabs shows 429: No credits, upgrade subscription');
  console.log('   - Check https://platform.openai.com/usage for OpenAI balance');
  console.log('   - Check https://elevenlabs.io/app for ElevenLabs credits');
}

runTests().catch(console.error);


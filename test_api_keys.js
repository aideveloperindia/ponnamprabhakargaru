const https = require('https');
const fs = require('fs');

// Read API keys
const openaiKey = fs.readFileSync('openaikey.txt', 'utf8').trim();
const elevenlabsKey = fs.readFileSync('elevenlabsapikey.txt', 'utf8').trim();
const voiceId = fs.readFileSync('tempvoiceid.txt', 'utf8').trim();

console.log('🔍 Testing API Keys...\n');
console.log('OpenAI Key:', openaiKey.substring(0, 20) + '...');
console.log('ElevenLabs Key:', elevenlabsKey.substring(0, 20) + '...');
console.log('Voice ID:', voiceId);
console.log('\n');

// Test OpenAI API
function testOpenAI() {
  return new Promise((resolve, reject) => {
    const data = JSON.stringify({
      model: 'gpt-4o-mini',
      messages: [
        { role: 'user', content: 'Say "Hello" in one word.' }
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
          console.log('✅ OpenAI API Key: WORKING');
          resolve(true);
        } else {
          console.log('❌ OpenAI API Key: FAILED');
          console.log('Status:', res.statusCode);
          console.log('Response:', responseData);
          resolve(false);
        }
      });
    });

    req.on('error', (error) => {
      console.log('❌ OpenAI API Key: ERROR');
      console.log('Error:', error.message);
      resolve(false);
    });

    req.write(data);
    req.end();
  });
}

// Test ElevenLabs API
function testElevenLabs() {
  return new Promise((resolve, reject) => {
    const options = {
      hostname: 'api.elevenlabs.io',
      path: '/v1/voices',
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
          const voices = JSON.parse(responseData);
          const voiceExists = voices.voices && voices.voices.some(v => v.voice_id === voiceId);
          if (voiceExists) {
            console.log('✅ ElevenLabs API Key: WORKING');
            console.log('✅ Voice ID: FOUND');
            resolve(true);
          } else {
            console.log('✅ ElevenLabs API Key: WORKING');
            console.log('⚠️  Voice ID: NOT FOUND (but API key works - voice might be in different account or deleted)');
            resolve(true); // API key works even if voice not found
          }
        } else {
          console.log('❌ ElevenLabs API Key: FAILED');
          console.log('Status:', res.statusCode);
          console.log('Response:', responseData.substring(0, 200));
          resolve(false);
        }
      });
    });

    req.on('error', (error) => {
      console.log('❌ ElevenLabs API Key: ERROR');
      console.log('Error:', error.message);
      resolve(false);
    });

    req.end();
  });
}

// Test Voice ID specifically
function testVoiceID() {
  return new Promise((resolve, reject) => {
    const options = {
      hostname: 'api.elevenlabs.io',
      path: `/v1/voices/${voiceId}`,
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
          const voice = JSON.parse(responseData);
          console.log('✅ Voice ID Verification: WORKING');
          console.log('   Voice Name:', voice.name || 'N/A');
          resolve(true);
        } else {
          console.log('⚠️  Voice ID Verification: NOT FOUND');
          console.log('   Status:', res.statusCode);
          console.log('   Note: This might be a temporary/test voice ID');
          resolve(false);
        }
      });
    });

    req.on('error', (error) => {
      console.log('⚠️  Voice ID Verification: ERROR');
      console.log('   Error:', error.message);
      resolve(false);
    });

    req.end();
  });
}

// Run all tests
async function runTests() {
  console.log('='.repeat(50));
  console.log('Testing OpenAI API...');
  console.log('-'.repeat(50));
  await testOpenAI();
  
  console.log('\n' + '='.repeat(50));
  console.log('Testing ElevenLabs API...');
  console.log('-'.repeat(50));
  await testElevenLabs();
  
  console.log('\n' + '='.repeat(50));
  console.log('Testing Voice ID...');
  console.log('-'.repeat(50));
  await testVoiceID();
  
  console.log('\n' + '='.repeat(50));
  console.log('✅ Testing Complete!');
  console.log('='.repeat(50));
}

runTests().catch(console.error);



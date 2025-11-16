const https = require('https');
const fs = require('fs');

// Read API keys
const elevenlabsKey = fs.readFileSync('elevenlabsapikey.txt', 'utf8').trim();
const voiceId = fs.readFileSync('tempvoiceid.txt', 'utf8').trim();

console.log('🔍 Testing ElevenLabs API with TTS endpoint...\n');

// Test Text-to-Speech endpoint (what we'll actually use)
function testTTS() {
  return new Promise((resolve, reject) => {
    const testText = "Hello, this is a test.";
    const data = JSON.stringify({
      text: testText,
      model_id: "eleven_multilingual_v2",
      voice_settings: {
        stability: 0.5,
        similarity_boost: 0.75
      }
    });

    const options = {
      hostname: 'api.elevenlabs.io',
      path: `/v1/text-to-speech/${voiceId}`,
      method: 'POST',
      headers: {
        'xi-api-key': elevenlabsKey,
        'Content-Type': 'application/json',
        'Content-Length': data.length
      }
    };

    const req = https.request(options, (res) => {
      let responseData = Buffer.alloc(0);
      res.on('data', (chunk) => {
        responseData = Buffer.concat([responseData, chunk]);
      });
      res.on('end', () => {
        if (res.statusCode === 200) {
          console.log('✅ Text-to-Speech API: WORKING');
          console.log('✅ Voice ID: ACCESSIBLE');
          console.log('   Audio generated successfully (' + responseData.length + ' bytes)');
          resolve(true);
        } else {
          console.log('❌ Text-to-Speech API: FAILED');
          console.log('   Status:', res.statusCode);
          const errorText = responseData.toString().substring(0, 300);
          console.log('   Response:', errorText);
          resolve(false);
        }
      });
    });

    req.on('error', (error) => {
      console.log('❌ Text-to-Speech API: ERROR');
      console.log('   Error:', error.message);
      resolve(false);
    });

    req.write(data);
    req.end();
  });
}

// Test Voices Read endpoint
function testVoicesRead() {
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
          console.log('✅ Voices Read API: WORKING');
          if (voiceExists) {
            console.log('✅ Voice ID found in your voices list');
          } else {
            console.log('⚠️  Voice ID not in your voices list (might be shared/cloned)');
          }
          resolve(true);
        } else {
          console.log('❌ Voices Read API: FAILED');
          console.log('   Status:', res.statusCode);
          resolve(false);
        }
      });
    });

    req.on('error', (error) => {
      console.log('❌ Voices Read API: ERROR');
      console.log('   Error:', error.message);
      resolve(false);
    });

    req.end();
  });
}

// Run tests
async function runTests() {
  console.log('='.repeat(60));
  console.log('Test 1: Text-to-Speech Endpoint (Main Function)');
  console.log('-'.repeat(60));
  const ttsResult = await testTTS();
  
  console.log('\n' + '='.repeat(60));
  console.log('Test 2: Voices Read Endpoint');
  console.log('-'.repeat(60));
  await testVoicesRead();
  
  console.log('\n' + '='.repeat(60));
  if (ttsResult) {
    console.log('✅ ALL TESTS PASSED - Ready to proceed!');
    console.log('   Your ElevenLabs API key has all required permissions.');
  } else {
    console.log('❌ TESTS FAILED - Please check API key permissions');
  }
  console.log('='.repeat(60));
}

runTests().catch(console.error);


const http = require('http');
const fs = require('fs');

console.log('🔍 Testing /api/ask endpoint...\n');

// Test predefined question
function testPredefinedQuestion() {
  return new Promise((resolve) => {
    const data = JSON.stringify({
      type: 'predefined',
      questionId: '1'
    });

    const options = {
      hostname: 'localhost',
      port: 3000,
      path: '/api/ask',
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(data, 'utf8')
      },
      rejectUnauthorized: false
    };

    const req = http.request(options, (res) => {
      let responseData = '';
      res.on('data', (chunk) => {
        responseData += chunk;
      });
      res.on('end', () => {
        console.log('📞 Test 1: Predefined Question');
        console.log('   Status:', res.statusCode);
        if (res.statusCode === 200) {
          try {
            const result = JSON.parse(responseData);
            console.log('   ✅ SUCCESS');
            console.log('   Text length:', result.text?.length || 0);
            console.log('   Audio URL:', result.audioUrl ? 'Generated (' + result.audioUrl.length + ' chars)' : 'NULL');
            console.log('   Error:', result.error || 'None');
          } catch (e) {
            console.log('   ⚠️  Response not JSON:', responseData.substring(0, 200));
          }
        } else {
          console.log('   ❌ FAILED');
          console.log('   Response:', responseData.substring(0, 300));
        }
        resolve();
      });
    });

    req.on('error', (error) => {
      console.log('📞 Test 1: Predefined Question');
      console.log('   ❌ NETWORK ERROR:', error.message);
      console.log('   💡 Make sure the dev server is running on port 3000');
      resolve();
    });

    req.write(data);
    req.end();
  });
}

// Test custom question
function testCustomQuestion() {
  return new Promise((resolve) => {
    const data = JSON.stringify({
      type: 'custom',
      question: 'How many buses are there?'
    });

    const options = {
      hostname: 'localhost',
      port: 3000,
      path: '/api/ask',
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(data, 'utf8')
      },
      rejectUnauthorized: false
    };

    const req = http.request(options, (res) => {
      let responseData = '';
      res.on('data', (chunk) => {
        responseData += chunk;
      });
      res.on('end', () => {
        console.log('\n📞 Test 2: Custom Question');
        console.log('   Status:', res.statusCode);
        if (res.statusCode === 200) {
          try {
            const result = JSON.parse(responseData);
            console.log('   ✅ SUCCESS');
            console.log('   Text length:', result.text?.length || 0);
            console.log('   Audio URL:', result.audioUrl ? 'Generated (' + result.audioUrl.length + ' chars)' : 'NULL');
            console.log('   Error:', result.error || 'None');
          } catch (e) {
            console.log('   ⚠️  Response not JSON:', responseData.substring(0, 200));
          }
        } else {
          console.log('   ❌ FAILED');
          console.log('   Response:', responseData.substring(0, 300));
        }
        resolve();
      });
    });

    req.on('error', (error) => {
      console.log('\n📞 Test 2: Custom Question');
      console.log('   ❌ NETWORK ERROR:', error.message);
      resolve();
    });

    req.write(data);
    req.end();
  });
}

async function runTests() {
  console.log('='.repeat(60));
  await testPredefinedQuestion();
  await testCustomQuestion();
  console.log('\n' + '='.repeat(60));
  console.log('✅ Endpoint Testing Complete!');
  console.log('='.repeat(60));
}

runTests().catch(console.error);


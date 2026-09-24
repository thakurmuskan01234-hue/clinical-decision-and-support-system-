const fs = require('fs');
const env = fs.readFileSync('.env', 'utf8');
const key = env.match(/VITE_GEMINI_API_KEY=(.*)/)[1].trim();

async function testUrl(url) {
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({contents:[{parts:[{text:'Hello'}]}]})
  });
  console.log(`URL: ${url}`);
  console.log('Status:', res.status);
  const data = await res.json();
  if (data.error) console.log('Error:', data.error.message);
  else console.log('Success!');
  console.log('---');
}

(async () => {
  await testUrl(`https://generativelanguage.googleapis.com/v1/models/gemini-1.5-flash:generateContent?key=${key}`);
  await testUrl(`https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash-latest:generateContent?key=${key}`);
  await testUrl(`https://generativelanguage.googleapis.com/v1/models/gemini-1.5-flash-8b:generateContent?key=${key}`);
})();

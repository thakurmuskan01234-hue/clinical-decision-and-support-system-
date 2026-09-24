const fs = require('fs');
const env = fs.readFileSync('.env', 'utf8');
const key = env.match(/VITE_GEMINI_API_KEY=(.*)/)[1].trim();

async function run() {
  const res = await fetch(`https://generativelanguage.googleapis.com/v1/models?key=${key}`);
  const data = await res.json();
  const validModels = (data.models || []).filter(m => m.supportedGenerationMethods.includes('generateContent')).map(m => m.name);
  console.log("Valid v1 models:", validModels);
  
  let targetModel = validModels.includes('models/gemini-3.5-flash') ? 'models/gemini-3.5-flash' :
                    validModels.includes('models/gemini-2.5-flash') ? 'models/gemini-2.5-flash' :
                    validModels.includes('models/gemini-2.0-flash') ? 'models/gemini-2.0-flash' : validModels[0];
  
  console.log("Targeting:", targetModel);

  const testRes = await fetch(`https://generativelanguage.googleapis.com/v1/${targetModel}:generateContent?key=${key}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({contents:[{parts:[{text:'Hello'}]}]})
  });
  console.log('GenerateContent Status:', testRes.status);
  
  if (testRes.status === 200) {
    let code = fs.readFileSync('src/lib/gemini-client.ts', 'utf8');
    code = code.replace(/https:\/\/generativelanguage\.googleapis\.com\/[^\/]+\/models\/[^:]+:generateContent/, `https://generativelanguage.googleapis.com/v1/${targetModel}:generateContent`);
    fs.writeFileSync('src/lib/gemini-client.ts', code);
    console.log("Frontend updated successfully.");
  }
}
run().catch(console.error);

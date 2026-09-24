const fs = require('fs');
let code = fs.readFileSync('src/lib/gemini-client.ts', 'utf8');

code = code.replace(
  "const GEMINI_URL = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent';",
  "const GEMINI_URL = 'https://generativelanguage.googleapis.com/v1/models/gemini-3.5-flash:generateContent';"
);

fs.writeFileSync('src/lib/gemini-client.ts', code);

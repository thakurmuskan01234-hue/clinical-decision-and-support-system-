const fs = require('fs');

let code = fs.readFileSync('src/lib/gemini-client.ts', 'utf8');

// Step 1: Add log for key
if (!code.includes('[AI] Key Loaded')) {
  code = code.replace(
    "  console.log('[GeminiAPI] Request:', anonymized);",
    "  console.log('[GeminiAPI] Request:', anonymized);\n  console.log(\"[AI] Key Loaded:\", !!import.meta.env.VITE_GEMINI_API_KEY);"
  );
}

// Step 2: Strip markdown & safeParse
if (!code.includes('[AI] Raw Response')) {
  code = code.replace(
    "    const parsed = JSON.parse(text);\n    const validated = AI_ResponseSchema.parse(parsed);\n    return validated;",
    "    console.log(\"[AI] Raw Response:\", text);\n    \n    let cleanText = text.trim();\n    if (cleanText.startsWith('```json')) {\n      cleanText = cleanText.substring(7);\n    } else if (cleanText.startsWith('```')) {\n      cleanText = cleanText.substring(3);\n    }\n    if (cleanText.endsWith('```')) {\n      cleanText = cleanText.substring(0, cleanText.length - 3);\n    }\n    cleanText = cleanText.trim();\n\n    const parsed = JSON.parse(cleanText);\n    const result = AI_ResponseSchema.safeParse(parsed);\n    if (!result.success) {\n      console.log(\"[AI] Zod Error:\", result.error.issues);\n      throw new Error('Zod validation failed');\n    }\n    return result.data;"
  );
}

fs.writeFileSync('src/lib/gemini-client.ts', code);

// Tests update
let testCode = fs.readFileSync('src/lib/gemini-client.test.ts', 'utf8');
if (!testCode.includes('parses valid JSON response successfully')) {
  const newTests = `
  it('parses valid JSON response successfully', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({ candidates: [{ content: { parts: [{ text: '{"alerts":[{"type":"info","message":"Test alert"}],"suggested_tests":["Test test"],"differential_diagnoses":["Test diff"]}' }] } }] }),
    }));
    const res = await fetchAIAdvice(patient);
    expect(res.alerts[0].message).toBe('Test alert');
    expect(res.suggested_tests[0]).toBe('Test test');
  });

  it('strips markdown and parses successfully', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({ candidates: [{ content: { parts: [{ text: '\`\`\`json\\n{"alerts":[{"type":"info","message":"Test alert"}],"suggested_tests":[],"differential_diagnoses":[]}\\n\`\`\`' }] } }] }),
    }));
    const res = await fetchAIAdvice(patient);
    expect(res.alerts[0].message).toBe('Test alert');
  });
`;

  testCode = testCode.replace(
    `});`,
    `${newTests}\n});`
  );
  fs.writeFileSync('src/lib/gemini-client.test.ts', testCode);
}

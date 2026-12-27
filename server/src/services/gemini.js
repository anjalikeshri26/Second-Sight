// Backup vision provider, called over REST so no extra package is needed.
export async function askGemini({ apiKey, model, prompt, image, maxTokens, timeoutMs = 15_000 }) {
  const [, mimeType, data] = image.match(/^data:(image\/\w+);base64,(.*)$/s) ?? [];
  if (!data) throw new Error('Invalid image');

  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': apiKey },
      signal: AbortSignal.timeout(timeoutMs),
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }, { inline_data: { mime_type: mimeType, data } }] }],
        generationConfig: { maxOutputTokens: maxTokens, thinkingConfig: { thinkingLevel: 'MINIMAL' } },
      }),
    },
  );
  if (!res.ok) throw Object.assign(new Error(`Gemini request failed (${res.status})`), { status: res.status });

  const json = await res.json();
  const text = (json.candidates?.[0]?.content?.parts ?? [])
    .filter((p) => !p.thought)
    .map((p) => p.text ?? '')
    .join('')
    .trim();
  if (!text) throw new Error('Gemini returned no text');
  return text;
}

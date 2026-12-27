import Groq from 'groq-sdk';
import { config } from '../config.js';
import { buildPrompt } from '../prompts.js';
import { askGemini } from './gemini.js';
import { withFallback } from './fallback.js';

const groq = new Groq({
  apiKey: config.groqApiKey,
  // With a backup, fail over quickly instead of retrying (both must fit in the app's 35 s limit)
  timeout: config.geminiApiKey ? 12_000 : 15_000,
  maxRetries: config.geminiApiKey ? 0 : 1,
});

const MAX_TOKENS = { describe: 220, read: 600, currency: 200, ask: 180 };

export async function analyzeImage({ image, mode, question, lang }) {
  const prompt = buildPrompt({ mode, question, lang, currency: config.defaultCurrency });
  const backup = config.geminiApiKey
    ? () =>
        askGemini({
          apiKey: config.geminiApiKey,
          model: config.geminiModel,
          prompt,
          image,
          maxTokens: MAX_TOKENS[mode],
        })
    : null;
  const text = await withFallback(() => askGroq({ image, mode, prompt }), backup);
  return cleanForSpeech(text);
}

async function askGroq({ image, mode, prompt }) {
  const completion = await groq.chat.completions.create({
    model: config.visionModel,
    temperature: mode === 'read' || mode === 'currency' ? 0 : 0.2,
    max_completion_tokens: MAX_TOKENS[mode],
    reasoning_effort: 'none', // no thinking text: it would use up the token limit and be read aloud
    messages: [
      {
        role: 'user',
        content: [
          { type: 'text', text: prompt },
          { type: 'image_url', image_url: { url: image } },
        ],
      },
    ],
  });

  const text = completion.choices?.[0]?.message?.content?.trim();
  if (!text) throw new Error('Groq returned no text');
  return text;
}

// The reply is read aloud, so strip anything a speech engine would read literally.
function cleanForSpeech(text) {
  return text
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/^\s*[-•*]\s+/gm, '')
    .replace(/[*_#`>|]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

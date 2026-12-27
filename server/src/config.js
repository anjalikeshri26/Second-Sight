import 'dotenv/config';

export const config = {
  port: Number(process.env.PORT) || 5000,
  groqApiKey: process.env.GROQ_API_KEY,
  visionModel: process.env.GROQ_VISION_MODEL || 'qwen/qwen3.8-27b',
  geminiApiKey: process.env.GEMINI_API_KEY,
  geminiModel: process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite',
  clientOrigin: process.env.CLIENT_ORIGIN || '*',
  defaultCurrency: (process.env.DEFAULT_CURRENCY || 'INR').toUpperCase(),
};

if (!config.groqApiKey) {
  console.error('Missing GROQ_API_KEY. Copy server/.env.example to server/.env and add your key.');
  process.exit(1);
}

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { withFallback } from '../src/services/fallback.js';
import { askGemini } from '../src/services/gemini.js';

const fail = (message) => async () => {
  throw new Error(message);
};
const args = { apiKey: 'k', model: 'm', prompt: 'p', image: 'data:image/jpeg;base64,AAAA', maxTokens: 100 };

test('uses Groq when it works', async () => {
  assert.equal(await withFallback(async () => 'groq', fail('unused')), 'groq');
});
test('uses the backup when Groq fails', async () => {
  assert.equal(await withFallback(fail('down'), async () => 'gemini'), 'gemini');
});
test('reports the Groq error when both fail or there is no backup', async () => {
  await assert.rejects(withFallback(fail('groq down'), fail('gemini down')), /groq down/);
  await assert.rejects(withFallback(fail('groq down'), null), /groq down/);
});
test('reads the Gemini reply', async (t) => {
  t.mock.method(globalThis, 'fetch', async () =>
    Response.json({ candidates: [{ content: { parts: [{ text: 'A chair ahead.' }] } }] }),
  );
  assert.equal(await askGemini(args), 'A chair ahead.');
});
test('passes on a Gemini error status', async (t) => {
  t.mock.method(globalThis, 'fetch', async () => new Response('', { status: 429 }));
  await assert.rejects(askGemini(args), { status: 429 });
});

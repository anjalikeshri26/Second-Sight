import { Router } from 'express';
import { z } from 'zod';
import { analyzeImage } from '../services/groq.js';

// Groq accepts base64 images up to 4 MB.
const MAX_IMAGE_CHARS = 4_000_000;

const schema = z
  .object({
    image: z
      .string()
      .regex(/^data:image\/(jpeg|png|webp);base64,/, 'image must be a base64 data URL')
      .max(MAX_IMAGE_CHARS, 'image is too large'),
    mode: z.enum(['describe', 'read', 'currency', 'ask']),
    question: z.string().trim().max(300).optional(),
    lang: z.string().max(10).default('en-IN'),
  })
  .refine((d) => d.mode !== 'ask' || (d.question && d.question.length > 0), {
    message: 'question is required in ask mode',
    path: ['question'],
  });

const router = Router();

router.post('/analyze', async (req, res) => {
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.issues[0]?.message ?? 'Invalid request' });
  }

  const started = Date.now();
  const text = await analyzeImage(parsed.data); // Express 5 forwards rejections to errorHandler
  res.json({ text, ms: Date.now() - started });
});

export default router;

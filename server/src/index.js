import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { config } from './config.js';
import visionRouter from './routes/vision.js';
import { apiLimiter } from './middleware/rateLimit.js';
import { errorHandler, notFound } from './middleware/errorHandler.js';

const app = express();

app.set('trust proxy', 1);
app.use(helmet());
app.use(
  cors({
    origin:
      config.clientOrigin === '*'
        ? true
        : config.clientOrigin.split(',').map((o) => o.trim()),
  }),
);
app.use(express.json({ limit: '6mb' }));

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, model: config.visionModel });
});

app.use('/api/vision', apiLimiter, visionRouter);

app.use(notFound);
app.use(errorHandler);

app.listen(config.port, () => {
  console.log(`Second Sight API running on http://localhost:${config.port}`);
});

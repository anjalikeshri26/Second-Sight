import type { Lang, VisionMode } from '../types';

const BASE = import.meta.env.VITE_API_URL?.replace(/\/$/, '') ?? '';

export class ApiError extends Error {
  status?: number;
  constructor(message: string, status?: number) {
    super(message);
    this.status = status;
  }
}

interface AnalyzeRequest {
  image: string;
  mode: VisionMode;
  question?: string;
  lang: Lang;
}

export function warmUp() {
  void fetch(`${BASE}/api/health`).catch(() => undefined);
}

/** One retry for a dropped connection or a gateway error. Timeouts are not retried. */
export async function analyzeScene(body: AnalyzeRequest): Promise<string> {
  try {
    return await send(body);
  } catch (e) {
    const transient = e instanceof TypeError || (e instanceof ApiError && [502, 503, 504].includes(e.status ?? 0));
    if (!transient || !navigator.onLine) throw e;
    await new Promise((r) => window.setTimeout(r, 800));
    return send(body);
  }
}

async function send(body: AnalyzeRequest, timeoutMs = 35_000): Promise<string> {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(`${BASE}/api/vision/analyze`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
      signal: controller.signal,
    });
    const data = (await res.json().catch(() => ({}))) as { text?: string; error?: string };
    if (!res.ok) throw new ApiError(data.error ?? `Request failed (${res.status})`, res.status);
    return String(data.text ?? '');
  } finally {
    window.clearTimeout(timer);
  }
}

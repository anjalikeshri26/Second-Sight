import { useEffect, useRef, useState, type RefObject } from 'react';
import type { DetectedObject, ObjectDetection } from '@tensorflow-models/coco-ssd';
import type { ObstacleWarning, ObstaclePosition, WarningLevel } from '../types';

export type DetectorStatus = 'off' | 'loading' | 'ready' | 'error';

/** COCO classes that matter when walking. */
const OBSTACLES = new Set([
  'person', 'bicycle', 'car', 'motorcycle', 'bus', 'truck', 'dog', 'cat', 'cow', 'horse',
  'chair', 'bench', 'couch', 'dining table', 'bed', 'potted plant', 'fire hydrant',
  'stop sign', 'traffic light', 'parking meter', 'suitcase', 'refrigerator', 'toilet', 'tv',
]);

const COOLDOWN_MS: Record<WarningLevel, number> = { near: 5000, danger: 2500 };

// The model is loaded once and shared (≈ 5 MB, runs fully on the phone).
let modelPromise: Promise<ObjectDetection> | null = null;
function loadModel(): Promise<ObjectDetection> {
  if (!modelPromise) {
    modelPromise = (async () => {
      const tf = await import('@tensorflow/tfjs');
      await tf.ready();
      const cocoSsd = await import('@tensorflow-models/coco-ssd');
      return cocoSsd.load({ base: 'lite_mobilenet_v2' });
    })();
    modelPromise.catch(() => {
      modelPromise = null;
    });
  }
  return modelPromise;
}

/**
 * The camera has no depth sensor, so closeness is estimated from how much of the
 * frame an object fills and how low it reaches (things near your feet touch the bottom edge).
 */
function pickWarning(preds: DetectedObject[], vw: number, vh: number): ObstacleWarning | null {
  let best: { warning: ObstacleWarning; score: number } | null = null;

  for (const p of preds) {
    if (!OBSTACLES.has(p.class)) continue;
    const [x, y, w, h] = p.bbox;
    const area = (w * h) / (vw * vh);
    const bottom = (y + h) / vh;
    const cx = (x + w / 2) / vw;

    let level: WarningLevel | null = null;
    if (area > 0.35 || (bottom > 0.92 && area > 0.18)) level = 'danger';
    else if (area > 0.12 || (bottom > 0.8 && area > 0.06)) level = 'near';
    if (!level) continue;

    const position: ObstaclePosition = cx < 0.33 ? 'left' : cx > 0.67 ? 'right' : 'ahead';
    const score = area + (position === 'ahead' ? 0.15 : 0) + (level === 'danger' ? 0.5 : 0);
    if (!best || score > best.score) {
      best = {
        score,
        warning: { label: p.class, position, level, pan: Math.max(-1, Math.min(1, (cx - 0.5) * 2)) },
      };
    }
  }
  return best?.warning ?? null;
}

interface Options {
  videoRef: RefObject<HTMLVideoElement | null>;
  enabled: boolean;
  onWarning: (w: ObstacleWarning) => void;
  intervalMs?: number;
}

export function useObstacleDetector({ videoRef, enabled, onWarning, intervalMs = 350 }: Options) {
  const [status, setStatus] = useState<DetectorStatus>('off');
  const onWarningRef = useRef(onWarning);
  const lastWarned = useRef(new Map<string, number>());
  const streak = useRef<{ key: string; count: number }>({ key: '', count: 0 });

  useEffect(() => {
    onWarningRef.current = onWarning;
  }, [onWarning]);

  useEffect(() => {
    if (!enabled) {
      setStatus('off');
      return;
    }
    let cancelled = false;
    let timer: number | undefined;
    setStatus('loading');

    loadModel()
      .then((model) => {
        if (cancelled) return;
        setStatus('ready');

        const tick = async () => {
          if (cancelled) return;
          const video = videoRef.current;
          if (!document.hidden && video && video.readyState >= 2 && video.videoWidth > 0) {
            try {
              const preds = await model.detect(video, 10, 0.5);
              const warning = cancelled ? null : pickWarning(preds, video.videoWidth, video.videoHeight);
              handle(warning);
            } catch {
              /* skip this frame */
            }
          }
          if (!cancelled) timer = window.setTimeout(tick, intervalMs);
        };
        void tick();
      })
      .catch(() => {
        if (!cancelled) setStatus('error');
      });

    function handle(w: ObstacleWarning | null) {
      if (!w) {
        streak.current = { key: '', count: 0 };
        return;
      }
      // Require two frames in a row to avoid one-frame false alarms.
      const key = `${w.label}:${w.position}:${w.level}`;
      streak.current = streak.current.key === key ? { key, count: streak.current.count + 1 } : { key, count: 1 };
      if (streak.current.count < 2) return;

      const now = Date.now();
      if (now - (lastWarned.current.get(key) ?? 0) < COOLDOWN_MS[w.level]) return;
      lastWarned.current.set(key, now);
      onWarningRef.current(w);
    }

    return () => {
      cancelled = true;
      if (timer) window.clearTimeout(timer);
    };
  }, [enabled, intervalMs, videoRef]);

  return status;
}

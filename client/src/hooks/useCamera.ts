import { useCallback, useEffect, useRef, useState } from 'react';
import type { Facing } from '../types';

export function useCamera() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [active, setActive] = useState(false);
  const [facing, setFacing] = useState<Facing>('environment');
  const [ready, setReady] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const stopStream = useCallback(() => {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    setReady(false);
  }, []);

  useEffect(() => {
    if (!active) return;
    let cancelled = false;

    (async () => {
      stopStream();
      setError(null);
      try {
        if (!navigator.mediaDevices?.getUserMedia) {
          throw new Error('Camera is not available. Open the app over HTTPS.');
        }
        const stream = await navigator.mediaDevices.getUserMedia({
          audio: false,
          video: {
            facingMode: { ideal: facing },
            width: { ideal: 1280 },
            height: { ideal: 720 },
          },
        });
        if (cancelled) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }
        streamRef.current = stream;
        const video = videoRef.current;
        if (video) {
          video.srcObject = stream;
          await video.play().catch(() => undefined);
          if (!cancelled) setReady(true);
        }
      } catch (e) {
        if (!cancelled) setError(e instanceof Error ? e.message : 'Camera error');
      }
    })();

    return () => {
      cancelled = true;
      stopStream();
    };
  }, [active, facing, stopStream]);

  const start = useCallback(() => setActive(true), []);
  const flip = useCallback(() => {
    setFacing((f) => (f === 'environment' ? 'user' : 'environment'));
  }, []);

  return { videoRef, facing, flip, start, ready, error };
}

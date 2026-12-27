import type { RefObject } from 'react';
import type { Facing } from '../types';

interface Props {
  videoRef: RefObject<HTMLVideoElement | null>;
  facing: Facing;
  busy: boolean;
  onDoubleTap: () => void;
}

export function CameraView({ videoRef, facing, busy, onDoubleTap }: Props) {
  return (
    <div className="camera" onDoubleClick={onDoubleTap}>
      <video
        ref={videoRef}
        className={facing === 'user' ? 'mirrored' : undefined}
        playsInline
        muted
        autoPlay
        aria-hidden="true"
      />
      {busy && <div className="scan-line" aria-hidden="true" />}
    </div>
  );
}

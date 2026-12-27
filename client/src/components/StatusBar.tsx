import type { DetectorStatus } from '../hooks/useObstacleDetector';
import type { Facing } from '../types';

interface Props {
  facing: Facing;
  detector: DetectorStatus;
  listening: boolean;
  onSettings: () => void;
  settingsLabel: string;
}

const DETECTOR_TEXT: Record<DetectorStatus, string> = {
  off: 'Obstacles off',
  loading: 'Obstacles loading…',
  ready: 'Obstacles on',
  error: 'Obstacles unavailable',
};

export function StatusBar({ facing, detector, listening, onSettings, settingsLabel }: Props) {
  return (
    <div className="status-bar">
      <span className="pill">{facing === 'environment' ? 'Back camera' : 'Front camera'}</span>
      <span className={`pill ${detector === 'ready' ? 'pill-on' : ''}`}>{DETECTOR_TEXT[detector]}</span>
      {listening && <span className="pill pill-on">🎤 Listening</span>}
      <button className="pill pill-button" onClick={onSettings} aria-label={settingsLabel}>
        ⚙
      </button>
    </div>
  );
}

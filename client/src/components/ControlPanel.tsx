import type { Strings } from '../i18n';
import type { VisionMode } from '../types';

interface Props {
  t: Strings;
  busy: boolean;
  obstaclesOn: boolean;
  onVision: (mode: Exclude<VisionMode, 'ask'>) => void;
  onAsk: () => void;
  onFlip: () => void;
  onToggleObstacles: () => void;
  onRepeat: () => void;
  onStop: () => void;
}

export function ControlPanel({
  t, busy, obstaclesOn, onVision, onAsk, onFlip, onToggleObstacles, onRepeat, onStop,
}: Props) {
  const b = t.buttons;
  return (
    <nav className="controls" aria-label="Second Sight controls">
      <div className="main-grid">
        <button className="big-btn describe" onClick={() => onVision('describe')} disabled={busy}>
          <span aria-hidden="true">👁</span>
          {b.describe}
        </button>
        <button className="big-btn read" onClick={() => onVision('read')} disabled={busy}>
          <span aria-hidden="true">📖</span>
          {b.read}
        </button>
        <button className="big-btn money" onClick={() => onVision('currency')} disabled={busy}>
          <span aria-hidden="true">💵</span>
          {b.currency}
        </button>
        <button className="big-btn ask" onClick={onAsk} disabled={busy}>
          <span aria-hidden="true">❓</span>
          {b.ask}
        </button>
      </div>
      <div className="small-row">
        <button className="small-btn" onClick={onFlip}>{b.flip}</button>
        <button className="small-btn" onClick={onToggleObstacles} aria-pressed={obstaclesOn}>
          {b.obstacles}: {obstaclesOn ? 'ON' : 'OFF'}
        </button>
        <button className="small-btn" onClick={onRepeat}>{b.repeat}</button>
        <button className="small-btn stop" onClick={onStop}>{b.stop}</button>
      </div>
    </nav>
  );
}

import type { Lang, Settings } from '../types';

interface Props {
  settings: Settings;
  voiceSupported: boolean;
  onChange: (patch: Partial<Settings>) => void;
  onClose: () => void;
}

export function SettingsSheet({ settings, voiceSupported, onChange, onClose }: Props) {
  return (
    <div className="sheet-backdrop" onClick={onClose}>
      <div
        className="sheet"
        role="dialog"
        aria-modal="true"
        aria-labelledby="settings-title"
        onClick={(e) => e.stopPropagation()}
      >
        <h2 id="settings-title">Settings</h2>

        <label className="field">
          <span>Language</span>
          <select value={settings.lang} onChange={(e) => onChange({ lang: e.target.value as Lang })}>
            <option value="en-IN">English</option>
            <option value="hi-IN">हिन्दी (Hindi)</option>
          </select>
        </label>

        <label className="field">
          <span>Speech speed: {settings.rate.toFixed(1)}×</span>
          <input
            type="range"
            min={0.6}
            max={1.8}
            step={0.1}
            value={settings.rate}
            onChange={(e) => onChange({ rate: Number(e.target.value) })}
          />
        </label>

        <label className="toggle">
          <input
            type="checkbox"
            checked={settings.voiceCommands}
            disabled={!voiceSupported}
            onChange={(e) => onChange({ voiceCommands: e.target.checked })}
          />
          <span>Voice commands {voiceSupported ? '' : '(not supported in this browser)'}</span>
        </label>

        <label className="toggle">
          <input
            type="checkbox"
            checked={settings.obstacles}
            onChange={(e) => onChange({ obstacles: e.target.checked })}
          />
          <span>Obstacle warnings</span>
        </label>

        <label className="toggle">
          <input
            type="checkbox"
            checked={settings.screenReader}
            onChange={(e) => onChange({ screenReader: e.target.checked })}
          />
          <span>I use TalkBack / VoiceOver (let my screen reader speak instead of the app)</span>
        </label>

        <button className="small-btn close" onClick={onClose}>Done</button>
      </div>
    </div>
  );
}

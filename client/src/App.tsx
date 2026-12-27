import { useCallback, useEffect, useRef, useState } from 'react';
import { CameraView } from './components/CameraView';
import { Captions } from './components/Captions';
import { ControlPanel } from './components/ControlPanel';
import { SettingsSheet } from './components/SettingsSheet';
import { StartScreen } from './components/StartScreen';
import { StatusBar } from './components/StatusBar';
import { useCamera } from './hooks/useCamera';
import { useObstacleDetector } from './hooks/useObstacleDetector';
import { useSettings } from './hooks/useSettings';
import { obstaclePhrase, strings } from './i18n';
import { analyzeScene, ApiError, warmUp } from './lib/api';
import { parseCommand } from './lib/commands';
import { beep, haptics, unlockAudio } from './lib/feedback';
import { captureFrame } from './lib/frame';
import { speaker } from './lib/speech';
import { voiceInput } from './lib/voiceInput';
import type { ObstacleWarning, VisionMode } from './types';

export default function App() {
  const [settings, updateSettings] = useSettings();
  const { videoRef, facing, flip, start, ready, error: cameraError } = useCamera();
  const [started, setStarted] = useState(false);
  const [busy, setBusy] = useState(false);
  const [caption, setCaption] = useState('');
  const [settingsOpen, setSettingsOpen] = useState(false);
  const busyRef = useRef(false);
  const t = strings(settings.lang);

  // Keep speech engines in sync with settings.
  useEffect(() => speaker.subscribe(setCaption), []);
  useEffect(() => {
    speaker.lang = settings.lang;
    speaker.rate = settings.rate;
    speaker.muted = settings.screenReader;
    voiceInput.setLang(settings.lang);
  }, [settings.lang, settings.rate, settings.screenReader]);

  useEffect(() => {
    if (cameraError) void speaker.speak(t.cameraError);
  }, [cameraError, t]);

  // ---- AI vision (describe / read / money / ask) ----
  const runVision = useCallback(
    async (mode: VisionMode, question?: string) => {
      if (busyRef.current) {
        void speaker.speak(t.busy, { remember: false });
        return;
      }
      const video = videoRef.current;
      if (!video || !ready) {
        void speaker.speak(t.cameraNotReady);
        return;
      }
      // Text and money need more detail than a general description.
      const detailed = mode === 'read' || mode === 'currency';
      const image = captureFrame(video, detailed ? 1280 : 768, detailed ? 0.82 : 0.65);
      if (!image) {
        void speaker.speak(t.cameraNotReady);
        return;
      }

      busyRef.current = true;
      setBusy(true);
      haptics.tap();
      void speaker.speak(t.looking[mode], { remember: false });

      try {
        const text = await analyzeScene({ image, mode, question, lang: settings.lang });
        haptics.success();
        void speaker.speak(text || t.error);
      } catch (e) {
        const limited = e instanceof ApiError && e.status === 429;
        void speaker.speak(!navigator.onLine ? t.offline : limited ? t.rateLimited : t.error);
      } finally {
        busyRef.current = false;
        setBusy(false);
      }
    },
    [ready, settings.lang, t, videoRef],
  );

  const askQuestion = useCallback(async () => {
    if (!voiceInput.supported) {
      const typed = window.prompt(t.askPrompt);
      if (typed?.trim()) void runVision('ask', typed.trim());
      return;
    }
    await speaker.speak(t.askPrompt, { remember: false });
    const question = await voiceInput.listenOnce(8000);
    if (!question) {
      void speaker.speak(t.noQuestion, { remember: false });
      return;
    }
    void runVision('ask', question);
  }, [runVision, t]);

  // ---- Small actions ----
  const handleFlip = useCallback(() => {
    const next = facing === 'environment' ? 'user' : 'environment';
    flip();
    haptics.tap();
    void speaker.speak(t.flipped(next), { remember: false });
  }, [facing, flip, t]);

  const setObstacles = useCallback(
    (on: boolean) => {
      updateSettings({ obstacles: on });
      void speaker.speak(on ? (facing === 'user' ? t.obstaclesBackOnly : t.obstaclesOn) : t.obstaclesOff, {
        remember: false,
      });
    },
    [facing, t, updateSettings],
  );

  const handleRepeat = useCallback(() => {
    void speaker.speak(speaker.lastText || t.nothingToRepeat);
  }, [t]);

  const handleStop = useCallback(() => {
    speaker.stop();
    haptics.tap();
  }, []);

  // ---- Voice commands ----
  const handleCommand = useCallback(
    (text: string) => {
      const cmd = parseCommand(text);
      if (!cmd) return;
      // Ignore what the microphone hears while the app itself is talking (except "stop").
      if (speaker.isSpeaking && cmd.type !== 'stop') return;
      switch (cmd.type) {
        case 'describe':
        case 'read':
        case 'currency':
          void runVision(cmd.type);
          break;
        case 'ask':
          void runVision('ask', cmd.question);
          break;
        case 'flip':
          handleFlip();
          break;
        case 'obstacles':
          setObstacles(cmd.on);
          break;
        case 'repeat':
          handleRepeat();
          break;
        case 'stop':
          handleStop();
          break;
        case 'help':
          void speaker.speak(t.help);
          break;
      }
    },
    [runVision, handleFlip, setObstacles, handleRepeat, handleStop, t],
  );

  const commandRef = useRef(handleCommand);
  useEffect(() => {
    commandRef.current = handleCommand;
  }, [handleCommand]);

  useEffect(() => {
    if (!started || !settings.voiceCommands || !voiceInput.supported) return;
    voiceInput.startContinuous((text) => commandRef.current(text));
    return () => voiceInput.stopContinuous();
  }, [started, settings.voiceCommands]);

  // ---- Obstacle warnings (on-device, back camera only) ----
  const onWarning = useCallback(
    (w: ObstacleWarning) => {
      const danger = w.level === 'danger';
      beep(w.pan, danger);
      if (danger) haptics.danger();
      else haptics.warning();
      void speaker.speak(obstaclePhrase(settings.lang, w), {
        interrupt: danger,
        skipIfSpeaking: !danger,
        remember: false,
      });
    },
    [settings.lang],
  );

  const detectorStatus = useObstacleDetector({
    videoRef,
    enabled: started && ready && settings.obstacles && facing === 'environment',
    onWarning,
  });

  const announcedDetector = useRef(false);
  useEffect(() => {
    if (announcedDetector.current) return;
    if (detectorStatus === 'ready') {
      announcedDetector.current = true;
      void speaker.speak(t.obstacleReady, { interrupt: false, remember: false });
    } else if (detectorStatus === 'error') {
      announcedDetector.current = true;
      void speaker.speak(t.obstacleFailed, { interrupt: false, remember: false });
    }
  }, [detectorStatus, t]);

  // ---- Keyboard shortcuts (Bluetooth keyboards, switch access) ----
  useEffect(() => {
    if (!started) return;
    const onKey = (e: KeyboardEvent) => {
      if (settingsOpen || e.target instanceof HTMLInputElement || e.target instanceof HTMLSelectElement) return;
      const actions: Record<string, () => void> = {
        d: () => void runVision('describe'),
        r: () => void runVision('read'),
        m: () => void runVision('currency'),
        a: () => void askQuestion(),
        f: handleFlip,
        o: () => setObstacles(!settings.obstacles),
        p: handleRepeat,
        Escape: handleStop,
      };
      const action = actions[e.key] ?? actions[e.key.toLowerCase()];
      if (action) {
        e.preventDefault();
        action();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [started, settingsOpen, runVision, askQuestion, handleFlip, setObstacles, handleRepeat, handleStop, settings.obstacles]);

  // ---- Start (needs a tap for camera, audio and speech permissions) ----
  const handleStart = () => {
    unlockAudio();
    warmUp(); // wakes a sleeping server before the first photo
    start();
    setStarted(true);
    void speaker.speak(t.welcome, { remember: false });
  };

  return (
    <div className="app">
      <CameraView videoRef={videoRef} facing={facing} busy={busy} onDoubleTap={() => void runVision('describe')} />

      {!started && <StartScreen label={t.start} onStart={handleStart} />}

      {started && (
        <>
          <StatusBar
            facing={facing}
            detector={detectorStatus}
            listening={settings.voiceCommands && voiceInput.supported}
            onSettings={() => setSettingsOpen(true)}
            settingsLabel={t.buttons.settings}
          />
          <Captions text={caption} announce={settings.screenReader} />
          <ControlPanel
            t={t}
            busy={busy}
            obstaclesOn={settings.obstacles}
            onVision={(mode) => void runVision(mode)}
            onAsk={() => void askQuestion()}
            onFlip={handleFlip}
            onToggleObstacles={() => setObstacles(!settings.obstacles)}
            onRepeat={handleRepeat}
            onStop={handleStop}
          />
        </>
      )}

      {settingsOpen && (
        <SettingsSheet
          settings={settings}
          voiceSupported={voiceInput.supported}
          onChange={updateSettings}
          onClose={() => setSettingsOpen(false)}
        />
      )}
    </div>
  );
}

import { useCallback, useEffect, useState } from 'react';
import type { Settings } from '../types';

const KEY = 'second-sight:settings';

const DEFAULTS: Settings = {
  lang: 'en-IN',
  rate: 1,
  obstacles: true,
  voiceCommands: true,
  screenReader: false,
};

export function useSettings() {
  const [settings, setSettings] = useState<Settings>(() => {
    try {
      return { ...DEFAULTS, ...JSON.parse(localStorage.getItem(KEY) ?? '{}') };
    } catch {
      return DEFAULTS;
    }
  });

  useEffect(() => {
    localStorage.setItem(KEY, JSON.stringify(settings));
  }, [settings]);

  const update = useCallback((patch: Partial<Settings>) => {
    setSettings((s) => ({ ...s, ...patch }));
  }, []);

  return [settings, update] as const;
}

export type VisionMode = 'describe' | 'read' | 'currency' | 'ask';
export type Facing = 'environment' | 'user';
export type Lang = 'en-IN' | 'hi-IN';

export interface Settings {
  lang: Lang;
  rate: number;
  obstacles: boolean;
  voiceCommands: boolean;
  /** When on, the app stays silent and posts text to the screen reader (TalkBack / VoiceOver) instead. */
  screenReader: boolean;
}

export type ObstaclePosition = 'left' | 'ahead' | 'right';
export type WarningLevel = 'near' | 'danger';

export interface ObstacleWarning {
  label: string;
  position: ObstaclePosition;
  level: WarningLevel;
  /** -1 (far left) to 1 (far right), used for the stereo beep */
  pan: number;
}

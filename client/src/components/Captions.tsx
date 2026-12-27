interface Props {
  text: string;
  /** In screen-reader mode, TalkBack / VoiceOver reads this region aloud. */
  announce: boolean;
}

export function Captions({ text, announce }: Props) {
  return (
    <div className="captions" aria-live={announce ? 'assertive' : 'off'} aria-atomic="true">
      {text}
    </div>
  );
}

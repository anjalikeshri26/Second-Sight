interface Props {
  label: string;
  onStart: () => void;
}

/** Browsers only allow camera, sound and speech after a tap, so the whole screen is one button. */
export function StartScreen({ label, onStart }: Props) {
  return (
    <button className="start-screen" onClick={onStart} aria-label={label} autoFocus>
      <svg viewBox="0 0 512 512" width="120" height="120" aria-hidden="true">
        <path
          d="M56 256c48-88 120-136 200-136s152 48 200 136c-48 88-120 136-200 136S104 344 56 256z"
          fill="none"
          stroke="currentColor"
          strokeWidth="32"
          strokeLinejoin="round"
        />
        <circle cx="256" cy="256" r="64" fill="currentColor" />
      </svg>
      <span className="start-title">Second Sight</span>
      <span className="start-hint">{label}</span>
    </button>
  );
}

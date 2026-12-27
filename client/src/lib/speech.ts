type Listener = (text: string) => void;

interface SpeakOptions {
  /** Cancel whatever is being said now (default true). */
  interrupt?: boolean;
  /** Drop this message if something is already being said. */
  skipIfSpeaking?: boolean;
  /** Store it for the "repeat" command (default true). */
  remember?: boolean;
}

/** Text-to-speech wrapper around the Web Speech API. */
class Speaker {
  lang = 'en-IN';
  rate = 1;
  /** In screen-reader mode the app stays silent; listeners still receive the text. */
  muted = false;

  private last = '';
  private listeners = new Set<Listener>();

  get supported(): boolean {
    return typeof window !== 'undefined' && 'speechSynthesis' in window;
  }

  get isSpeaking(): boolean {
    return this.supported && window.speechSynthesis.speaking;
  }

  get lastText(): string {
    return this.last;
  }

  subscribe(listener: Listener): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  private pickVoice(): SpeechSynthesisVoice | null {
    const voices = window.speechSynthesis.getVoices();
    const base = this.lang.slice(0, 2);
    return (
      voices.find((v) => v.lang === this.lang) ??
      voices.find((v) => v.lang.replace('_', '-').startsWith(base)) ??
      null
    );
  }

  speak(text: string, opts: SpeakOptions = {}): Promise<void> {
    const { interrupt = true, skipIfSpeaking = false, remember = true } = opts;
    const clean = text.trim();
    if (!clean) return Promise.resolve();
    if (skipIfSpeaking && this.isSpeaking) return Promise.resolve();

    if (remember) this.last = clean;
    this.listeners.forEach((l) => l(clean));
    if (!this.supported || this.muted) return Promise.resolve();

    const synth = window.speechSynthesis;
    if (interrupt) synth.cancel();

    // Chrome cuts off long utterances, so speak sentence by sentence.
    const chunks = clean.match(/[^.!?।]+[.!?।]*/g)?.map((c) => c.trim()).filter(Boolean) ?? [clean];
    const voice = this.pickVoice();

    return new Promise((resolve) => {
      let finished = false;
      const done = () => {
        if (!finished) {
          finished = true;
          resolve();
        }
      };
      chunks.forEach((chunk, i) => {
        const u = new SpeechSynthesisUtterance(chunk);
        u.lang = this.lang;
        u.rate = this.rate;
        if (voice) u.voice = voice;
        if (i === chunks.length - 1) {
          u.onend = done;
          u.onerror = done;
        }
        synth.speak(u);
      });
      // Some browsers never fire onend; don't let callers wait forever.
      window.setTimeout(done, Math.max(4000, (clean.length * 90) / this.rate));
    });
  }

  stop(): void {
    if (this.supported) window.speechSynthesis.cancel();
  }
}

export const speaker = new Speaker();

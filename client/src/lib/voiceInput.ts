/* Speech recognition wrapper. The Web Speech API is not in TypeScript's DOM types yet. */
/* eslint-disable @typescript-eslint/no-explicit-any */

const RecognitionCtor: any =
  typeof window !== 'undefined'
    ? (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition
    : undefined;

type TextHandler = (text: string) => void;

/**
 * One recognizer shared by two uses:
 * - continuous listening for voice commands
 * - a one-off "listen for the question" after the Ask button
 * Browsers allow only one active recognizer, so both go through here.
 */
class VoiceInput {
  readonly supported = Boolean(RecognitionCtor);

  private rec: any = null;
  private running = false;
  private wantContinuous = false;
  private onText: TextHandler | null = null;
  private pendingOnce: TextHandler | null = null;
  private lang = 'en-IN';

  setLang(lang: string) {
    if (lang === this.lang) return;
    this.lang = lang;
    if (this.rec) {
      this.rec.lang = lang;
      this.halt(); // onend restarts it with the new language
    }
  }

  private ensure(): any {
    if (this.rec || !RecognitionCtor) return this.rec;
    const rec = new RecognitionCtor();
    rec.continuous = true;
    rec.interimResults = false;
    rec.maxAlternatives = 1;
    rec.lang = this.lang;

    rec.onresult = (e: any) => {
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const result = e.results[i];
        if (!result.isFinal) continue;
        const text = String(result[0]?.transcript ?? '').trim();
        if (!text) continue;
        if (this.pendingOnce) {
          const resolve = this.pendingOnce;
          this.pendingOnce = null;
          if (!this.wantContinuous) this.halt();
          resolve(text);
        } else {
          this.onText?.(text);
        }
      }
    };

    rec.onerror = (e: any) => {
      if (e.error === 'not-allowed' || e.error === 'service-not-allowed') {
        this.wantContinuous = false;
        const resolve = this.pendingOnce;
        this.pendingOnce = null;
        resolve?.('');
      }
    };

    rec.onend = () => {
      this.running = false;
      // Mobile browsers stop recognition after silence; keep it alive while wanted.
      if (this.wantContinuous || this.pendingOnce) {
        window.setTimeout(() => this.begin(), 250);
      }
    };

    this.rec = rec;
    return rec;
  }

  private begin() {
    const rec = this.ensure();
    if (!rec || this.running) return;
    try {
      rec.start();
      this.running = true;
    } catch {
      // start() throws if it is already running
    }
  }

  private halt() {
    if (this.rec && this.running) {
      try {
        this.rec.stop();
      } catch {
        /* ignore */
      }
    }
  }

  startContinuous(onText: TextHandler) {
    this.onText = onText;
    this.wantContinuous = true;
    this.begin();
  }

  stopContinuous() {
    this.wantContinuous = false;
    this.onText = null;
    if (!this.pendingOnce) this.halt();
  }

  /** Resolve with the next thing the user says, or '' after the timeout. */
  listenOnce(timeoutMs = 8000): Promise<string> {
    if (!this.supported) return Promise.resolve('');
    return new Promise((resolve) => {
      const finish: TextHandler = (text) => {
        window.clearTimeout(timer);
        resolve(text);
      };
      const timer = window.setTimeout(() => {
        if (this.pendingOnce === finish) {
          this.pendingOnce = null;
          if (!this.wantContinuous) this.halt();
        }
        resolve('');
      }, timeoutMs);
      this.pendingOnce = finish;
      this.begin();
    });
  }
}

export const voiceInput = new VoiceInput();

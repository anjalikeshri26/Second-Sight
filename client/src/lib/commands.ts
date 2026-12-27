export type Command =
  | { type: 'describe' | 'read' | 'currency' | 'flip' | 'stop' | 'repeat' | 'help' }
  | { type: 'obstacles'; on: boolean }
  | { type: 'ask'; question: string };

const has = (text: string, words: string[]) =>
  words.some((w) => (/^[a-z' ]+$/.test(w) ? new RegExp(`\\b${w}s?\\b`).test(text) : text.includes(w)));

/** Turn a spoken phrase (English or Hindi) into an app command. */
export function parseCommand(raw: string): Command | null {
  const t = raw.toLowerCase().replace(/[.,!?]/g, '').trim();
  if (!t) return null;

  if (/^(stop|quiet|cancel|silence|shut up|enough)\b/.test(t) || has(t, ['रुको', 'चुप', 'बस करो', 'ruko', 'chup'])) {
    return { type: 'stop' };
  }
  if (has(t, ['repeat', 'say again', 'say that again', 'दोबारा', 'फिर से', 'dobara'])) {
    return { type: 'repeat' };
  }
  if (/^help\b/.test(t) || has(t, ['what can you do', 'मदद', 'madad'])) {
    return { type: 'help' };
  }
  if (has(t, ['switch camera', 'flip', 'front camera', 'back camera', 'rear camera', 'selfie', 'कैमरा बदलो', 'camera badlo'])) {
    return { type: 'flip' };
  }
  if (has(t, ['obstacle', 'रुकावट'])) {
    return { type: 'obstacles', on: !has(t, ['off', 'disable', 'stop', 'बंद', 'band']) };
  }

  if (/^where am i\b/.test(t)) return { type: 'describe' };

  const ask = t.match(/^(ask|question|tell me|पूछो)\s+(.+)/);
  if (ask) return { type: 'ask', question: ask[2] };
  if (/^(is there|are there|is it|is this|where|which|who|how many|what colou?r|can you see|do you see)\b/.test(t)) {
    return { type: 'ask', question: raw.trim() };
  }

  if (has(t, ['money', 'currency', 'cash', 'rupee', 'banknote', 'note', 'paise', 'paisa', 'पैसे', 'नोट', 'रुपये'])) {
    return { type: 'currency' };
  }
  if (has(t, ['read', 'text', 'sign', 'label', 'padho', 'पढ़ो', 'पढ़'])) {
    return { type: 'read' };
  }
  if (
    has(t, [
      'describe', 'what do you see', "what's in front", 'what is in front', 'in front of me',
      'look', 'looking', 'scene', 'around me', 'surroundings', 'where am i',
      'dekho', 'batao', 'देखो', 'बताओ', 'सामने क्या है', 'क्या है',
    ])
  ) {
    return { type: 'describe' };
  }
  return null;
}

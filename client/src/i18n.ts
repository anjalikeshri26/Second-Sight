import type { Facing, Lang, ObstacleWarning, VisionMode } from './types';

export interface Strings {
  start: string;
  welcome: string;
  looking: Record<VisionMode, string>;
  busy: string;
  cameraNotReady: string;
  cameraError: string;
  error: string;
  offline: string;
  rateLimited: string;
  askPrompt: string;
  noQuestion: string;
  flipped: (to: Facing) => string;
  obstaclesOn: string;
  obstaclesOff: string;
  obstaclesBackOnly: string;
  obstacleReady: string;
  obstacleFailed: string;
  voiceOn: string;
  voiceOff: string;
  help: string;
  nothingToRepeat: string;
  buttons: {
    describe: string;
    read: string;
    currency: string;
    ask: string;
    flip: string;
    obstacles: string;
    repeat: string;
    stop: string;
    settings: string;
  };
}

const en: Strings = {
  start: 'Tap anywhere to start Second Sight',
  welcome:
    'Second Sight is ready. The big buttons are Describe, Read, Money and Ask, from top left. You can also say commands like describe, read, money, or switch camera. Say help to hear all commands.',
  looking: {
    describe: 'Looking.',
    read: 'Reading.',
    currency: 'Checking the money.',
    ask: 'Let me check.',
  },
  busy: 'Still working, please wait.',
  cameraNotReady: 'The camera is not ready yet.',
  cameraError: 'I could not open the camera. Please allow camera access and reload.',
  error: 'Sorry, I could not understand that view. Please try again.',
  rateLimited: 'Too many requests. Please wait a minute and try again.',
  offline: 'You are offline. Scene description needs the internet. Obstacle warnings still work.',
  askPrompt: 'What would you like to know?',
  noQuestion: "I didn't hear a question.",
  flipped: (to) => (to === 'user' ? 'Front camera.' : 'Back camera.'),
  obstaclesOn: 'Obstacle warnings on.',
  obstaclesOff: 'Obstacle warnings off.',
  obstaclesBackOnly: 'Obstacle warnings work with the back camera only.',
  obstacleReady: 'Obstacle warnings are active.',
  obstacleFailed: 'Obstacle detection could not start on this phone.',
  voiceOn: 'Voice commands on.',
  voiceOff: 'Voice commands off.',
  help:
    'Commands: describe, or what is in front of me. Read, to read signs and labels. Money, to check notes. Ask, followed by your question, for example ask is there a chair. Switch camera. Obstacles on, or obstacles off. Repeat. And stop.',
  nothingToRepeat: 'Nothing to repeat yet.',
  buttons: {
    describe: 'Describe',
    read: 'Read text',
    currency: 'Money',
    ask: 'Ask',
    flip: 'Flip camera',
    obstacles: 'Obstacles',
    repeat: 'Repeat',
    stop: 'Stop',
    settings: 'Settings',
  },
};

const hi: Strings = {
  start: 'सेकंड साइट शुरू करने के लिए कहीं भी टैप करें',
  welcome:
    'सेकंड साइट तैयार है। बड़े बटन हैं: देखो, पढ़ो, पैसे और पूछो। आप बोलकर भी कह सकते हैं: देखो, पढ़ो, पैसे, या कैमरा बदलो। सारे कमांड सुनने के लिए मदद बोलें।',
  looking: {
    describe: 'देख रहा हूँ।',
    read: 'पढ़ रहा हूँ।',
    currency: 'पैसे देख रहा हूँ।',
    ask: 'देखता हूँ।',
  },
  busy: 'अभी काम चल रहा है, थोड़ा रुकिए।',
  cameraNotReady: 'कैमरा अभी तैयार नहीं है।',
  cameraError: 'कैमरा नहीं खुल पाया। कृपया कैमरा की अनुमति दें और पेज दोबारा खोलें।',
  error: 'माफ़ कीजिए, समझ नहीं पाया। फिर से कोशिश करें।',
  rateLimited: 'बहुत सारे अनुरोध हो गए। एक मिनट रुककर फिर कोशिश करें।',
  offline: 'इंटरनेट नहीं है। रुकावट की चेतावनी फिर भी काम करेगी।',
  askPrompt: 'आप क्या जानना चाहते हैं?',
  noQuestion: 'मुझे सवाल सुनाई नहीं दिया।',
  flipped: (to) => (to === 'user' ? 'सामने वाला कैमरा।' : 'पीछे वाला कैमरा।'),
  obstaclesOn: 'रुकावट की चेतावनी चालू।',
  obstaclesOff: 'रुकावट की चेतावनी बंद।',
  obstaclesBackOnly: 'रुकावट की चेतावनी सिर्फ़ पीछे वाले कैमरे से काम करती है।',
  obstacleReady: 'रुकावट की चेतावनी चालू है।',
  obstacleFailed: 'इस फ़ोन पर रुकावट पहचान शुरू नहीं हो पाई।',
  voiceOn: 'आवाज़ से कमांड चालू।',
  voiceOff: 'आवाज़ से कमांड बंद।',
  help:
    'कमांड: देखो, या सामने क्या है। पढ़ो, बोर्ड और लेबल पढ़ने के लिए। पैसे, नोट पहचानने के लिए। पूछो और फिर सवाल। कैमरा बदलो। रुकावट चालू या रुकावट बंद। दोबारा। और रुको।',
  nothingToRepeat: 'दोहराने के लिए अभी कुछ नहीं है।',
  buttons: {
    describe: 'देखो',
    read: 'पढ़ो',
    currency: 'पैसे',
    ask: 'पूछो',
    flip: 'कैमरा बदलो',
    obstacles: 'रुकावट',
    repeat: 'दोबारा',
    stop: 'रुको',
    settings: 'सेटिंग',
  },
};

export function strings(lang: Lang): Strings {
  return lang === 'hi-IN' ? hi : en;
}

const EN_LABELS: Record<string, string> = {
  'dining table': 'table',
  'potted plant': 'plant',
  tv: 'TV',
};

const HI_LABELS: Record<string, string> = {
  person: 'व्यक्ति',
  bicycle: 'साइकिल',
  car: 'कार',
  motorcycle: 'मोटरसाइकिल',
  bus: 'बस',
  truck: 'ट्रक',
  dog: 'कुत्ता',
  cat: 'बिल्ली',
  cow: 'गाय',
  horse: 'घोड़ा',
  chair: 'कुर्सी',
  bench: 'बेंच',
  couch: 'सोफ़ा',
  'dining table': 'मेज़',
  bed: 'बिस्तर',
  'potted plant': 'गमला',
  'fire hydrant': 'हाइड्रेंट',
  'stop sign': 'स्टॉप साइन',
  'traffic light': 'ट्रैफ़िक लाइट',
  'parking meter': 'पार्किंग मीटर',
  suitcase: 'सूटकेस',
  refrigerator: 'फ्रिज',
  toilet: 'टॉयलेट',
  tv: 'टीवी',
};

export function obstaclePhrase(lang: Lang, w: ObstacleWarning): string {
  const danger = w.level === 'danger';
  if (lang === 'hi-IN') {
    const label = HI_LABELS[w.label] ?? w.label;
    const pos = w.position === 'ahead' ? 'सामने' : w.position === 'left' ? 'बाईं ओर' : 'दाईं ओर';
    return `${label} ${pos}${danger ? ', बहुत पास' : ''}`;
  }
  const raw = EN_LABELS[w.label] ?? w.label;
  const label = raw.charAt(0).toUpperCase() + raw.slice(1);
  const pos = w.position === 'ahead' ? 'ahead' : `on your ${w.position}`;
  return `${label} ${pos}${danger ? ', very close' : ''}`;
}

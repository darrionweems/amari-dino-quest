// ── Text-to-Speech wrapper ──

let cachedVoice: SpeechSynthesisVoice | null = null;
let voiceInitDone = false;

function pickBestVoice(): SpeechSynthesisVoice | null {
  if (voiceInitDone) return cachedVoice;
  if (!('speechSynthesis' in window)) return null;

  const voices = speechSynthesis.getVoices();
  if (voices.length === 0) return null; // voices not loaded yet

  voiceInitDone = true;

  // Preferred voices in priority order (child-friendly, clear enunciation)
  const preferred = ['samantha', 'google uk english female', 'karen', 'moira', 'tessa', 'fiona'];
  for (const name of preferred) {
    const v = voices.find((v) => v.name.toLowerCase().includes(name));
    if (v) { cachedVoice = v; return v; }
  }
  // Fallback: any English female voice
  const female = voices.find((v) => v.lang.startsWith('en') && v.name.toLowerCase().includes('female'));
  if (female) { cachedVoice = female; return female; }
  // Last resort: first English voice
  cachedVoice = voices.find((v) => v.lang.startsWith('en')) ?? null;
  return cachedVoice;
}

// Trigger voice loading
if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
  speechSynthesis.addEventListener?.('voiceschanged', () => { voiceInitDone = false; pickBestVoice(); });
}

// Guard against Chrome speechSynthesis deadlock:
// - Debounce cancel+speak to avoid rapid-fire calls
// - Track pending speech timeouts so they can be cancelled
let lastSpeakTime = 0;
const SPEAK_DEBOUNCE_MS = 80;
let pendingSpeechTimers: ReturnType<typeof setTimeout>[] = [];

/** Cancel all pending delayed speech calls */
export function cancelPendingSpeech(): void {
  for (const id of pendingSpeechTimers) clearTimeout(id);
  pendingSpeechTimers = [];
}

/** Schedule a safeSpeak call after a delay (cancellable) */
export function safeSpeakDelayed(text: string, delayMs: number, rate = 0.9, pitch = 1.1): void {
  const id = setTimeout(() => {
    pendingSpeechTimers = pendingSpeechTimers.filter((t) => t !== id);
    safeSpeak(text, rate, pitch);
  }, delayMs);
  pendingSpeechTimers.push(id);
}

/** Schedule any callback after a delay (cancellable via cancelPendingSpeech) */
export function scheduleAudioTimer(fn: () => void, delayMs: number): void {
  const id = setTimeout(() => {
    pendingSpeechTimers = pendingSpeechTimers.filter((t) => t !== id);
    fn();
  }, delayMs);
  pendingSpeechTimers.push(id);
}

export function safeSpeak(text: string, rate = 0.9, pitch = 1.1): void {
  try {
    if (!('speechSynthesis' in window)) return;
    if (!text) return;

    // Debounce: skip if we just spoke (prevents Chrome freeze)
    const now = performance.now();
    if (now - lastSpeakTime < SPEAK_DEBOUNCE_MS) return;
    lastSpeakTime = now;

    const u = new SpeechSynthesisUtterance(text);
    const voice = pickBestVoice();
    if (voice) u.voice = voice;
    u.rate = rate;
    u.pitch = pitch;
    u.volume = 1.0;

    // Cancel + small delay to avoid Chrome speechSynthesis deadlock
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(u);
  } catch {
    // ignore (headless or blocked)
  }
}

/** Speak a single word slowly — for hover-to-sound feature */
export function safeSpeakWord(word: string): void {
  safeSpeak(word, 0.85, 1.15);
}

// ── SFX Player ──
// Sound effects are loaded lazily from /audio/*.mp3
// For v1, we generate placeholder beeps via Web Audio API

let audioCtx: AudioContext | null = null;

/** Shared AudioContext — used by both SFX and phoneme synth */
export function getAudioCtx(): AudioContext | null {
  if (!audioCtx) {
    try {
      audioCtx = new AudioContext();
    } catch {
      return null;
    }
  }
  // Resume if suspended (happens when created without user gesture)
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

export function playCorrectSfx(): void {
  const ctx = getAudioCtx();
  if (!ctx) return;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.frequency.value = 523;
  osc.type = 'sine';
  gain.gain.setValueAtTime(0.15, ctx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.4);
  osc.start(ctx.currentTime);
  osc.stop(ctx.currentTime + 0.4);
}

export function playWrongSfx(): void {
  const ctx = getAudioCtx();
  if (!ctx) return;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.frequency.value = 220;
  osc.type = 'triangle';
  gain.gain.setValueAtTime(0.1, ctx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.25);
  osc.start(ctx.currentTime);
  osc.stop(ctx.currentTime + 0.25);
}

export function playHatchSfx(): void {
  const ctx = getAudioCtx();
  if (!ctx) return;
  // Crack + rising chirp
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.frequency.setValueAtTime(300, ctx.currentTime);
  osc.frequency.linearRampToValueAtTime(800, ctx.currentTime + 0.6);
  osc.type = 'sine';
  gain.gain.setValueAtTime(0.12, ctx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.8);
  osc.start(ctx.currentTime);
  osc.stop(ctx.currentTime + 0.8);
}

export function playLevelCompleteSfx(): void {
  const ctx = getAudioCtx();
  if (!ctx) return;
  [523, 659, 784].forEach((freq, i) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.frequency.value = freq;
    osc.type = 'sine';
    const t = ctx.currentTime + i * 0.15;
    gain.gain.setValueAtTime(0.12, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.4);
    osc.start(t);
    osc.stop(t + 0.4);
  });
}

export function playButtonSfx(): void {
  const ctx = getAudioCtx();
  if (!ctx) return;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.frequency.value = 400;
  osc.type = 'sine';
  gain.gain.setValueAtTime(0.06, ctx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.08);
  osc.start(ctx.currentTime);
  osc.stop(ctx.currentTime + 0.08);
}

/** Ascending 3-note arpeggio for streak milestones */
export function playStreakSfx(): void {
  const ctx = getAudioCtx();
  if (!ctx) return;
  [587, 740, 880].forEach((freq, i) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.frequency.value = freq;
    osc.type = 'sine';
    const t = ctx.currentTime + i * 0.1;
    gain.gain.setValueAtTime(0.12, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.25);
    osc.start(t);
    osc.stop(t + 0.25);
  });
}

/** Quick double-beep for combo */
export function playComboSfx(): void {
  const ctx = getAudioCtx();
  if (!ctx) return;
  [660, 880].forEach((freq, i) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.frequency.value = freq;
    osc.type = 'sine';
    const t = ctx.currentTime + i * 0.08;
    gain.gain.setValueAtTime(0.08, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.12);
    osc.start(t);
    osc.stop(t + 0.12);
  });
}

/** Very short, soft click for word hover */
export function playHoverSfx(): void {
  const ctx = getAudioCtx();
  if (!ctx) return;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.frequency.value = 600;
  osc.type = 'sine';
  gain.gain.setValueAtTime(0.04, ctx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.04);
  osc.start(ctx.currentTime);
  osc.stop(ctx.currentTime + 0.04);
}

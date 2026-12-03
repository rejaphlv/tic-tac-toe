let ctx: AudioContext | null = null;
let sfxEnabled = true;
let musicTimer: ReturnType<typeof setInterval> | null = null;

export function setSfxEnabled(v: boolean) {
  sfxEnabled = v;
}

function getCtx(): AudioContext | null {
  if (typeof window === "undefined") return null;
  if (!ctx) {
    const AC =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext })
        .webkitAudioContext;
    ctx = new AC();
  }
  if (ctx.state === "suspended") ctx.resume();
  return ctx;
}

function blip(
  freq: number,
  when: number,
  dur: number,
  type: OscillatorType = "sine",
  vol = 0.18,
  endFreq?: number
) {
  const c = getCtx();
  if (!c) return;
  const t = c.currentTime + when;
  const osc = c.createOscillator();
  const gain = c.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  if (endFreq) osc.frequency.exponentialRampToValueAtTime(endFreq, t + dur);
  gain.gain.setValueAtTime(0.0001, t);
  gain.gain.exponentialRampToValueAtTime(vol, t + 0.01);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(gain).connect(c.destination);
  osc.start(t);
  osc.stop(t + dur + 0.05);
}

export const sfx = {
  // "boing" naik untuk Player 1
  placeP1() {
    if (sfxEnabled) blip(450, 0, 0.14, "sine", 0.22, 900);
  },
  // "boop" turun untuk Player 2
  placeP2() {
    if (sfxEnabled) blip(750, 0, 0.14, "sine", 0.22, 350);
  },
  win() {
    if (!sfxEnabled) return;
    [523, 659, 784, 1047, 1319].forEach((f, i) =>
      blip(f, i * 0.11, 0.25, "triangle", 0.2)
    );
  },
  draw() {
    if (!sfxEnabled) return;
    blip(420, 0, 0.25, "triangle", 0.2, 300);
    blip(320, 0.28, 0.4, "triangle", 0.2, 180);
  },
  reset() {
    if (sfxEnabled) blip(600, 0, 0.1, "square", 0.07, 1100);
  },
};

// Melodi kotak musik sederhana (pentatonik C mayor)
const MELODY = [
  523, 659, 784, 659, 880, 784, 659, 523,
  587, 698, 880, 698, 784, 659, 587, 0,
];

export const music = {
  start() {
    if (musicTimer) return;
    let i = 0;
    getCtx();
    musicTimer = setInterval(() => {
      const f = MELODY[i % MELODY.length];
      if (f) blip(f, 0, 0.5, "triangle", 0.05);
      i++;
    }, 380);
  },
  stop() {
    if (musicTimer) clearInterval(musicTimer);
    musicTimer = null;
  },
};
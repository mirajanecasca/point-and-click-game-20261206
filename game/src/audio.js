// Synthesised sound: every effect is built from WebAudio oscillators and filtered
// noise, so the game ships no audio files and makes no network request. Audio
// starts only after the player's first gesture, and M toggles mute.
let ctx = null;
let master = null;
let muted = false;
let ambientNodes = null;

function ensure() {
  if (ctx) return true;
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return false;
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = muted ? 0 : 0.5;
    master.connect(ctx.destination);
  } catch {
    return false;
  }
  return true;
}

export function unlockAudio() {
  if (!ensure()) return;
  if (ctx.state === 'suspended') ctx.resume().catch(() => {});
  startAmbient();
}

export function setMuted(value) {
  muted = value;
  if (master && ctx) master.gain.setTargetAtTime(muted ? 0 : 0.5, ctx.currentTime, 0.05);
}
export function isMuted() {
  return muted;
}

function tone(freq, dur, type, vol, when = 0, slideTo = null) {
  if (!ensure() || muted) return;
  const t0 = ctx.currentTime + when;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo !== null) osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t0 + dur);
  gain.gain.setValueAtTime(0, t0);
  gain.gain.linearRampToValueAtTime(vol, t0 + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(gain);
  gain.connect(master);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

function noiseBurst(dur, vol, filterFreq, when = 0) {
  if (!ensure() || muted) return;
  const t0 = ctx.currentTime + when;
  const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
  const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ctx.createBufferSource();
  src.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = filterFreq;
  const gain = ctx.createGain();
  gain.gain.value = vol;
  src.connect(filter);
  filter.connect(gain);
  gain.connect(master);
  src.start(t0);
}

// A quiet loop of surf: brown-ish noise through a slow-breathing lowpass filter.
function startAmbient() {
  if (ambientNodes || !ctx) return;
  const len = ctx.sampleRate * 2;
  const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  let last = 0;
  for (let i = 0; i < len; i += 1) {
    const white = Math.random() * 2 - 1;
    last = (last + 0.02 * white) / 1.02;
    data[i] = last * 3.2;
  }
  const src = ctx.createBufferSource();
  src.buffer = buffer;
  src.loop = true;
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = 320;
  const gain = ctx.createGain();
  gain.gain.value = 0.05;
  const lfo = ctx.createOscillator();
  lfo.frequency.value = 0.08;
  const lfoGain = ctx.createGain();
  lfoGain.gain.value = 0.025;
  lfo.connect(lfoGain);
  lfoGain.connect(gain.gain);
  src.connect(filter);
  filter.connect(gain);
  gain.connect(master);
  src.start();
  lfo.start();
  ambientNodes = { src, lfo };
}

export const sfx = {
  click() {
    tone(660, 0.07, 'triangle', 0.12);
  },
  step() {
    noiseBurst(0.05, 0.05, 500);
  },
  pickup() {
    tone(523.25, 0.12, 'sine', 0.16);
    tone(783.99, 0.18, 'sine', 0.16, 0.09);
  },
  unlock() {
    tone(220, 0.1, 'square', 0.08);
    tone(330, 0.14, 'square', 0.08, 0.1);
    noiseBurst(0.12, 0.1, 1200, 0.08);
  },
  pour() {
    noiseBurst(0.5, 0.09, 900);
    tone(180, 0.5, 'sine', 0.05, 0, 120);
  },
  strike() {
    noiseBurst(0.08, 0.22, 4000);
    tone(1200, 0.1, 'triangle', 0.1, 0.02, 500);
  },
  door() {
    tone(140, 0.4, 'sawtooth', 0.05, 0, 90);
    noiseBurst(0.3, 0.06, 700, 0.05);
  },
  win() {
    [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => tone(f, 0.5, 'sine', 0.14, i * 0.14));
  },
  deny() {
    tone(160, 0.16, 'square', 0.07, 0, 110);
  },
};

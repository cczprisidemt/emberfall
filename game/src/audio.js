// Emberfall — tiny WebAudio synth. No audio files, no network: every sound
// is a few oscillators shaped on the fly. Muted until the first gesture.

let ctx = null;
let enabled = true;

export function setSound(on) {
  enabled = on;
}
export function soundOn() {
  return enabled;
}

function ensure() {
  if (!enabled) return null;
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, dur, { type = 'sine', gain = 0.12, slide = 0, delay = 0 } = {}) {
  const ac = ensure();
  if (!ac) return;
  const t0 = ac.currentTime + delay;
  const osc = ac.createOscillator();
  const g = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slide) osc.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), t0 + dur);
  g.gain.setValueAtTime(0, t0);
  g.gain.linearRampToValueAtTime(gain, t0 + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(g).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

function noise(dur, { gain = 0.08, delay = 0, freq = 1200 } = {}) {
  const ac = ensure();
  if (!ac) return;
  const t0 = ac.currentTime + delay;
  const len = Math.floor(ac.sampleRate * dur);
  const buf = ac.createBuffer(1, len, ac.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ac.createBufferSource();
  src.buffer = buf;
  const filter = ac.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.value = freq;
  const g = ac.createGain();
  g.gain.value = gain;
  src.connect(filter).connect(g).connect(ac.destination);
  src.start(t0);
}

export const sfx = {
  card() { noise(0.12, { gain: 0.05, freq: 2400 }); },
  attack() { noise(0.16, { gain: 0.1, freq: 900 }); tone(160, 0.14, { type: 'triangle', slide: -90 }); },
  heavy() { noise(0.28, { gain: 0.14, freq: 500 }); tone(90, 0.3, { type: 'triangle', slide: -40, gain: 0.16 }); },
  block() { tone(420, 0.12, { type: 'triangle', gain: 0.08 }); tone(630, 0.16, { type: 'sine', gain: 0.06, delay: 0.03 }); },
  hurt() { tone(220, 0.18, { type: 'sawtooth', gain: 0.05, slide: -120 }); },
  poison() { tone(520, 0.2, { type: 'sine', gain: 0.05, slide: -300 }); },
  buff() { tone(523, 0.14, { gain: 0.07 }); tone(784, 0.2, { gain: 0.07, delay: 0.08 }); },
  coin() { tone(988, 0.09, { type: 'square', gain: 0.03 }); tone(1319, 0.16, { type: 'square', gain: 0.03, delay: 0.06 }); },
  reward() { [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.22, { gain: 0.07, delay: i * 0.09 })); },
  death() { tone(392, 0.5, { type: 'triangle', slide: -260, gain: 0.1 }); },
  turn() { tone(330, 0.1, { type: 'triangle', gain: 0.05 }); },
  select() { tone(660, 0.07, { gain: 0.04 }); },
};

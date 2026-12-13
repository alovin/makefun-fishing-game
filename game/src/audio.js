// Tiny WebAudio voice: cast whoosh, splash, bite bell, reel clicks. No assets.
export function makeAudio() {
  let ctx = null;
  const ensure = () => { if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { ctx = null; } } return ctx; };
  const tone = (freq, dur, type = 'sine', gain = 0.12, slide = 0) => {
    const c = ensure(); if (!c) return;
    const o = c.createOscillator(), g = c.createGain();
    o.type = type; o.frequency.value = freq;
    if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(40, freq + slide), c.currentTime + dur);
    g.gain.setValueAtTime(gain, c.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, c.currentTime + dur);
    o.connect(g).connect(c.destination); o.start(); o.stop(c.currentTime + dur);
  };
  const noise = (dur, gain = 0.08, freq = 900) => {
    const c = ensure(); if (!c) return;
    const buf = c.createBuffer(1, c.sampleRate * dur, c.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length);
    const src = c.createBufferSource(); src.buffer = buf;
    const f = c.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = freq;
    const g = c.createGain(); g.gain.value = gain;
    src.connect(f).connect(g).connect(c.destination); src.start();
  };
  return {
    unlock: ensure,
    cast: () => noise(0.35, 0.05, 1400),
    splash: () => noise(0.3, 0.1, 700),
    nibble: () => tone(620, 0.09, 'sine', 0.05),
    bite: () => { tone(1180, 0.16, 'triangle', 0.16); tone(1560, 0.22, 'triangle', 0.12); },
    hook: () => tone(300, 0.2, 'sawtooth', 0.06, 500),
    catchFish: () => [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => tone(f, 0.22, 'triangle', 0.12), i * 90)),
    escape: () => tone(420, 0.3, 'sine', 0.08, -220),
    snap: () => { noise(0.12, 0.14, 2400); tone(180, 0.3, 'sine', 0.08, -90); },
    buy: () => tone(880, 0.14, 'triangle', 0.1),
  };
}

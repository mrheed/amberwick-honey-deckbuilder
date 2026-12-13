// Sound effects synthesised with WebAudio (no sound files): stings are bright plucks, Wax a
// soft thud, Honey a rising bubble, hits a noise burst, victory a little hive fanfare.

const SOUNDS = {
  hit: [{ type: 'noise', dur: 0.12, gain: 0.35, filter: 1800 }, { type: 'square', f: 140, to: 70, dur: 0.1, gain: 0.12 }],
  bigHit: [{ type: 'noise', dur: 0.22, gain: 0.45, filter: 1200 }, { type: 'square', f: 110, to: 45, dur: 0.2, gain: 0.18 }],
  hurt: [{ type: 'sawtooth', f: 220, to: 90, dur: 0.2, gain: 0.16 }, { type: 'noise', dur: 0.1, gain: 0.25, filter: 900 }],
  block: [{ type: 'triangle', f: 300, to: 260, dur: 0.1, gain: 0.2 }],
  wax: [{ type: 'triangle', f: 420, to: 520, dur: 0.12, gain: 0.14 }],
  honey: [{ type: 'sine', f: 520, to: 900, dur: 0.14, gain: 0.14 }, { type: 'sine', f: 780, to: 1200, dur: 0.12, gain: 0.08, delay: 0.06 }],
  steal: [{ type: 'square', f: 700, to: 300, dur: 0.25, gain: 0.1 }],
  kill: [{ type: 'triangle', f: 660, dur: 0.1, gain: 0.15 }, { type: 'triangle', f: 990, dur: 0.14, gain: 0.13, delay: 0.08 }],
  sting: [{ type: 'sawtooth', f: 900, to: 1500, dur: 0.07, gain: 0.08 }, { type: 'noise', dur: 0.05, gain: 0.15, filter: 4000 }],
  card: [{ type: 'triangle', f: 600, to: 760, dur: 0.08, gain: 0.12 }],
  draw: [{ type: 'noise', dur: 0.05, gain: 0.08, filter: 6000 }],
  pick: [{ type: 'triangle', f: 880, dur: 0.06, gain: 0.12 }],
  deny: [{ type: 'square', f: 180, dur: 0.12, gain: 0.08 }],
  endTurn: [{ type: 'triangle', f: 392, dur: 0.1, gain: 0.12 }, { type: 'triangle', f: 330, dur: 0.14, gain: 0.12, delay: 0.09 }],
  victory: [523, 659, 784, 1046].map((f, i) => ({ type: 'triangle', f, dur: 0.2, gain: 0.14, delay: i * 0.11 })),
  defeat: [392, 330, 262, 196].map((f, i) => ({ type: 'sawtooth', f, dur: 0.3, gain: 0.08, delay: i * 0.18 })),
  buy: [{ type: 'sine', f: 988, dur: 0.08, gain: 0.12 }, { type: 'sine', f: 1318, dur: 0.12, gain: 0.1, delay: 0.07 }],
  heal: [{ type: 'sine', f: 440, to: 660, dur: 0.4, gain: 0.12 }],
  upgrade: [{ type: 'triangle', f: 523, to: 1046, dur: 0.3, gain: 0.12 }],
  step: [{ type: 'triangle', f: 300, dur: 0.06, gain: 0.1 }],
};

export function makeSfx(getCtx, out) {
  let noiseBuf = null;
  const noise = (ac) => {
    if (noiseBuf) return noiseBuf;
    noiseBuf = ac.createBuffer(1, ac.sampleRate * 0.5, ac.sampleRate);
    const d = noiseBuf.getChannelData(0);
    let seed = 12345;
    for (let i = 0; i < d.length; i += 1) {
      seed = (seed * 1103515245 + 12345) & 0x7fffffff;
      d[i] = (seed / 0x7fffffff) * 2 - 1;
    }
    return noiseBuf;
  };
  return {
    play(name) {
      const ac = getCtx();
      if (!ac || !SOUNDS[name]) return;
      const now = ac.currentTime;
      for (const p of SOUNDS[name]) {
        const start = now + (p.delay ?? 0);
        const g = ac.createGain();
        g.gain.setValueAtTime(0.0001, start);
        g.gain.exponentialRampToValueAtTime(p.gain, start + 0.01);
        g.gain.exponentialRampToValueAtTime(0.0001, start + p.dur);
        g.connect(out());
        if (p.type === 'noise') {
          const src = ac.createBufferSource();
          src.buffer = noise(ac);
          const f = ac.createBiquadFilter();
          f.type = 'lowpass';
          f.frequency.value = p.filter ?? 2000;
          src.connect(f);
          f.connect(g);
          src.start(start);
          src.stop(start + p.dur + 0.02);
        } else {
          const osc = ac.createOscillator();
          osc.type = p.type;
          osc.frequency.setValueAtTime(p.f, start);
          if (p.to) osc.frequency.exponentialRampToValueAtTime(p.to, start + p.dur);
          osc.connect(g);
          osc.start(start);
          osc.stop(start + p.dur + 0.02);
        }
      }
    },
  };
}

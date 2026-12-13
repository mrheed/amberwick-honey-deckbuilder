// A small generative score: a plucked pentatonic melody over a soft drone, its tempo and key
// chosen by mood (title, map, fight, boss). Scheduled a bar ahead on the WebAudio clock.

const MOODS = {
  title: { bpm: 84, root: 220, scale: [0, 2, 4, 7, 9, 12], wave: 'triangle', density: 0.55 },
  map: { bpm: 92, root: 196, scale: [0, 2, 4, 7, 9, 12], wave: 'triangle', density: 0.45 },
  fight: { bpm: 118, root: 174.6, scale: [0, 3, 5, 7, 10, 12], wave: 'square', density: 0.6 },
  boss: { bpm: 132, root: 164.8, scale: [0, 1, 5, 7, 8, 12], wave: 'sawtooth', density: 0.7 },
};

export function makeMusic(getCtx, out) {
  let mood = 'none';
  let nextTime = 0;
  let step = 0;
  let seed = 7;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
  const note = (ac, freq, start, dur, wave, gain) => {
    const osc = ac.createOscillator();
    const g = ac.createGain();
    osc.type = wave;
    osc.frequency.value = freq;
    g.gain.setValueAtTime(0.0001, start);
    g.gain.exponentialRampToValueAtTime(gain, start + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, start + dur);
    osc.connect(g);
    g.connect(out());
    osc.start(start);
    osc.stop(start + dur + 0.05);
  };
  return {
    set(name) {
      if (name === mood) return;
      mood = name;
      step = 0;
    },
    /** Called every frame: schedules notes up to half a second ahead. */
    tick() {
      const ac = getCtx();
      if (!ac || mood === 'none' || !MOODS[mood]) return;
      const m = MOODS[mood];
      const beat = 60 / m.bpm / 2;
      if (nextTime < ac.currentTime) nextTime = ac.currentTime + 0.05;
      while (nextTime < ac.currentTime + 0.5) {
        if (step % 8 === 0) note(ac, m.root / 2, nextTime, beat * 7.5, 'sine', 0.05);
        if (rand() < m.density) {
          const deg = m.scale[Math.floor(rand() * m.scale.length)];
          note(ac, m.root * 2 ** (deg / 12) * (rand() < 0.25 ? 2 : 1), nextTime, beat * 1.6, m.wave, m.wave === 'triangle' ? 0.05 : 0.022);
        }
        nextTime += beat;
        step += 1;
      }
    },
  };
}

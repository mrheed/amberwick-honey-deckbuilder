// The audio front door: one AudioContext, created on the first click or key press (browsers
// require a gesture), a master volume, M-less mute with the N key, sfx and music.
import { makeSfx } from './sfx.js';
import { makeMusic } from './music.js';

export function makeAudio() {
  let ac = null;
  let master = null;
  let muted = false;
  const getCtx = () => ac;
  const out = () => master;
  const sfx = makeSfx(getCtx, out);
  const music = makeMusic(getCtx, out);
  const unlock = () => {
    if (ac) return;
    try {
      ac = new AudioContext();
      master = ac.createGain();
      master.gain.value = 0.7;
      master.connect(ac.destination);
    } catch {
      ac = null;
    }
  };
  window.addEventListener('mousedown', unlock);
  window.addEventListener('keydown', (e) => {
    unlock();
    if (e.key === 'n' && master) {
      muted = !muted;
      master.gain.value = muted ? 0 : 0.7;
    }
  });
  return {
    play: (name) => sfx.play(name),
    music: (name) => music.set(name),
    tick: () => music.tick(),
    get muted() {
      return muted;
    },
  };
}

/** A silent stand-in for the screenshot scenes. */
export function makeSilentAudio() {
  return { play() {}, music() {}, tick() {}, muted: true };
}

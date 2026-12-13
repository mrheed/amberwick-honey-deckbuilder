// Boot: build the view, input, audio and app, then run the frame loop. With ?shot=<scene> the
// page stages one of the screenshot scenes instead (see shots.js) and raises window.__shotReady.
import { makeView } from './core/view.js';
import { makeInput } from './core/input.js';
import { makeAudio, makeSilentAudio } from './audio/audio.js';
import { makeApp } from './app.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
const view = makeView(canvas);
const params = new URLSearchParams(location.search);
const shot = params.get('shot');
const audio = shot ? makeSilentAudio() : makeAudio();
const input = makeInput(view);
const app = makeApp(audio);
window.amberwick = app;

if (shot) {
  stageShot(app, shot, Number(params.get('seed') ?? 1));
  app.frozen = true;
  view.begin();
  app.draw(view.ctx, null);
  view.end();
  window.__shotReady = true;
} else {
  app.go('title', {});
  let last = performance.now();
  const frame = (now) => {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    app.update(dt);
    view.begin();
    app.draw(view.ctx, input);
    view.end();
    input.endFrame();
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}

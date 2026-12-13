// The canvas and its scaling: the game draws on a fixed 1280x800 stage, letterboxed to fit the
// window at the device's pixel ratio, so every layout number in the game is in stage pixels.

export const STAGE_W = 1280;
export const STAGE_H = 800;

export function makeView(canvas) {
  const ctx = canvas.getContext('2d');
  const view = { canvas, ctx, scale: 1, offsetX: 0, offsetY: 0, dpr: 1 };
  const fit = () => {
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const w = window.innerWidth;
    const h = window.innerHeight;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    canvas.style.width = `${w}px`;
    canvas.style.height = `${h}px`;
    const scale = Math.min(w / STAGE_W, h / STAGE_H);
    view.scale = scale;
    view.dpr = dpr;
    view.offsetX = (w - STAGE_W * scale) / 2;
    view.offsetY = (h - STAGE_H * scale) / 2;
  };
  fit();
  window.addEventListener('resize', fit);
  /** Clear the whole canvas and set the transform so drawing happens in stage pixels. */
  view.begin = () => {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = '#0d0703';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    const s = view.scale * view.dpr;
    ctx.setTransform(s, 0, 0, s, view.offsetX * view.dpr, view.offsetY * view.dpr);
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, STAGE_W, STAGE_H);
    ctx.clip();
  };
  view.end = () => {
    ctx.restore();
  };
  /** Window pixels to stage pixels. */
  view.toStage = (clientX, clientY) => ({
    x: (clientX - view.offsetX) / view.scale,
    y: (clientY - view.offsetY) / view.scale,
  });
  return view;
}

// Mouse and keyboard, read in stage pixels. Screens ask for the pointer, the clicks of this frame
// and the keys pressed this frame; nothing else in the game touches DOM events.

export function makeInput(view) {
  const input = {
    x: -999,
    y: -999,
    down: false,
    clicked: false,
    released: false,
    rightClicked: false,
    keys: new Set(),
    wheel: 0,
    cursor: 'default',
  };
  const canvas = view.canvas;
  const move = (e) => {
    const p = view.toStage(e.clientX, e.clientY);
    input.x = p.x;
    input.y = p.y;
  };
  canvas.addEventListener('mousemove', move);
  canvas.addEventListener('mousedown', (e) => {
    move(e);
    if (e.button === 2) {
      input.rightClicked = true;
      return;
    }
    input.down = true;
    input.clicked = true;
  });
  window.addEventListener('mouseup', (e) => {
    if (e.button === 2) return;
    input.down = false;
    input.released = true;
  });
  canvas.addEventListener('contextmenu', (e) => e.preventDefault());
  canvas.addEventListener('wheel', (e) => {
    input.wheel += Math.sign(e.deltaY);
  }, { passive: true });
  window.addEventListener('keydown', (e) => {
    if (e.repeat) return;
    input.keys.add(e.key.length === 1 ? e.key.toLowerCase() : e.key);
    if (e.key === ' ' || e.key.startsWith('Arrow')) e.preventDefault();
  });
  /** True when the pointer is inside the rectangle. */
  input.over = (x, y, w, h) => input.x >= x && input.x <= x + w && input.y >= y && input.y <= y + h;
  input.pressed = (key) => input.keys.has(key);
  /** Call once at the end of each frame. */
  input.endFrame = () => {
    input.clicked = false;
    input.released = false;
    input.rightClicked = false;
    input.keys.clear();
    input.wheel = 0;
    canvas.style.cursor = input.cursor;
    input.cursor = 'default';
  };
  return input;
}

// Keyboard and mouse input — one small state object the game loop reads.
export function createInput(canvas) {
  const keys = new Set();
  const input = { keys, mouseX: 0, mouseY: 0, mouseDown: false, pressed: new Set() };
  window.addEventListener('keydown', (e) => {
    if (!keys.has(e.code)) input.pressed.add(e.code);
    keys.add(e.code);
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) e.preventDefault();
  });
  window.addEventListener('keyup', (e) => keys.delete(e.code));
  canvas.addEventListener('mousemove', (e) => { const r = canvas.getBoundingClientRect(); input.mouseX = e.clientX - r.left; input.mouseY = e.clientY - r.top; });
  canvas.addEventListener('mousedown', () => { input.mouseDown = true; });
  window.addEventListener('mouseup', () => { input.mouseDown = false; });
  input.isDown = (code) => keys.has(code);
  input.wasPressed = (code) => input.pressed.has(code);
  input.endFrame = () => input.pressed.clear();
  return input;
}
export function thrustVector(input) {
  let x = 0, y = 0;
  if (input.isDown('KeyW') || input.isDown('ArrowUp')) y -= 1;
  if (input.isDown('KeyS') || input.isDown('ArrowDown')) y += 1;
  if (input.isDown('KeyA') || input.isDown('ArrowLeft')) x -= 1;
  if (input.isDown('KeyD') || input.isDown('ArrowRight')) x += 1;
  const len = Math.hypot(x, y) || 1;
  return { x: x / len, y: y / len, active: x !== 0 || y !== 0 };
}

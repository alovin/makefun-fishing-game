// Keyboard and mouse: hold to charge/reel, tap to strike, number keys for spots and shop.
export function makeInput(canvas, handlers) {
  const input = { held: false };
  const down = (e) => {
    if (e.repeat) return;
    if (e.code === 'Space') { e.preventDefault(); input.held = true; handlers.press(); }
    else if (e.key >= '1' && e.key <= '7') handlers.number(Number(e.key));
    else if (e.key === 'l' || e.key === 'L' || e.key === 'Tab') { e.preventDefault(); handlers.toggleLog(); }
    else if (e.key === 'r' || e.key === 'R') handlers.restart();
  };
  const up = (e) => { if (e.code === 'Space') { input.held = false; handlers.release(); } };
  canvas.addEventListener('pointerdown', () => { input.held = true; handlers.press(); });
  window.addEventListener('pointerup', () => { if (input.held) { input.held = false; handlers.release(); } });
  window.addEventListener('keydown', down);
  window.addEventListener('keyup', up);
  return input;
}

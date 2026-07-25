// Mouse / touch aiming. Press and drag away from the cue ball (slingshot):
// the shot fires toward the opposite of the drag, power scales with distance.

const MAX_PULL = 160;        // drag distance (px) for full power
const MAX_SHOT_SPEED = 1350; // px/second at full power

export function setupInput(canvas, game) {
  let dragging = false;

  function toCanvas(e) {
    const rect = canvas.getBoundingClientRect();
    const src = e.touches ? e.touches[0] : e;
    return {
      x: (src.clientX - rect.left) * (canvas.width / rect.width),
      y: (src.clientY - rect.top) * (canvas.height / rect.height),
    };
  }

  function updateAim(p) {
    const cue = game.getCueBall();
    const pullX = p.x - cue.x;
    const pullY = p.y - cue.y;
    const dist = Math.hypot(pullX, pullY);
    const power = Math.min(dist, MAX_PULL) / MAX_PULL;
    // Shot direction is opposite the drag.
    const len = dist || 1;
    game.aim = {
      active: true,
      dirX: -pullX / len,
      dirY: -pullY / len,
      power,
    };
  }

  function start(e) {
    if (!game.canShoot()) return;
    e.preventDefault();
    dragging = true;
    updateAim(toCanvas(e));
  }

  function move(e) {
    if (!dragging) return;
    e.preventDefault();
    updateAim(toCanvas(e));
  }

  function end(e) {
    if (!dragging) return;
    e.preventDefault();
    dragging = false;
    const aim = game.aim;
    game.aim = null;
    if (aim && aim.power > 0.02) {
      const v = aim.power * MAX_SHOT_SPEED;
      game.shoot(aim.dirX * v, aim.dirY * v);
    }
  }

  canvas.addEventListener("mousedown", start);
  window.addEventListener("mousemove", move);
  window.addEventListener("mouseup", end);

  canvas.addEventListener("touchstart", start, { passive: false });
  canvas.addEventListener("touchmove", move, { passive: false });
  canvas.addEventListener("touchend", end);
  canvas.addEventListener("touchcancel", end);
}

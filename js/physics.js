// Lightweight 2D pool physics: integration, cushion bounces, ball-ball
// elastic collisions, and pocket capture. All velocities are in px/second.

export const DAMP = 0.992;        // velocity multiplier per fixed step
export const RESTITUTION = 0.86;  // cushion bounciness
export const BALL_RESTITUTION = 0.96;
export const STOP_SPEED = 6;      // below this, a ball is considered stopped

export function speed(b) {
  return Math.hypot(b.vx, b.vy);
}

// Advance the whole table by one fixed timestep `dt` (seconds).
// Returns an array of balls that dropped into a pocket during this step.
export function step(state, dt) {
  const { balls, pockets, bounds } = state;
  const potted = [];

  for (const b of balls) {
    if (b.potted) continue;

    // Integrate position.
    b.x += b.vx * dt;
    b.y += b.vy * dt;

    // Rolling friction.
    b.vx *= DAMP;
    b.vy *= DAMP;
    if (speed(b) < STOP_SPEED) { b.vx = 0; b.vy = 0; }

    // Pocket capture takes priority over cushion bounce (so corner shots drop).
    let dropped = false;
    for (const p of pockets) {
      if (Math.hypot(b.x - p.x, b.y - p.y) < p.captureR) {
        b.potted = true;
        b.vx = 0; b.vy = 0;
        potted.push(b);
        dropped = true;
        break;
      }
    }
    if (dropped) continue;

    // Cushion reflection.
    if (b.x - b.r < bounds.left) {
      b.x = bounds.left + b.r; b.vx = -b.vx * RESTITUTION;
    } else if (b.x + b.r > bounds.right) {
      b.x = bounds.right - b.r; b.vx = -b.vx * RESTITUTION;
    }
    if (b.y - b.r < bounds.top) {
      b.y = bounds.top + b.r; b.vy = -b.vy * RESTITUTION;
    } else if (b.y + b.r > bounds.bottom) {
      b.y = bounds.bottom - b.r; b.vy = -b.vy * RESTITUTION;
    }
  }

  resolveCollisions(balls);
  return potted;
}

// Equal-mass elastic collisions with positional correction to avoid overlap.
function resolveCollisions(balls) {
  for (let i = 0; i < balls.length; i++) {
    const a = balls[i];
    if (a.potted) continue;
    for (let j = i + 1; j < balls.length; j++) {
      const b = balls[j];
      if (b.potted) continue;

      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const dist = Math.hypot(dx, dy);
      const minDist = a.r + b.r;
      if (dist === 0 || dist >= minDist) continue;

      const nx = dx / dist;
      const ny = dy / dist;

      // Separate the pair so they no longer overlap.
      const overlap = (minDist - dist) / 2;
      a.x -= nx * overlap; a.y -= ny * overlap;
      b.x += nx * overlap; b.y += ny * overlap;

      // Relative velocity along the collision normal.
      const rvn = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny;
      if (rvn >= 0) continue; // already separating

      // Impulse for two equal masses (invMass = 1 each -> denominator 2).
      const jImp = -(1 + BALL_RESTITUTION) * rvn / 2;
      a.vx -= jImp * nx; a.vy -= jImp * ny;
      b.vx += jImp * nx; b.vy += jImp * ny;
    }
  }
}

// True when every ball on the table has come to rest.
export function allStopped(balls) {
  return balls.every((b) => b.potted || speed(b) === 0);
}

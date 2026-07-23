// Table geometry, pockets, ball colors, and the opening rack.

export const CANVAS_W = 900;
export const CANVAS_H = 520;
export const RAIL = 40;
export const BALL_RADIUS = 11;

export const BOUNDS = {
  left: RAIL,
  top: RAIL,
  right: CANVAS_W - RAIL,
  bottom: CANVAS_H - RAIL,
};

const POCKET_VISUAL_R = 21;
const POCKET_CAPTURE_R = 20;

const midX = (BOUNDS.left + BOUNDS.right) / 2;
export const centerY = (BOUNDS.top + BOUNDS.bottom) / 2;

export const POCKETS = [
  { x: BOUNDS.left,  y: BOUNDS.top },
  { x: midX,         y: BOUNDS.top },
  { x: BOUNDS.right, y: BOUNDS.top },
  { x: BOUNDS.left,  y: BOUNDS.bottom },
  { x: midX,         y: BOUNDS.bottom },
  { x: BOUNDS.right, y: BOUNDS.bottom },
].map((p) => ({ ...p, r: POCKET_VISUAL_R, captureR: POCKET_CAPTURE_R }));

// Solid colors for 1-8; 9-15 reuse the palette but are drawn as stripes.
export const BALL_COLORS = {
  1: "#e6b800", 2: "#1f3fb0", 3: "#c81e1e", 4: "#5a2a86",
  5: "#d86a1e", 6: "#1e7a3c", 7: "#7a1f1f", 8: "#111111",
  9: "#e6b800", 10: "#1f3fb0", 11: "#c81e1e", 12: "#5a2a86",
  13: "#d86a1e", 14: "#1e7a3c", 15: "#7a1f1f",
};

export const CUE_SPAWN = {
  x: BOUNDS.left + (BOUNDS.right - BOUNDS.left) * 0.25,
  y: centerY,
};

function makeBall(number, x, y) {
  return {
    number,
    x, y,
    vx: 0, vy: 0,
    r: BALL_RADIUS,
    potted: false,
    isCue: number === 0,
    color: number === 0 ? "#f5f5f0" : BALL_COLORS[number],
    striped: number >= 9,
  };
}

// Build the 15-ball triangle rack plus the cue ball.
export function createBalls() {
  const balls = [makeBall(0, CUE_SPAWN.x, CUE_SPAWN.y)];

  const R = BALL_RADIUS;
  const spacingX = R * Math.sqrt(3) + 1.5;
  const spacingY = R * 2 + 1.5;
  const apexX = BOUNDS.left + (BOUNDS.right - BOUNDS.left) * 0.68;

  // Ball numbers, with the 8-ball forced into the rack's center slot (index 4).
  const fill = [1, 2, 3, 4, 5, 6, 7, 9, 10, 11, 12, 13, 14, 15];
  const rackNumbers = [];
  let fi = 0;
  for (let i = 0; i < 15; i++) {
    rackNumbers.push(i === 4 ? 8 : fill[fi++]);
  }

  let idx = 0;
  for (let col = 0; col < 5; col++) {
    const x = apexX + col * spacingX;
    const startY = centerY - (col * spacingY) / 2;
    for (let row = 0; row <= col; row++) {
      balls.push(makeBall(rackNumbers[idx++], x, startY + row * spacingY));
    }
  }
  return balls;
}

export function createState() {
  return { balls: createBalls(), pockets: POCKETS, bounds: BOUNDS };
}

// Place the cue ball back at the head spot, nudging left if it would overlap.
export function respawnCue(state) {
  const cue = state.balls.find((b) => b.isCue);
  cue.potted = false;
  cue.vx = 0; cue.vy = 0;
  cue.x = CUE_SPAWN.x;
  cue.y = CUE_SPAWN.y;

  const others = state.balls.filter((b) => b !== cue && !b.potted);
  let guard = 0;
  while (guard++ < 200) {
    const clash = others.some(
      (o) => Math.hypot(o.x - cue.x, o.y - cue.y) < cue.r + o.r + 1
    );
    if (!clash) break;
    cue.x -= 4;
    if (cue.x < BOUNDS.left + cue.r) cue.x = BOUNDS.left + cue.r;
  }
}

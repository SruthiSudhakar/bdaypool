// Canvas drawing: table, pockets, balls, aim line, and power meter.

import { CANVAS_W, CANVAS_H, RAIL, BOUNDS } from "./table.js";

const AIM_MAX_PULL = 160; // px of drag that maps to full power (mirror of input.js)

export function draw(ctx, game) {
  ctx.clearRect(0, 0, CANVAS_W, CANVAS_H);

  // Wooden rail frame.
  ctx.fillStyle = "#5a3a1e";
  roundRect(ctx, 0, 0, CANVAS_W, CANVAS_H, 14);
  ctx.fill();

  // Felt playfield.
  ctx.fillStyle = "#17743e";
  ctx.fillRect(BOUNDS.left, BOUNDS.top, BOUNDS.right - BOUNDS.left, BOUNDS.bottom - BOUNDS.top);

  // Subtle cushion edge.
  ctx.strokeStyle = "rgba(0,0,0,0.18)";
  ctx.lineWidth = 4;
  ctx.strokeRect(BOUNDS.left, BOUNDS.top, BOUNDS.right - BOUNDS.left, BOUNDS.bottom - BOUNDS.top);

  // Pockets.
  for (const p of game.data.pockets) {
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    ctx.fillStyle = "#0a0a0a";
    ctx.fill();
  }

  // Balls.
  for (const b of game.data.balls) {
    if (!b.potted) drawBall(ctx, b);
  }

  // Aim assist while pulling back.
  if (game.aim && game.aim.active) drawAim(ctx, game);
}

function drawBall(ctx, b) {
  ctx.save();

  // Shadow.
  ctx.beginPath();
  ctx.arc(b.x + 1.5, b.y + 2.5, b.r, 0, Math.PI * 2);
  ctx.fillStyle = "rgba(0,0,0,0.25)";
  ctx.fill();

  if (b.isCue) {
    circle(ctx, b.x, b.y, b.r, "#f5f5f0");
  } else if (b.striped) {
    circle(ctx, b.x, b.y, b.r, "#f5f5f0");
    // Colored stripe band, clipped to the ball.
    ctx.save();
    ctx.beginPath();
    ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
    ctx.clip();
    ctx.fillStyle = b.color;
    ctx.fillRect(b.x - b.r, b.y - b.r * 0.5, b.r * 2, b.r);
    ctx.restore();
  } else {
    circle(ctx, b.x, b.y, b.r, b.color);
  }

  // Number badge (skip the cue ball).
  if (!b.isCue) {
    circle(ctx, b.x, b.y, b.r * 0.55, "#ffffff");
    ctx.fillStyle = "#16202b";
    ctx.font = `bold ${Math.round(b.r * 0.9)}px system-ui, sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(String(b.number), b.x, b.y + 0.5);
  }

  // Glossy highlight.
  ctx.beginPath();
  ctx.arc(b.x - b.r * 0.3, b.y - b.r * 0.35, b.r * 0.28, 0, Math.PI * 2);
  ctx.fillStyle = "rgba(255,255,255,0.35)";
  ctx.fill();

  ctx.restore();
}

function drawAim(ctx, game) {
  const cue = game.getCueBall();
  const { dirX, dirY, power } = game.aim; // dir is the shot direction (unit)

  // Dashed guide in the shot direction.
  ctx.save();
  ctx.setLineDash([8, 8]);
  ctx.strokeStyle = "rgba(255,255,255,0.7)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(cue.x, cue.y);
  ctx.lineTo(cue.x + dirX * 260, cue.y + dirY * 260);
  ctx.stroke();
  ctx.restore();

  // Pull-back stick indicator (opposite the shot direction).
  const pull = power * AIM_MAX_PULL;
  ctx.save();
  ctx.strokeStyle = "rgba(255,240,200,0.9)";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(cue.x - dirX * (cue.r + 4), cue.y - dirY * (cue.r + 4));
  ctx.lineTo(cue.x - dirX * (cue.r + 4 + pull), cue.y - dirY * (cue.r + 4 + pull));
  ctx.stroke();
  ctx.restore();

  // Power meter, bottom-left on the rail.
  const barW = 160, barH = 10, bx = RAIL, by = CANVAS_H - RAIL / 2 - barH / 2;
  ctx.fillStyle = "rgba(0,0,0,0.35)";
  ctx.fillRect(bx, by, barW, barH);
  ctx.fillStyle = power > 0.75 ? "#e05a5a" : power > 0.4 ? "#e0c15a" : "#6ee7a0";
  ctx.fillRect(bx, by, barW * power, barH);
}

function circle(ctx, x, y, r, fill) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

// Bootstrap: load trivia, wire the game state machine, run the fixed-step loop.

import { createState, respawnCue } from "./table.js";
import { step, allStopped } from "./physics.js";
import { draw } from "./render.js";
import { setupInput } from "./input.js";
import { createTrivia } from "./trivia.js";

const FIXED = 1 / 120; // physics timestep (seconds)

const FALLBACK_QUESTIONS = [
  { question: "trivia.json could not be loaded. Are you serving over http://? Answer to continue.",
    options: ["OK", "Understood"], answer: 0 },
];

const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
const hudBalls = document.getElementById("hud-balls");
const hudQuestions = document.getElementById("hud-questions");
const hudTotal = document.getElementById("hud-total");
const doneModal = document.getElementById("done-modal");
const doneText = document.getElementById("done-text");

// Central game object shared with input/render.
const game = {
  state: "AIMING", // AIMING | SIMULATING | PAUSED_TRIVIA | DONE
  aim: null,
  data: createState(),
  pottedThisShot: [],

  get balls() { return this.data.balls; },
  getCueBall() { return this.data.balls.find((b) => b.isCue); },
  canShoot() { return this.state === "AIMING"; },

  shoot(vx, vy) {
    if (!this.canShoot()) return;
    const cue = this.getCueBall();
    cue.vx = vx;
    cue.vy = vy;
    this.state = "SIMULATING";
  },
};

let trivia;

async function loadQuestions() {
  try {
    const res = await fetch("trivia.json", { cache: "no-store" });
    if (!res.ok) throw new Error(res.status);
    const data = await res.json();
    if (!Array.isArray(data) || data.length === 0) throw new Error("empty");
    return data;
  } catch (err) {
    console.error("Could not load trivia.json — using fallback.", err);
    return FALLBACK_QUESTIONS;
  }
}

function updateHud() {
  const remaining = game.data.balls.filter((b) => !b.isCue && !b.potted).length;
  hudBalls.textContent = remaining;
  hudQuestions.textContent = trivia.answeredCount();
  hudTotal.textContent = trivia.total;
}

// Called once the table settles after a shot.
async function settle() {
  const potted = game.pottedThisShot;
  game.pottedThisShot = [];

  const cuePotted = potted.find((b) => b.isCue);
  const objectPotted = potted.filter((b) => !b.isCue);

  if (cuePotted) respawnCue(game.data);

  if (objectPotted.length > 0) {
    game.state = "PAUSED_TRIVIA";
    for (let i = 0; i < objectPotted.length; i++) {
      if (!trivia.hasMore()) break; // out of questions -> stop gating
      await trivia.ask();
      updateHud();
    }
  }

  const remaining = game.data.balls.filter((b) => !b.isCue && !b.potted).length;
  if (remaining === 0) {
    game.state = "DONE";
    doneText.textContent =
      `You potted every ball and answered ${trivia.answeredCount()} question${trivia.answeredCount() === 1 ? "" : "s"}.`;
    doneModal.classList.add("show");
  } else {
    game.state = "AIMING";
  }
  updateHud();
}

function reset() {
  game.data = createState();
  game.state = "AIMING";
  game.aim = null;
  game.pottedThisShot = [];
  doneModal.classList.remove("show");
  updateHud();
}

// Fixed-timestep loop with an accumulator so physics is frame-rate independent.
let acc = 0;
let last = null;
function loop(now) {
  if (last === null) last = now;
  let frame = (now - last) / 1000;
  last = now;
  if (frame > 0.1) frame = 0.1; // clamp after tab switches
  acc += frame;

  while (acc >= FIXED) {
    if (game.state === "SIMULATING") {
      const potted = step(game.data, FIXED);
      if (potted.length) game.pottedThisShot.push(...potted);
    }
    acc -= FIXED;
  }

  if (game.state === "SIMULATING" && allStopped(game.data.balls)) {
    game.state = "SETTLING"; // guard so settle() runs once
    settle();
  }

  draw(ctx, game);
  requestAnimationFrame(loop);
}

async function init() {
  const questions = await loadQuestions();
  trivia = createTrivia(questions);

  setupInput(canvas, game);
  document.getElementById("reset-btn").addEventListener("click", reset);
  document.getElementById("play-again-btn").addEventListener("click", reset);

  updateHud();
  requestAnimationFrame(loop);
}

init();

# Pool & Trivia

A browser pool game you play solo (both sides). Pot any ball and the game
pauses with a multiple-choice trivia question — you can't take your next shot
until you answer it correctly.

Pure static site: HTML + CSS + vanilla JavaScript, no build step, no backend.

## Run it locally

The game loads `trivia.json` with `fetch()`, so it must be served over HTTP
(opening `index.html` directly with `file://` will not load the questions).

From this folder:

```bash
python3 -m http.server 8000
```

Then open <http://localhost:8000> in your browser.

Alternatives if you prefer Node:

```bash
npx serve .
# or
npx http-server -p 8000
```

## How to play

- **Aim & shoot:** press and drag *back* from the cue ball (like a slingshot).
  The dashed line shows the shot direction; drag farther for more power. Release
  to shoot.
- **Trivia gate:** when you pot an object ball, a question pops up. Wrong answers
  are rejected; pick the correct option to resume play. Sink several balls in one
  shot and you'll answer one question per ball.
- **Scratch:** potting the cue ball just respawns it at the head spot (no
  trivia).
- **Reset rack** starts a fresh game.

## Editing the questions

Edit `trivia.json` — an array of questions used **in order** (one per potted
ball). Refresh the browser to pick up changes. Each entry:

```json
{
  "question": "Text shown to the player",
  "options": ["Option A", "Option B", "Option C", "Option D"],
  "answer": 0
}
```

- `options`: 2–4 choices, shown as buttons in the given order.
- `answer`: 0-based index of the correct option (e.g. `0` = first option).

When you run out of questions, further pots stop showing trivia and play
continues. Clearing every object ball shows a completion screen.

## Files

| File            | Purpose                                             |
| --------------- | --------------------------------------------------- |
| `index.html`    | Canvas, HUD, trivia/completion modals               |
| `style.css`     | Table, HUD, and modal styling                       |
| `trivia.json`   | **Your** questions (edit this)                      |
| `js/main.js`    | Bootstrap, game state machine, fixed-step loop      |
| `js/physics.js` | Collisions, cushions, friction, pocket capture      |
| `js/table.js`   | Table geometry, pockets, rack setup                 |
| `js/input.js`   | Mouse/touch aim & power                             |
| `js/render.js`  | All canvas drawing                                  |
| `js/trivia.js`  | Sequential question modal + grading gate            |

## Todo
1. stop server later: pkill -f "http.server 8000"
2. change questions obvi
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

Then open <http://localhost:8000/dev.html> in your browser.
(The root `index.html` is the generated, encrypted build — not the dev page.)

Alternatives if you prefer Node:

```bash
npx serve .
# or
npx http-server -p 8000
```

## The hosted, password-protected site

Live at **<https://sruthisudhakar.github.io/bdaypool/>** — works on any phone,
anywhere, and asks for a password before it will load the game.

Publishing is two commands:

```bash
python3 bundle.py            # site -> phone.html (one self-contained file)
node encrypt.js <password>   # phone.html -> index.html (encrypted)
git add -A && git commit -m "update game" && git push
```

GitHub Pages serves this repo's root, so the encrypted build *is* `index.html`.
`_config.yml` keeps every other file out of the published site — without it,
`trivia.json` would be a live URL and the password would be pointless. Add any
new file that shouldn't be public to that exclude list. The
game is encrypted with AES-256-GCM under a key derived from the password
(PBKDF2-SHA256, 250k iterations), and decrypted in the browser after you type
it. There's no gate to bypass — without the password the page is random bytes.

The password lives nowhere in this repo. Don't add it here: **this repo is
public**, so `trivia.json` and every answer in it are already readable by
anyone who finds it. The password protects the playable page, not the source.

Short passwords can be brute-forced offline by anyone who downloads the page,
so treat this as a doorstop against strangers rather than as real security.

### Playing offline

`phone.html` is the whole game in one file with no password. AirDrop it to a
phone and open it — it works with no internet at all. On iOS, "Add to Home
Screen" gives it an icon and launches it fullscreen.

The layout adapts to small screens; landscape gives you a much bigger table.

> Note: the bundler concatenates the JS modules into one scope, so two files
> can't declare the same top-level name. Keep new globals uniquely named.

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
| `dev.html`      | Canvas, HUD, trivia/completion modals (dev entry)   |
| `style.css`     | Table, HUD, and modal styling                       |
| `trivia.json`   | **Your** questions (edit this)                      |
| `js/main.js`    | Bootstrap, game state machine, fixed-step loop      |
| `js/physics.js` | Collisions, cushions, friction, pocket capture      |
| `js/table.js`   | Table geometry, pockets, rack setup                 |
| `js/input.js`   | Mouse/touch aim & power                             |
| `js/render.js`  | All canvas drawing                                  |
| `js/trivia.js`  | Sequential question modal + grading gate            |
| `bundle.py`     | Builds the single-file `phone.html` from the above  |
| `encrypt.js`    | Wraps `phone.html` in the password gate for Pages   |
| `_config.yml`   | Keeps the plaintext files out of the published site |
| `phone.html`    | Generated — don't edit by hand, re-run the bundler  |
| `index.html`    | Generated — the encrypted page Pages serves         |

## Todo
1. stop server later: pkill -f "http.server 8000"
2. change questions obvi
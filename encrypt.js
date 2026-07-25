#!/usr/bin/env node
/**
 * Wrap phone.html in a password gate and write docs/index.html for GitHub Pages.
 *
 *   node encrypt.js <password>
 *
 * The game is encrypted with AES-256-GCM using a key derived from the password
 * (PBKDF2-SHA256). The published page contains only ciphertext — without the
 * password there is nothing readable in it, and nothing to bypass client-side.
 *
 * The password is NEVER written to disk or committed; it only ever exists as
 * the argument to this command and in your visitors' heads.
 *
 * Caveat: a short password can be brute-forced offline by anyone who downloads
 * the page. This keeps strangers out; it is not real security.
 */

const crypto = require("crypto");
const fs = require("fs");
const path = require("path");

const ITERATIONS = 250000; // must match the browser side below
const SALT_LEN = 16;
const IV_LEN = 12;

const ROOT = __dirname;
const SOURCE = path.join(ROOT, "phone.html");
// GitHub Pages publishes this repo's root, so the encrypted page IS index.html.
// _config.yml keeps every other file out of the built site.
const OUT = path.join(ROOT, "index.html");

const password = process.argv[2] || process.env.GAME_PASSWORD;
if (!password) {
  console.error("usage: node encrypt.js <password>");
  process.exit(1);
}

if (!fs.existsSync(SOURCE)) {
  console.error("phone.html not found — run `python3 bundle.py` first.");
  process.exit(1);
}

const plaintext = fs.readFileSync(SOURCE);
const salt = crypto.randomBytes(SALT_LEN);
const iv = crypto.randomBytes(IV_LEN);
const key = crypto.pbkdf2Sync(password, salt, ITERATIONS, 32, "sha256");

const cipher = crypto.createCipheriv("aes-256-gcm", key, iv);
const ciphertext = Buffer.concat([cipher.update(plaintext), cipher.final()]);
const tag = cipher.getAuthTag();

// Layout: salt | iv | tag | ciphertext
const payload = Buffer.concat([salt, iv, tag, ciphertext]).toString("base64");

const page = `<!DOCTYPE html>
<html lang="en">

<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
<meta name="robots" content="noindex, nofollow" />
<meta name="theme-color" content="#14181d" />
<title>Ashnatic Subool</title>
<style>
* { box-sizing: border-box; }

body {
  margin: 0;
  min-height: 100dvh;
  display: grid;
  place-items: center;
  padding: 24px;
  background: radial-gradient(circle at 50% 30%, #1b5c34 0%, #10331f 45%, #0c1116 100%);
  color: #e8edf2;
  font-family: system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;
}

.gate {
  width: 100%;
  max-width: 360px;
  text-align: center;
}

.balls { display: flex; justify-content: center; gap: 10px; margin-bottom: 22px; }
.ball {
  width: 34px;
  height: 34px;
  border-radius: 50%;
  display: grid;
  place-items: center;
  font-size: 15px;
  font-weight: 700;
  color: #16202b;
  background: #f5f5f0;
  box-shadow: inset -3px -4px 7px rgba(0,0,0,0.35), 0 3px 8px rgba(0,0,0,0.4);
}
.ball span {
  background: #fff;
  width: 20px;
  height: 20px;
  border-radius: 50%;
  display: grid;
  place-items: center;
}
.ball.c1 { background: #e6b800; }
.ball.c2 { background: #1f3fb0; }
.ball.c3 { background: #c81e1e; }

h1 { font-size: 20px; margin: 0 0 6px; letter-spacing: 0.4px; }
p.sub { margin: 0 0 22px; font-size: 14px; color: #9fb0a6; }

form { display: flex; flex-direction: column; gap: 12px; }

input {
  width: 100%;
  padding: 14px 16px;
  font-size: 16px; /* 16px keeps iOS from zooming on focus */
  border-radius: 10px;
  border: 1px solid #3a4a40;
  background: #101a14;
  color: #e8edf2;
  text-align: center;
  letter-spacing: 2px;
}
input:focus { outline: 2px solid #2f8f57; outline-offset: 1px; border-color: transparent; }

button {
  padding: 14px 18px;
  font-size: 15px;
  font-weight: 600;
  border: none;
  border-radius: 10px;
  background: #1e824c;
  color: #fff;
  cursor: pointer;
}
button:hover:not(:disabled) { background: #24a260; }
button:disabled { opacity: 0.6; cursor: default; }
button:focus-visible { outline: 2px solid #6ee7a0; outline-offset: 2px; }

.msg { min-height: 20px; font-size: 14px; font-weight: 600; color: #f6a3a3; }
</style>
</head>

<body>
<div class="gate">
  <div class="balls" aria-hidden="true">
    <div class="ball c1"><span>7</span></div>
    <div class="ball c2"><span>2</span></div>
    <div class="ball c3"><span>6</span></div>
  </div>

  <h1>Ashnatic Subool</h1>
  <p class="sub">Enter the password to rack up.</p>

  <form id="gate-form">
    <input id="pw" type="password" autocomplete="current-password"
           placeholder="password" aria-label="Password" autofocus />
    <button id="go" type="submit">Break</button>
    <div class="msg" id="msg" role="status" aria-live="polite"></div>
  </form>
</div>

<script>
const PAYLOAD = "${payload}";
const ITERATIONS = ${ITERATIONS};

const form = document.getElementById("gate-form");
const pwInput = document.getElementById("pw");
const button = document.getElementById("go");
const msg = document.getElementById("msg");

function bytes(b64) {
  const bin = atob(b64);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

async function unlock(password) {
  const raw = bytes(PAYLOAD);
  const salt = raw.slice(0, ${SALT_LEN});
  const iv = raw.slice(${SALT_LEN}, ${SALT_LEN + IV_LEN});
  const tag = raw.slice(${SALT_LEN + IV_LEN}, ${SALT_LEN + IV_LEN + 16});
  const ct = raw.slice(${SALT_LEN + IV_LEN + 16});

  // WebCrypto wants the auth tag appended to the ciphertext.
  const data = new Uint8Array(ct.length + tag.length);
  data.set(ct);
  data.set(tag, ct.length);

  const material = await crypto.subtle.importKey(
    "raw", new TextEncoder().encode(password), "PBKDF2", false, ["deriveKey"]
  );
  const key = await crypto.subtle.deriveKey(
    { name: "PBKDF2", salt, iterations: ITERATIONS, hash: "SHA-256" },
    material,
    { name: "AES-GCM", length: 256 },
    false,
    ["decrypt"]
  );
  // Throws if the password is wrong — GCM authenticates before it decrypts.
  const plain = await crypto.subtle.decrypt({ name: "AES-GCM", iv }, key, data);
  return new TextDecoder().decode(plain);
}

async function attempt(password, remember) {
  button.disabled = true;
  msg.style.color = "#9fb0a6";
  msg.textContent = "Unlocking…";
  try {
    const html = await unlock(password);
    if (remember) sessionStorage.setItem("pw", password);
    document.open();
    document.write(html);
    document.close();
  } catch (err) {
    sessionStorage.removeItem("pw");
    msg.style.color = "#f6a3a3";
    msg.textContent = "Wrong password — try again.";
    button.disabled = false;
    pwInput.value = "";
    pwInput.focus();
  }
}

form.addEventListener("submit", (e) => {
  e.preventDefault();
  const value = pwInput.value.trim();
  if (value) attempt(value, true);
});

if (!window.crypto || !crypto.subtle) {
  // crypto.subtle only exists in a secure context (https:// or localhost).
  msg.style.color = "#f6a3a3";
  msg.textContent = "This page needs to be opened over https to unlock.";
  button.disabled = true;
} else {
  // Skip the prompt on reload within the same tab session.
  const saved = sessionStorage.getItem("pw");
  if (saved) attempt(saved, false);
}
</script>
</body>

</html>
`;

fs.writeFileSync(OUT, page, "utf8");

const kb = (n) => `${(n / 1024).toFixed(1)} KB`;
console.log(`encrypted ${kb(plaintext.length)} of game -> index.html (${kb(page.length)})`);

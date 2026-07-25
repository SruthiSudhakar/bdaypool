===============================================================================
ASHNATIC SUBOOL - how to change things and republish
===============================================================================

The game is live at:   https://sruthisudhakar.github.io/bdaypool/
It asks for a password before it loads.

THE PASSWORD IS NOT WRITTEN DOWN IN THIS REPO ON PURPOSE. This repo is public,
so anything written here is readable by anyone. If you forget it, nothing is
lost - just pick a new one and republish (see "CHANGING THE PASSWORD" below).
Nothing anywhere stores the old password, so there is nothing to recover.


-------------------------------------------------------------------------------
1. CHANGING THE QUESTIONS (the thing you'll do most)
-------------------------------------------------------------------------------

Edit trivia.json. Each entry looks like:

    {
      "question": "Text shown to the player",
      "options": ["Option A", "Option B", "Option C", "Option D"],
      "answer": 0
    }

  - "answer" is 0-based:  0 = first option, 1 = second, and so on.
  - 2 to 5 options each. They're shown as buttons in the order you list them.
  - Questions are shuffled, one per potted ball. Run out of questions and the
    rest of the game plays without trivia. Pot every ball and any leftover
    questions get asked as a post-game quiz.

Then publish (three commands, from this folder in Terminal):

    python3 bundle.py
    node encrypt.js YOURPASSWORD
    git add -A && git commit -m "new questions" && git push

Wait 1-3 minutes for GitHub to rebuild, then reload the site. If you still see
the old version, it's the cache - pull down to refresh, or open it in a private
tab.

Use the SAME password each time unless you mean to change it. Whatever you pass
to encrypt.js becomes the new password immediately.


-------------------------------------------------------------------------------
2. CHANGING THE PASSWORD
-------------------------------------------------------------------------------

Same three commands, new password:

    python3 bundle.py
    node encrypt.js SOMENEWPASSWORD
    git add -A && git commit -m "new password" && git push

That's it. There's no account or setting anywhere - the password IS the
encryption key, so re-encrypting with a different one changes it.

Longer is much better. A 5-character password can be cracked offline in
seconds by anyone who downloads the page; something like "three-random-words"
cannot. This keeps strangers out - it is not real security.


-------------------------------------------------------------------------------
3. WORKING ON THE GAME LOCALLY
-------------------------------------------------------------------------------

    python3 -m http.server 8000

Then open   http://localhost:8000/dev.html   in your browser.

NOTE: open dev.html, NOT the root URL. The root index.html is the generated
encrypted build, not the editable page.

Stop the server later with:   pkill -f "http.server 8000"

Editing style.css or anything in js/ shows up on refresh. To get those changes
onto the live site, run the three publish commands from section 1.


-------------------------------------------------------------------------------
4. PLAYING WITH NO INTERNET
-------------------------------------------------------------------------------

phone.html is the entire game in one file, with no password. Run
"python3 bundle.py" to refresh it, then AirDrop it to a phone and open it. It
works on a plane.

On iPhone, if tapping it in the Files app shows a frozen or blank table, use
the share button and open it in Safari or Chrome - the Files preview blocks
JavaScript. Once it's open in Safari, "Add to Home Screen" gives it an icon and
launches it fullscreen like an app.


-------------------------------------------------------------------------------
5. HOW THE PASSWORD PROTECTION ACTUALLY WORKS
-------------------------------------------------------------------------------

bundle.py    squashes dev.html + style.css + js/ + trivia.json into one
             self-contained file, phone.html.

encrypt.js   encrypts phone.html with AES-256-GCM, using a key derived from
             your password, and writes the result as index.html.

index.html   is what GitHub Pages serves. It contains ONLY ciphertext plus a
             small password form. Your browser derives the key from what you
             type and decrypts the game in memory.

There is no "if password == ..." check to skim past. With the wrong password
the page is unreadable random bytes.

_config.yml  keeps every other file OUT of the published website. This matters
             more than it looks: GitHub Pages publishes this repo's root, so
             without that exclude list, trivia.json would be a live URL and
             anyone could read every answer without the password.

  >> IF YOU ADD A NEW FILE THAT SHOULDN'T BE PUBLIC, ADD IT TO _config.yml <<


-------------------------------------------------------------------------------
6. THINGS THAT WILL BREAK IT
-------------------------------------------------------------------------------

DON'T make this repo private.
    Free GitHub Pages only publishes from public repos. Making it private takes
    the whole site offline until you make it public again.

DON'T change the Pages source folder.
    Settings > Pages must stay on: branch "main", folder "/ (root)".
    Pointing it at /docs will 404 - that folder doesn't exist anymore.

DON'T write the password into any file here.
    The repo is public. Pass it to encrypt.js on the command line only.

DON'T edit index.html or phone.html by hand.
    Both are generated. Your changes get overwritten on the next build. Edit
    dev.html, style.css, js/, or trivia.json instead.

REMEMBER the repo itself is public.
    _config.yml hides the plaintext from the *website*, but anyone browsing to
    github.com/SruthiSudhakar/bdaypool can still read trivia.json and every
    answer. The password protects the playable page, not the source. If that
    ever matters, the fix is two repos: a private one for the source, a public
    one holding only the encrypted index.html.


-------------------------------------------------------------------------------
7. IF SOMETHING GOES WRONG
-------------------------------------------------------------------------------

"The page doesn't ask for a password anymore"
    Root index.html got overwritten with something unencrypted. Re-run:
        python3 bundle.py && node encrypt.js YOURPASSWORD
        git add -A && git commit -m "fix" && git push
    Check it worked before trusting it - open the live URL in a private tab.

"It says the password is wrong but it isn't"
    You republished with a different password than you think. Just re-run
    encrypt.js with the one you want.

"Nothing happens when I click Break / it says it needs https"
    The unlock needs a secure page. It works on the github.io URL and on
    localhost, but not by double-clicking index.html from Finder.

"My changes aren't showing up on the site"
    Give it 1-3 minutes, then hard-refresh. If it still hasn't changed, check
    that git push actually succeeded, and look at the Actions tab on GitHub for
    a failed Pages build.

To verify the site is properly locked down at any time:

    curl -s -o /dev/null -w "%{http_code}\n" https://sruthisudhakar.github.io/bdaypool/trivia.json

    404 = good, hidden.    200 = BAD, your answers are public.


-------------------------------------------------------------------------------
8. WHAT EACH FILE IS
-------------------------------------------------------------------------------

  EDIT THESE:
    trivia.json     your questions and answers
    dev.html        page structure - headings, HUD, modals
    style.css       all the styling
    js/main.js      startup, game state machine, table sizing
    js/physics.js   collisions, cushions, friction, pockets
    js/table.js     table size, pocket positions, the rack
    js/input.js     aiming and shot power
    js/render.js    all the canvas drawing
    js/trivia.js    the question modal

  BUILD SCRIPTS:
    bundle.py       everything -> phone.html
    encrypt.js      phone.html -> index.html (encrypted)
    _config.yml     what stays off the public website

  GENERATED - DON'T EDIT:
    phone.html      single-file offline build
    index.html      the encrypted page GitHub Pages serves

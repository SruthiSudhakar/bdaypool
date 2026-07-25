#!/usr/bin/env python3
"""Bundle the site into one self-contained HTML file for phones.

Inlines style.css, trivia.json, and every js/ module into `phone.html` — one
file with no web server, no network, and no dependencies. AirDrop it to a
phone and open it, or just double-click it on any computer.

    python3 bundle.py
"""

import json
import pathlib
import re

ROOT = pathlib.Path(__file__).parent
OUT = ROOT / "phone.html"

# Dependency order — modules are concatenated into one scope, so anything a
# file references must be defined above it.
MODULES = ["table.js", "physics.js", "render.js", "input.js", "trivia.js", "main.js"]

TITLE = "Ashnatic Subool"


def read(*parts):
    return ROOT.joinpath(*parts).read_text(encoding="utf-8")


def body_markup():
    """Everything inside <body>, minus the module <script> tag."""
    html = read("index.html")
    inner = re.search(r"<body[^>]*>(.*)</body>", html, re.S).group(1)
    return re.sub(r'<script\b[^>]*\bsrc="[^"]*"[^>]*>\s*</script>', "", inner).strip()


def flatten_modules():
    """Strip ES module syntax so the files can share one function scope."""
    out = []
    for name in MODULES:
        src = read("js", name)
        src = re.sub(r"^import\s+[^;]*;[ \t]*$", "", src, flags=re.M)  # drop imports
        src = re.sub(r"^export\s+", "", src, flags=re.M)  # unexport declarations
        out.append(f"// ---- js/{name} " + "-" * (58 - len(name)) + "\n" + src.strip())
    return "\n\n".join(out)


def main():
    questions = json.loads(read("trivia.json"))
    if not isinstance(questions, list) or not questions:
        raise SystemExit("trivia.json must be a non-empty array")

    page = f"""<!DOCTYPE html>
<html lang="en">

<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
<!-- "Add to Home Screen" launches it fullscreen, like an app. -->
<meta name="mobile-web-app-capable" content="yes" />
<meta name="apple-mobile-web-app-capable" content="yes" />
<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
<meta name="apple-mobile-web-app-title" content="{TITLE}" />
<meta name="theme-color" content="#14181d" />
<title>{TITLE}</title>
<style>
{read("style.css").strip()}
</style>
</head>

<body>
{body_markup()}

<script>
// Questions from trivia.json, inlined so the page needs no fetch() — this is
// what lets the file run straight off the filesystem with no server.
window.TRIVIA_DATA = {json.dumps(questions, ensure_ascii=False, indent=2)};
</script>

<script>
(function () {{
{flatten_modules()}
}})();
</script>
</body>

</html>
"""

    OUT.write_text(page, encoding="utf-8")
    print(f"wrote {OUT.name}  ({len(page) / 1024:.1f} KB, {len(questions)} questions)")


if __name__ == "__main__":
    main()

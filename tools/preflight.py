"""Is the Forever Bear site ready to go live? Standard library only.

    python3 tools/preflight.py            the site itself: links, files, privacy, honest wording. Exit 1 on a fault
    python3 tools/preflight.py --preview  the same, and that a preview is honest: closed, marked draft, hidden from search
    python3 tools/preflight.py --launch   the same, and everything that must be settled before launch (config.js)
"""
from __future__ import annotations

import re
import sys
from html.parser import HTMLParser
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent


class Page(HTMLParser):
    def __init__(self, text):
        super().__init__()
        self.links, self.ids, self.no_alt = [], set(), 0
        self.feed(text)

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        self.ids.add(a.get("id"))
        self.links += [a[k] for k in ("href", "src") if a.get(k)]
        self.no_alt += tag == "img" and "alt" not in a


def faults() -> list[str]:
    out, pages = [], {p.name: p.read_text(encoding="utf-8") for p in ROOT.glob("*.html")}
    turn = (ROOT / "turn.js").read_text(encoding="utf-8")
    named = lambda const: re.findall(r'[{,] ?"?([a-z-]+)"?: "', re.search(rf"const {const} = (\{{.*?\}});", turn)[1])
    bears, cloths = named("STYLES"), named("PATTERNS")
    styles = [f"#{b}" for b in bears]
    gone = [f for b in bears for c in cloths for s in ("", "-mini") for i in range(1, 13) if not (ROOT / (f := f"img/turn/{b}-{c}{s}-{i}.webp")).is_file()]
    if gone or len(bears) * len(cloths) < 2:
        out.append(f"{len(gone)} drawings of the turning bears are missing, such as {gone[:1]}")
    for name, text in pages.items():
        page = Page(text)
        for link in page.links:
            path, _, anchor = link.partition("#")
            if re.match(r"(https?:|//)", link):
                out.append(f"{name} loads or links something from another site: {link}")
            elif path and path != "./" and not (ROOT / path).is_file():
                out.append(f"{name} points at {path}, which is missing")
            elif anchor and path in pages and path != "bear.html" and f'id="{anchor}"' not in pages[path]:
                out.append(f"{name} points at {path}#{anchor}, which is missing")
            elif anchor and not path and anchor not in page.ids and f"#{anchor}" not in styles:
                out.append(f"{name} points at #{anchor}, which is missing")
        if page.no_alt:
            out.append(f"{name} has a picture without a description")
    maker = (ROOT / "maker.js").read_text(encoding="utf-8")
    things = dict(re.findall(r'"?([a-z-]+)"?: \["[A-Z][^"]*", \d+, "[a-z ]+"(?:, "([a-z-]*)")?(?:, (?:SEWN|TEST))?\]', maker))
    cloth = {c for look in re.findall(r'"([a-z0-9]+(?: [a-z0-9]+){13})"', maker) for c in look.split()} | set(re.findall(r'(\w+): "', maker[maker.index("const CLOTH"):maker.index("const BEARS")]))
    need = [f"models/{b}.bear" for b in bears] + [f"models/{b}-{t}.bear" for t, only in things.items() for b in bears if only in ("", b)] + [f"img/fabric/{c}.webp" for c in cloth] + ["img/first-bear.webp", "img/share.jpg"]
    sets = re.findall(r'^  (\w+): {name: "[^"]+", bear: "([a-z-]+)".*?(, shirt: true)?(, gun: true)?},$', (ROOT / "sets.js").read_text(encoding="utf-8"), re.M)
    need += [f for s, b, shirt, gun in sets for w in ("man", "woman") for f in (f"img/sets/{s}-{w}.webp", f"models/{b}-{s}-set-{w}.bear", *([f"models/{b}-{s}-shirt-{w}.bear"] if shirt else []), *([f"models/{b}-soft-gun.bear"] if gun else []))]
    gone = [f for f in need if not (ROOT / f).is_file()]
    if gone or len(sets) != 8 or len(things) < 18 or len(cloth) < 28:
        out.append(f"{len(gone)} files of the bear maker are missing, such as {gone[:3]}")
    everything = "\n".join([*pages.values(), *((ROOT / f).read_text(encoding="utf-8") for f in ("site.js", "maker.js", "sets.js", "doll.js", "bear.js", "turn.js", "stitch.js", "site.css", "config.js", "mee/twill.js"))])
    if re.search(r"google-?analytics|gtag\(|fbq\(|document\.cookie|localStorage", everything, re.I):
        out.append("there is a tracker, cookie or stored value; privacy.html says there is none")
    home = pages["index.html"]
    if 'value="lap-blanket"' in home or "Upcoming" not in home:
        out.append("blankets must be shown as upcoming and not be for sale")
    if re.search(r"\b(first|only) (company|maker|shop|bear maker)\b|testimonial|\d+ reviews", home, re.I):
        out.append("the page claims something that cannot be shown to be true")
    if "keepsake for an adult" not in home:
        out.append("the page must say it is a keepsake for an adult")
    return out


def val(key: str) -> str:
    cfg = dict(re.findall(r"^\s*(\w+):\s*(\"[^\"]*\"|\w+)", (ROOT / "config.js").read_text(encoding="utf-8"), re.M))
    return cfg.get(key, "").strip('"')


def preview_blockers() -> list[str]:
    """A preview may go up before the launch points are settled, as long as it takes nothing and says what it is."""
    pages = {p.name: p.read_text(encoding="utf-8") for p in ROOT.glob("*.html")}
    rows = [(val("siteUrl").startswith("https://"), "No web address chosen (config.js, siteUrl)"),
            (val("requestsOpen") == "false" and not val("intakeEndpoint"), "A preview takes no requests (config.js, requestsOpen and intakeEndpoint)"),
            (val("legalReviewed") == "true" or all('class="draft"' in pages[p] for p in ("terms.html", "privacy.html")), "The legal pages must say Draft until a lawyer has read them"),
            ("not taking orders yet" in pages["index.html"], "The first screen must say that no orders are taken yet"),
            ("design drawings" in pages["index.html"], "The page must say that the pictures are drawings"),
            (all("noindex" in t for t in pages.values()), "Every page of a preview needs noindex")]
    return [words for ok, words in rows if not ok]


def blockers() -> list[str]:
    pages = "".join(p.read_text(encoding="utf-8") for p in ROOT.glob("*.html"))
    rows = [(val("contactEmail"), "No contact email (config.js, contactEmail)"), (val("intakeEndpoint").startswith("https://"), "Nowhere to receive requests (config.js, intakeEndpoint)"),
            (val("siteUrl").startswith("https://"), "No web address chosen (config.js, siteUrl)"), (val("requestsOpen") == "true", "Requests are closed (config.js, requestsOpen)"),
            (val("legalReviewed") == "true", "A lawyer has not read the terms and privacy pages (config.js, legalReviewed)"),
            (int(val("testBearsSewn") or 0) >= 3, "Fewer than 3 timed test bears are sewn (config.js, testBearsSewn)"), (val("safetyChecked") == "true", "Seams, eyes and labels are not checked (config.js, safetyChecked)"),
            ("[To be" not in pages, "terms.html still has open points in [brackets]"), ('class="draft"' not in pages, "The legal pages are still marked Draft"),
            ("design drawings" not in pages, "The pictures are drawings, not photographs of sewn bears"),
            ("noindex" not in pages and "Disallow: /\n" not in (ROOT / "robots.txt").read_text(), "Search engines are still told to stay away (noindex, robots.txt)")]
    return [words for ok, words in rows if not ok]


if __name__ == "__main__":
    bad = faults()
    print("\n".join(f"FAULT  {x}" for x in bad) or "OK     The site holds together")
    if "--preview" in sys.argv:
        wait = preview_blockers()
        print("\n".join(f"OPEN   {x}" for x in wait) or "OK     Ready to go up as a preview")
        bad += wait
    if "--launch" in sys.argv:
        wait = blockers()
        print("\n".join(f"OPEN   {x}" for x in wait) or "OK     Nothing is left to settle before launch")
        bad += wait
    raise SystemExit(1 if bad else 0)

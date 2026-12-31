# Forever Bear website

One static site, no build step. Open `index.html`, or run `python3 -m http.server` here.

- `config.js`: everything to settle before launch (address, email, where requests go, sign-offs)
- `bear.html`, `bear.js`: one bear up close (`bear.html#round-hugger`, `bear.html#round-hugger-mini`): size, patterns, extras, embroidery, warming pack, scent pack
- `turn.js`: the bear that turns and the Next pattern button. Drawings are `img/turn/<bear>-<pattern>[-mini]-<1 to 12>.webp`, one every 30 degrees; a new pattern needs all twelve for every bear and size
- `stitch.js`: draws words and small pictures as embroidery, in the browser. Nothing typed leaves the page
- `site.js`: the bear visitors dress in cloth, Twill, and the founding-family request
- `tools/preflight.py`: checks the site. `--preview` says if it can go up as a preview, `--launch` lists what still stands between it and taking requests
- `.github/workflows/pages.yml`: publishes to GitHub Pages, by hand only, as a preview or as the launch, and refuses while anything that stage needs is open
- `mee/twill.js`: a published copy; do not edit it here

Until requests open, the form sends nothing. It saves `forever-bear-request.json`, which the workshop program imports.

## Putting up a preview

A preview is public: closed to requests, marked draft, hidden from search engines. Address: https://logankenney.github.io/Forever-Bear/

1. Settle the account's GitHub billing, or make the repository public; publishing runs on GitHub Actions
2. GitHub Pages for a private repository needs a paid GitHub plan; otherwise the repository has to be public. That is the owner's choice. A public repository also shows its commit history, with the name and email on each commit
3. Settings, Pages, Source: GitHub Actions
4. Actions, Publish the site, Run workflow, stage `preview`, type PUBLISH

To take it down: Settings, Pages, Unpublish site

## Launching

1. Sew and time three test bears, photograph them, and swap the drawings in `img/`
2. Have a lawyer read `terms.html` and `privacy.html`; settle the points in brackets and take off the Draft lines
3. Fill in `config.js`
4. Take out `noindex` in the pages and open `robots.txt`
5. Run `python3 tools/preflight.py --launch` until it says nothing is left
6. Choose where the launched site lives. GitHub's rules say Pages is not for running an online business or online shop, so settle this before requests open, and change `siteUrl` if the address changes
7. If it stays on Pages: Actions, Publish the site, stage `launch`, type PUBLISH

Fonts: Averia Serif Libre, Atkinson Hyperlegible, Dancing Script and Caveat, all under the SIL Open Font License (`fonts/`).

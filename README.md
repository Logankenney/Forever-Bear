# Forever Bear website

One static site, no build step. Open `index.html`, or run `python3 -m http.server` here.

- `config.js`: everything to settle before launch (address, email, where requests go, sign-offs)
- `site.js`: the bear visitors dress in cloth, Twill, and the founding-family request
- `tools/preflight.py`: checks the site. `--launch` lists what still stands between it and going live
- `.github/workflows/pages.yml`: publishes to GitHub Pages, by hand only, and refuses while anything is open
- `mee/twill.js`: a published copy; do not edit it here

Until requests open, the form sends nothing. It saves `forever-bear-request.json`, which the workshop program imports.

## Going live

1. Sew and time three test bears, photograph them, and swap the drawings in `img/`
2. Have a lawyer read `terms.html` and `privacy.html`; settle the points in brackets and take off the Draft lines
3. Fill in `config.js`
4. Take out `noindex` in the pages and open `robots.txt`
5. Run `python3 tools/preflight.py --launch` until it says nothing is left
6. GitHub Pages for a private repository needs a paid GitHub plan; otherwise the repository has to be public. That is the owner's choice
7. Settings, Pages, Source: GitHub Actions. Then Actions, Publish the site, and type PUBLISH

Fonts: Averia Serif Libre and Atkinson Hyperlegible, both under the SIL Open Font License (`fonts/`).

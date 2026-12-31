"use strict";
// A bear you can turn: twelve drawings, one every 30 degrees. Used by the home page and the details page.
window.Bears = (() => {
  const PATTERNS = {mixed: "A bit of everything", flannel: "Flannel shirts", work: "Work clothes", "dress-shirts": "Dress shirts", florals: "Floral dresses", pajamas: "Pajamas"};
  const STYLES = {"sitting-bear": "Sitting Bear", "round-hugger": "Round Hugger", "long-legged-bear": "Long-Legged Bear"};
  const SIDES = ["from the front", "from its front left", "from its left side", "from its left side", "from its back left", "from behind", "from behind", "from its back right", "from its right side", "from its right side", "from its front right", "from the front"], N = 12;
  const src = (style, size, pattern, i) => `img/turn/${style}-${pattern}${size === "mini" ? "-mini" : ""}-${i + 1}.webp`;
  const kept = new Map();   // drawings already fetched
  const fetch1 = u => { if (!kept.has(u)) { const im = new Image(); im.src = u; kept.set(u, im.decode().then(() => u)); kept.get(u).catch(() => kept.delete(u)); } return kept.get(u); };
  class Turner {
    constructor(el, at) {
      this.el = el; this.img = el.querySelector("img"); this.at = Object.assign({style: "sitting-bear", size: "regular", pattern: "mixed", i: 0}, at); this.want = 0;
      const bar = document.createElement("div"); bar.className = "turn-bar";
      bar.append(this.key("Turn left", 1, "M15 5L8 12L15 19"), Object.assign(document.createElement("span"), {textContent: "Drag to turn"}), this.key("Turn right", -1, "M9 5L16 12L9 19")); el.append(bar);
      let x0 = null, i0 = 0; const pic = this.img; pic.draggable = false; pic.classList.add("turns");
      const warm = () => this.warm();
      pic.addEventListener("pointerenter", warm); bar.addEventListener("focusin", warm);
      pic.addEventListener("pointerdown", e => { if (e.button) return; warm(); x0 = e.clientX; i0 = this.at.i; pic.setPointerCapture(e.pointerId); });
      pic.addEventListener("pointermove", e => { if (x0 === null) return; const step = Math.max(16, pic.clientWidth / 14); this.show({i: i0 - Math.round((e.clientX - x0) / step)}); });
      for (const end of ["pointerup", "pointercancel"]) pic.addEventListener(end, () => { x0 = null; });
    }
    key(name, d, path) {
      const b = document.createElement("button"); b.type = "button"; b.setAttribute("aria-label", name); b.title = name;
      b.innerHTML = `<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path d="${path}" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
      b.addEventListener("click", () => this.show({i: this.at.i + d}));
      b.addEventListener("keydown", e => { const k = {ArrowLeft: 1, ArrowRight: -1}[e.key]; if (k) { e.preventDefault(); this.show({i: this.at.i + k}); } });
      return b;
    }
    warm() { const {style, size, pattern} = this.at; for (let i = 0; i < N; i++) fetch1(src(style, size, pattern, i)).catch(() => {}); }
    // the old drawing stays until the new one is ready, so the bear never blinks
    show(change) {
      Object.assign(this.at, change); this.at.i = ((this.at.i % N) + N) % N;
      const {style, size, pattern, i} = this.at, mine = ++this.want;
      return fetch1(src(style, size, pattern, i)).then(u => { if (mine !== this.want) return; this.img.src = u;
        this.img.alt = `Drawing of the ${STYLES[style]}${size === "mini" ? " with its mini" : ""}, ${PATTERNS[pattern].toLowerCase()}, seen ${SIDES[i]}`; }).catch(() => {});
    }
  }
  const next = p => { const k = Object.keys(PATTERNS); return k[(k.indexOf(p) + 1) % k.length]; };
  return {PATTERNS, STYLES, Turner, next, src, fetch: fetch1};
})();

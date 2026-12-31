"use strict";
(() => {
  const $ = s => document.querySelector(s), cfg = window.FOREVER_BEAR || {}, NS = "http://www.w3.org/2000/svg";
  const s = (t, a = {}, ...k) => { const e = document.createElementNS(NS, t); for (const [x, v] of Object.entries(a)) e.setAttribute(x, v); e.append(...k); return e; };

  // ---- the bear you can dress in cloth ----------------------------------------------------------------------------
  // each cloth: its name, its ground colour and its lines [d, colour, width], on a 24 unit tile
  const CLOTH = {
    denim: ["Blue jeans", "#46628e", [["M-2 26L26-2M-2 2L2-2M22 26L26 22M-2 14L14-2M10 26L26 10", "#5d7baa", 1.6]]],
    flannel: ["Red flannel", "#9d3f3a", [["M0 6H24M6 0V24", "#2b2036", 7], ["M0 18H24M18 0V24", "#d98c78", 1.4]]],
    stripe: ["Striped dress shirt", "#f3f6fb", [["M4 0V24M12 0V24M20 0V24", "#5f86bd", 1.8]]],
    plaid: ["Navy plaid", "#2f4468", [["M0 7H24M7 0V24", "#7f9cc7", 4], ["M0 18H24M18 0V24", "#c65b52", 1.6]]],
    gingham: ["Pink gingham", "#fbeff0", [["M0 6H24M6 0V24", "#d98a97", 11]]],
    corduroy: ["Brown corduroy", "#a86a38", [["M3 0V24M9 0V24M15 0V24M21 0V24", "#865028", 2.2]]],
    floral: ["Green floral", "#3f6d55", [["M6 6h.1M18 17h.1", "#f3dfa6", 6.5], ["M17 5h.1M6 18h.1", "#e59a8e", 4.5]]],
    pajama: ["Lavender pajamas", "#f1ecf7", [["M0 5H24M0 17H24", "#a99ac9", 5]]],
    tee: ["Gray T-shirt", "#a3acb8", [["M0 0h.1M12 12h.1", "#8f99a7", 2.2]]]
  };
  const PARTS = [   // id, name, starting cloth, shape
    ["ears", "ears", "flannel", "M96 62a37 37 0 1 1 52 -34L112 82ZM304 62a37 37 0 1 0 -52 -34L288 82Z"],
    ["legs", "legs", "plaid", "M128 330C70 322 36 350 38 388C40 426 78 440 112 432C146 424 164 390 160 352ZM272 330C330 322 364 350 362 388C360 426 322 440 288 432C254 424 236 390 240 352Z"],
    ["left", "left side of the body", "denim", "M200 196C142 196 116 250 116 314C116 376 148 412 200 412Z"],
    ["right", "right side of the body", "flannel", "M200 196C258 196 284 250 284 314C284 376 252 412 200 412Z"],
    ["arms", "arms", "corduroy", "M140 214C104 210 66 252 60 296C56 326 78 340 98 324C124 304 148 264 150 236ZM260 214C296 210 334 252 340 296C344 326 322 340 302 324C276 304 252 264 250 236Z"],
    ["cheekl", "left cheek", "stripe", "M172 30C112 40 74 78 76 126C78 180 128 210 200 210L200 120Z"],
    ["cheekr", "right cheek", "stripe", "M228 30C288 40 326 78 324 126C322 180 272 210 200 210L200 120Z"],
    ["brow", "forehead", "denim", "M164 32Q200 20 236 32L200 128Z"],
    ["paws", "foot pads", "tee", "M70 386a26 24 0 1 0 52 0a26 24 0 1 0 -52 0ZM278 386a26 24 0 1 0 52 0a26 24 0 1 0 -52 0Z"]
  ];
  const bear = $("#bear"), box = $("#swatches"), tell = $("#maker-say"), on = {};
  let cloth = "floral", touched = false;
  const tile = (id, p) => { const [, ground, lines] = CLOTH[id]; return s("pattern", {id: p + id, width: 24, height: 24, patternUnits: "userSpaceOnUse"}, s("rect", {width: 24, height: 24, fill: ground}),
    ...lines.map(([d, stroke, w]) => s("path", {d, stroke, "stroke-width": w, "stroke-linecap": "round", "stroke-opacity": w > 6 && id !== "floral" ? .72 : 1}))); };
  bear.append(s("defs", {}, ...Object.keys(CLOTH).map(id => tile(id, "c-"))));
  const label = ([id, name]) => `${name[0].toUpperCase() + name.slice(1)}: ${CLOTH[on[id]][0].toLowerCase()}`;
  const wear = (part, id) => { on[part[0]] = id; part.el.setAttribute("fill", `url(#c-${id})`); part.el.setAttribute("aria-label", label(part)); };
  for (const p of PARTS) {
    p.el = s("path", {d: p[3], class: "part", tabindex: 0, role: "button"});
    const go = () => { wear(p, cloth); touched = true; tell.textContent = `${label(p)}`; idea(); };
    p.el.addEventListener("click", go);
    p.el.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); go(); } });
    bear.append(p.el); wear(p, p[2]);
  }
  const face = "#1d2a44";
  bear.append(s("path", {class: "st", d: "M200 204V404M172 40L198 116M228 40L202 116"}),
    s("g", {class: "fix"}, s("ellipse", {cx: 200, cy: 156, rx: 43, ry: 35, fill: "#f7f1e2", stroke: face, "stroke-width": 4}), s("path", {d: "M184 138Q200 130 216 138Q212 153 200 157Q188 153 184 138Z", fill: face}),
      s("path", {d: "M200 157V168M184 168Q192 179 200 168Q208 179 216 168", fill: "none", stroke: face, "stroke-width": 4, "stroke-linecap": "round"}),
      s("circle", {cx: 143, cy: 116, r: 10, fill: face}), s("circle", {cx: 257, cy: 116, r: 10, fill: face}), s("circle", {cx: 140, cy: 112, r: 3, fill: "#fff"}), s("circle", {cx: 254, cy: 112, r: 3, fill: "#fff"})));
  for (const [id, [name]] of Object.entries(CLOTH)) {
    const b = document.createElement("button"); b.type = "button"; b.className = "sw"; b.title = name; b.setAttribute("role", "radio"); b.setAttribute("aria-label", name);
    b.append(s("svg", {viewBox: "0 0 48 48", "aria-hidden": "true"}, s("defs", {}, tile(id, "s-")), s("rect", {width: 48, height: 48, fill: `url(#s-${id})`})));
    b.addEventListener("click", () => choose(id)); b.dataset.id = id; box.append(b);
  }
  const all = [...box.children];
  function choose(id) { cloth = id; all.forEach(b => { const me = b.dataset.id === id; b.setAttribute("aria-checked", me); b.tabIndex = me ? 0 : -1; }); tell.textContent = CLOTH[id][0]; }
  box.addEventListener("keydown", e => { const d = {ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1}[e.key]; if (!d) return; e.preventDefault();
    const next = all[(all.findIndex(b => b.dataset.id === cloth) + d + all.length) % all.length]; choose(next.dataset.id); next.focus(); });
  choose(cloth); tell.textContent = "";
  const plan = () => PARTS.map(label);
  function idea() { const e = $("#idea"); e.hidden = false; e.textContent = "The bear you made above goes with your request, as an idea of the look"; }

  // ---- the six bears, all in the same pattern ---------------------------------------------------------------------
  const B = window.Bears, six = [...document.querySelectorAll(".six article")].map(el => {
    const box = document.createElement("div"); box.className = "turner"; const im = el.querySelector("img"); im.before(box); box.append(im);
    return new B.Turner(box, {style: el.dataset.bear, size: el.dataset.size}); });
  let pattern = "mixed";
  $("#next").addEventListener("click", () => { pattern = B.next(pattern); $("#pattern-name").textContent = B.PATTERNS[pattern]; six.forEach(x => x.show({pattern}));
    document.querySelectorAll(".six h3 a").forEach(a => { a.href = `bear.html?cloth=${pattern}${a.hash}`; }); });

  // ---- Twill, the Ai agent ----------------------------------------------------------------------------------------
  const cv = $("#twill"), g = cv.getContext("2d"), calm = matchMedia("(prefers-reduced-motion: reduce)");
  let run = !calm.matches, seen = false, t = 0, last = 0;
  function draw() { g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, 600, 680); g.setTransform(2.75, 0, 0, 2.75, 225, 640); window.MeeTwill.draw(g, run ? 2.7 + t % 60 : 3.2, 1, {right: "wave", bubble: false, load: .1}); }
  function frame(now) { if (!run || !seen) { last = 0; return; } if (last) t += Math.min(.1, (now - last) / 1000); last = now; draw(); requestAnimationFrame(frame); }
  const button = () => { $("#pause").textContent = run ? "Pause" : "Play"; };
  if (window.MeeTwill) {
    draw(); button();
    new IntersectionObserver(([e]) => { const was = seen; seen = e.isIntersecting; if (seen && !was) requestAnimationFrame(frame); }).observe(cv);
    $("#pause").addEventListener("click", () => { run = !run; button(); if (run) requestAnimationFrame(frame); else draw(); });
  }

  // ---- the request ------------------------------------------------------------------------------------------------
  const form = $("#form"), say = $("#form-say"), send = $("#send");
  const ready = /^https:\/\//.test(cfg.intakeEndpoint || "") && cfg.requestsOpen === true;
  if (ready) $("#open-note").textContent = "We are welcoming our first twenty families now";
  else send.textContent = "Save my request";
  if (cfg.contactEmail) { const a = document.createElement("a"); a.href = "mailto:" + cfg.contactEmail; a.textContent = cfg.contactEmail; $("#mail").append(a); }
  // arriving from a bear's own page: that bear is already chosen
  const asked = new URLSearchParams(location.search), look = [];
  if (asked.get("bear") in B.STYLES) {
    form.elements.bear.value = asked.get("bear"); const cloth1 = asked.get("cloth");
    if (cloth1 in B.PATTERNS) look.push(`Look: ${B.PATTERNS[cloth1].toLowerCase()}`);
    if (asked.get("size") === "mini") look.push("Hoping for a mini as well");
    if (look.length) { $("#idea").hidden = false; $("#idea").textContent = `${look.join(". ")}. This goes with your request, as an idea`; }
  }
  const answer = (words, bad) => { say.textContent = words; say.className = "wide" + (bad ? " bad" : ""); };
  form.addEventListener("submit", async e => {
    e.preventDefault();
    const f = form.elements, bad = [...form.querySelectorAll("[required]")].filter(x => { const no = !x.checkValidity(); x.setAttribute("aria-invalid", no); return no; });
    if (bad.length) { answer(bad[0] === f.adult ? "Please confirm this is a keepsake for an adult" : bad[0] === f.email ? "Please check your email address, so we can answer you" : "Please tell us your name", true); bad[0].focus(); return; }
    const request = {   // the same fields the workshop reads
      kind: "forever-bear-request", version: 1, sent: new Date().toISOString(), bear: f.bear.value, founding: true, adult: f.adult.checked, terms: false,
      family: {name: f.name.value.trim(), email: f.email.value.trim(), for_person: f.for_person.value.trim(), notes: (f.blanket.checked ? "Hoping for a blanket when they are ready. " : "") + f.notes.value.trim()},
      garments: f.garments.value.split("\n").map(x => x.trim()).filter(Boolean).slice(0, 20).map(name => ({name})), ideas: [...look, ...(touched ? plan() : [])]};
    if (ready) {
      send.disabled = true;
      try { const r = await fetch(cfg.intakeEndpoint, {method: "POST", headers: {"Content-Type": "application/json"}, body: JSON.stringify(request)}); if (!r.ok) throw 0;
        form.reset(); answer("Thank you. Your request reached us, and a person will write back"); }
      catch { answer("Your request did not go through. Nothing was lost: please press Send again in a moment", true); }
      send.disabled = false; return;
    }
    const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([JSON.stringify(request, null, 1)], {type: "application/json"})); a.download = "forever-bear-request.json"; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    answer("Saved to your device. We are not taking requests yet, so nothing was sent");
  });
})();

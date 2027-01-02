"use strict";
// The bear maker on the front page: dress a bear in any cloth, or in a photo of their clothes, and keep the plan.
// Everything stays on this page until the visitor saves it or sends it.
window.Maker = (() => {
  const $ = s => document.querySelector(s), S = window.Stitch, {Doll, PARTS} = window.Doll, IDS = Object.keys(PARTS), calm = matchMedia("(prefers-reduced-motion: reduce)");
  const el = (t, a = {}, ...k) => { const e = document.createElement(t); for (const [x, v] of Object.entries(a)) if (x in e) e[x] = v; else e.setAttribute(x, v); e.append(...k); return e; };
  const esc = x => String(x).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
  const CLOTH = {denim: "Blue jeans", denim2: "Dark jeans", redcheck: "Red flannel", flgreen: "Green flannel", flbrown: "Brown flannel", flgray: "Gray flannel", plaid: "Navy plaid shirt", pinstripe: "Striped dress shirt", white: "White shirt", gingham: "Blue gingham shirt", stripe: "Navy striped T-shirt", heather: "Gray T-shirt",
    floral: "Pink floral dress", dress: "Teal floral dress", leaf: "Green leafy blouse", pinkcheck: "Pink gingham apron", rose: "Rose blouse", lilac: "Lavender pajamas", dots: "Navy dotted dress", knit: "Mustard sweater", scarf: "Red knit scarf", argyle: "Argyle sweater", cord: "Brown corduroys", khaki: "Khaki work pants", camo: "Camo jacket", suit: "Pinstripe suit", tweed: "Tweed jacket", cream: "Cream cotton"};
  const BEARS = {"sitting-bear": ["Sitting Bear", 299, "18 inches. Sits on a shelf, a chair or the other pillow"], "round-hugger": ["Round Hugger", 299, "18 inches, and wide. The one to hold on to"], "long-legged-bear": ["Long-Legged Bear", 375, "24 inches. More room for sleeves, legs and long pieces"]}, MINI = 165;
  // embroidery: the first line, then each line after it. A picture counts as a line. eachFoot false makes one price for both feet
  const SEWING = {eachFoot: true, foot: [39, 10], back: [59, 19]};
  // what a bear can put on: name, planned price or why there is none yet, the place it takes, and the one bear it is drawn on
  const SEWN = "After we have sewn one", TEST = "After it is tested";
  const THINGS = {fedora: ["Fedora", 98, "head"], "sun-hat": ["Sun hat", 98, "head"], "flat-cap": ["Flat cap", 79, "head"], headscarf: ["Headscarf", 19, "head"], "glasses-round": ["Round glasses", TEST, "eyes"], "glasses-square": ["Square glasses", TEST, "eyes"], "glasses-oval": ["Oval glasses", TEST, "eyes"],
    tie: ["Tie", 19, "collar"], "bow-tie": ["Bow tie", 19, "collar"], "shirt-front": ["Shirt front and tie", 49, "collar"], scarf: ["Scarf", 29, "neck"], beads: ["String of beads", 32, "neck"], vest: ["Vest", 79, "body"], cardigan: ["Cardigan", 98, "body"],
    "suit-jacket": ["Suit jacket", SEWN, "body collar neck", "sitting-bear"], dress: ["Dress", SEWN, "body collar", "long-legged-bear"], handbag: ["Handbag", 79, "hand", "long-legged-bear"], cane: ["Cane", TEST, "hand", "sitting-bear"]};
  //                 ears brow head cheeks muzzle front-left front-right arm-left arm-right leg-left leg-right feet back-left back-right
  const LOOKS = {"sitting-bear": "redcheck denim pinstripe plaid cream denim redcheck cord stripe plaid gingham cord plaid heather", "round-hugger": "pinkcheck lilac floral pinkcheck rose leaf lilac pinkcheck dots denim floral rose floral pinkcheck", "long-legged-bear": "gingham dots heather heather cream leaf leaf gingham plaid redcheck denim cord denim denim",
    flannel: "flbrown plaid flgreen redcheck tan plaid redcheck flbrown flgray flgreen plaid cord flgreen flbrown", work: "cord plaid heather denim tan stripe denim flgray cord denim navy tan navy heather", "dress-shirts": "stripe navy pinstripe white cream stripe gingham suit pinstripe gingham white scarf navy pinstripe", florals: "lilac dress floral pinkcheck rose leaf dress floral pinkcheck dress leaf rose floral lilac", pajamas: "pinkcheck dots lilac gingham cream lilac gingham gingham dots lilac pinkcheck rose dots pinkcheck"};
  const wearOf = id => Object.fromEntries(LOOKS[id].split(" ").map((c, i) => [IDS[i], c])), nameOf = c => st.own[c] ? st.own[c].name : CLOTH[c] || {tan: "Tan cotton", navy: "Navy cotton"}[c], low = x => x[0].toLowerCase() + x.slice(1), lower = c => st.own[c] ? nameOf(c) : low(nameOf(c));
  // the feet and the back are the only places for words. Each holds its own
  const WHERE = {left: "Left foot", right: "Right foot", back: "Back"}, bare = () => Object.fromEntries(Object.keys(WHERE).map(k => [k, {words: "", picture: "none"}]));
  const st = {bear: "sitting-bear", mini: false, wear: wearOf("sitting-bear"), extras: [], own: {}, pattern: "mixed", look: {letters: "script", thread: "cream"}, sewn: bare(), place: "right"};
  let cloth = "denim", touched = false, past = [], doll = null, heard = [];
  const say = t => { $("#maker-say").textContent = t; };
  const change = () => { touched = true; heard.forEach(f => f()); };
  const keepPast = () => { past.push(JSON.stringify({bear: st.bear, mini: st.mini, wear: st.wear, extras: st.extras, pattern: st.pattern})); if (past.length > 60) past.shift(); $("#undo").disabled = false; };
  const show = () => doll ? doll.set({bear: st.bear, wear: st.wear, extras: st.extras}).catch(() => say("That did not load. Please try again")) : Promise.resolve();

  // ---- cloth ------------------------------------------------------------------------------------------------------
  function sew(part) { if (st.wear[part] === cloth) { say(`${PARTS[part][0]}: already ${lower(cloth)}`); return; } keepPast(); st.wear = {...st.wear, [part]: cloth}; show(); say(`${PARTS[part][0]}: ${lower(cloth)}`); list(); change(); }
  const swatches = $("#swatches"), face = (id, im) => { const b = el("button", {type: "button", className: "sw", title: nameOf(id), role: "radio", "aria-label": nameOf(id)}, im); b.dataset.id = id; b.addEventListener("click", () => choose(id)); return b; };
  function shelf() { swatches.replaceChildren(...Object.keys(st.own).reverse().map(id => { const c = el("canvas", {width: 96, height: 96}); c.getContext("2d").drawImage(st.own[id].canvas, 0, 0, 96, 96); const b = face(id, c); b.classList.add("mine"); return b; }), ...Object.keys(CLOTH).map(id => face(id, el("img", {src: `img/fabric/${id}.webp`, alt: "", width: 96, height: 96, loading: "lazy"})))); mark(); }
  function mark() { for (const b of swatches.children) { const me = b.dataset.id === cloth; b.setAttribute("aria-checked", me); b.tabIndex = me ? 0 : -1; } $("#cloth-name").textContent = nameOf(cloth); }
  function choose(id) { cloth = id; mark(); }
  swatches.addEventListener("keydown", e => { const d = {ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1}[e.key]; if (!d) return; e.preventDefault(); const all = [...swatches.children], n = all[(all.findIndex(b => b.dataset.id === cloth) + d + all.length) % all.length]; choose(n.dataset.id); n.focus(); });
  // the same as touching the bear, for a keyboard or a screen reader
  const names = IDS.map(p => { const b = el("button", {type: "button"}); b.addEventListener("click", () => sew(p)); for (const [on, v] of [["pointerenter", p], ["focus", p], ["pointerleave", ""], ["blur", ""]]) b.addEventListener(on, () => glow(v)); $("#parts").append(el("li", {}, b)); return b; });
  function list() { names.forEach((b, i) => { b.replaceChildren(el("b", {textContent: PARTS[IDS[i]][0]}), ` ${lower(st.wear[IDS[i]])}`); }); }
  function glow(p) { if (doll && doll.glow !== p) { doll.glow = p; doll.draw(); } }
  // a whole pattern goes on part by part, the way a bear is put together
  let run = 0;
  async function dress(to) { const mine = ++run, order = ["feet", "legl", "legr", "backl", "backr", "frontl", "frontr", "arml", "armr", "cheeks", "head", "brow", "muzzle", "ears"];
    st.wear = {...to}; list(); if (!doll) return; if (calm.matches) return show(); await Promise.all([...new Set(Object.values(to))].map(c => doll.fabric(c))).catch(() => {}); const now = {...doll.wear};
    for (const p of order) { if (mine !== run) return; now[p] = to[p]; doll.wear = {...now}; doll.draw(); await new Promise(r => setTimeout(r, 42)); } if (mine === run) show(); }
  $("#start").addEventListener("click", () => { keepPast(); st.pattern = window.Bears.next(st.pattern); dress(wearOf(st.pattern === "mixed" ? st.bear : st.pattern)); say(window.Bears.PATTERNS[st.pattern]); change(); });
  $("#all").addEventListener("click", () => { keepPast(); dress(Object.fromEntries(IDS.map(p => [p, p === "muzzle" ? st.wear.muzzle : cloth]))); say(`All ${lower(cloth)}`); change(); });
  $("#undo").addEventListener("click", () => { const p = past.pop(); if (!p) return; run++; Object.assign(st, JSON.parse(p)); show(); paint(); $("#undo").disabled = !past.length; say("Undone"); change(); });

  // ---- a photo of their clothes -----------------------------------------------------------------------------------
  const crop = $("#crop"), pic = $("#crop-pic"), file = $("#photo"); let photo = null, at = null, grab = null;
  const openFile = () => { file.value = ""; file.click(); }; document.querySelectorAll(".use-photo").forEach(b => b.addEventListener("click", openFile));
  file.addEventListener("change", async () => { const f = file.files[0]; if (!f) return; const im = new Image(), u = URL.createObjectURL(f); im.src = u;
    try { await im.decode(); } catch { URL.revokeObjectURL(u); say("This photo could not be opened here. Please try a JPEG or PNG"); return; }
    const k = Math.min(1, 1600 / Math.max(im.naturalWidth, im.naturalHeight)); photo = el("canvas", {width: Math.round(im.naturalWidth * k), height: Math.round(im.naturalHeight * k)}); photo.getContext("2d").drawImage(im, 0, 0, photo.width, photo.height); URL.revokeObjectURL(u);
    const m = Math.min(photo.width, photo.height); at = {s: m * .5, x: (photo.width - m * .5) / 2, y: (photo.height - m * .5) / 2}; $("#crop-size").value = 50; $("#crop-name").value = ""; pic.width = photo.width; pic.height = photo.height; crop.showModal(); frame(); });
  // light falls unevenly on a shirt. Evening it out keeps the repeat from looking like tiles
  function cut(size) { const c = el("canvas", {width: size, height: size}), g = c.getContext("2d", {willReadFrequently: true}); g.drawImage(photo, at.x, at.y, at.s, at.s, 0, 0, size, size);
    const t = el("canvas", {width: 5, height: 5}), b = el("canvas", {width: size, height: size}), h = b.getContext("2d", {willReadFrequently: true}); t.getContext("2d").drawImage(c, 0, 0, 5, 5); h.imageSmoothingQuality = "high"; h.drawImage(t, 0, 0, size, size);
    const A = g.getImageData(0, 0, size, size), B = h.getImageData(0, 0, size, size).data, a = A.data, lum = (d, i) => d[i] * .3 + d[i + 1] * .59 + d[i + 2] * .11 + 8; let mean = 0; for (let i = 0; i < B.length; i += 4) mean += lum(B, i); mean /= B.length / 4;
    for (let i = 0; i < a.length; i += 4) { const k = Math.min(1.5, Math.max(.67, 1 + (mean / lum(B, i) - 1) * .8)); a[i] *= k; a[i + 1] *= k; a[i + 2] *= k; } g.putImageData(A, 0, 0); return c; }
  function frame() { const g = pic.getContext("2d"), {x, y, s} = at, w = Math.max(2, pic.width / 200); g.drawImage(photo, 0, 0); g.fillStyle = "rgba(18,26,44,.58)"; g.beginPath(); g.rect(0, 0, pic.width, pic.height); g.rect(x, y + s, s, -s); g.fill("evenodd"); g.strokeStyle = "#fff"; g.lineWidth = w; g.setLineDash([w * 5, w * 3]); g.strokeRect(x, y, s, s); g.setLineDash([]);
    const p = $("#crop-tile"), q = p.getContext("2d"), c = cut(90); for (const [i, j] of [[0, 0], [1, 0], [0, 1], [1, 1]]) { q.setTransform(i ? -1 : 1, 0, 0, j ? -1 : 1, i ? 180 : 0, j ? 180 : 0); q.drawImage(c, 0, 0); } q.setTransform(1, 0, 0, 1, 0, 0); }
  const move = (x, y, s = at.s) => { at = {s, x: Math.min(photo.width - s, Math.max(0, x)), y: Math.min(photo.height - s, Math.max(0, y))}; frame(); };
  const spot = e => { const r = pic.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * pic.width, (e.clientY - r.top) / r.height * pic.height]; };
  pic.addEventListener("pointerdown", e => { const [x, y] = spot(e); if (x < at.x || y < at.y || x > at.x + at.s || y > at.y + at.s) move(x - at.s / 2, y - at.s / 2); grab = [x - at.x, y - at.y]; pic.setPointerCapture(e.pointerId); });
  pic.addEventListener("pointermove", e => { if (grab) { const [x, y] = spot(e); move(x - grab[0], y - grab[1]); } }); for (const end of ["pointerup", "pointercancel"]) pic.addEventListener(end, () => { grab = null; });
  pic.addEventListener("keydown", e => { const d = {ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1]}[e.key]; if (d) { e.preventDefault(); const k = photo.width / 40; move(at.x + d[0] * k, at.y + d[1] * k); } });
  $("#crop-size").addEventListener("input", e => { const s = Math.min(photo.width, photo.height) * e.target.value / 100; move(at.x + (at.s - s) / 2, at.y + (at.s - s) / 2, s); });
  $("#crop-no").addEventListener("click", () => crop.close());
  function addOwn(id, name, canvas) { st.own[id] = {name, canvas}; if (doll) doll.own(id, canvas); }
  $("#crop-form").addEventListener("submit", e => { e.preventDefault(); let n = 1; while (st.own["own" + n]) n++; const id = "own" + n, name = $("#crop-name").value.trim() || (n > 1 ? `Their clothes ${n}` : "Their clothes");
    addOwn(id, name, cut(512)); cloth = id; keepPast(); st.wear = {...st.wear, frontl: id, frontr: id}; show(); shelf(); list(); tab("cloth"); crop.close(); say(`${name} is on the front. Touch any other part to use it there too`); change(); });

  // ---- extras -----------------------------------------------------------------------------------------------------
  const fits = id => !THINGS[id][3] || THINGS[id][3] === st.bear, cost = v => typeof v === "number" ? "$" + v : v;
  function things() { $("#things").replaceChildren(...Object.keys(THINGS).filter(fits).map(id => { const [name, price] = THINGS[id], r = el("input", {type: "checkbox", checked: st.extras.includes(id)});
    r.addEventListener("change", () => { keepPast(); const places = THINGS[id][2].split(" "); st.extras = r.checked ? [...st.extras.filter(x => !THINGS[x][2].split(" ").some(p => places.includes(p))), id] : st.extras.filter(x => x !== id); show(); paint(); $(`#things [value="${id}"]`).focus({preventScroll: true});
      say(r.checked ? `${name} on${places.includes("body") && canSew("back") ? ". It covers the words on the back" : ""}` : `${name} off`); change(); }); r.value = id;
    return el("label", {}, r, el("img", {src: `img/extras/${id}.webp`, alt: "", width: 110, height: 110, loading: "lazy"}), el("span", {textContent: name}), el("small", {textContent: cost(price)})); })); }

  // ---- which bear -------------------------------------------------------------------------------------------------
  function bear(id) { if (id === st.bear) return; keepPast(); const fresh = JSON.stringify(st.wear) === JSON.stringify(wearOf(st.bear)); st.bear = id; if (fresh) st.wear = wearOf(id); const lost = st.extras.filter(x => !fits(x)); st.extras = st.extras.filter(fits); show(); stitch(); paint(); say(lost.length ? `${THINGS[lost[0]][0]} is drawn on the ${BEARS[THINGS[lost[0]][3]][0]} only, for now` : BEARS[id][0]); change(); }
  for (const [id, [name, price, line]] of Object.entries(BEARS)) { const r = el("input", {type: "radio", name: "maker-bear", value: id}); r.addEventListener("change", () => bear(id)); $("#which").append(el("label", {}, r, el("img", {src: `img/turn/${id}-mixed-1.webp`, alt: "", width: 110, height: 124, loading: "lazy"}), el("span", {}, el("b", {textContent: name}), ` ${line}`), el("strong", {textContent: "$" + price}))); }
  $("#mini").addEventListener("change", e => { keepPast(); st.mini = e.target.checked; if (doll) { doll.mini = st.mini; doll.draw(); } paint(); say(st.mini ? "A mini, from the same clothes" : "One bear"); change(); });

  // ---- words ------------------------------------------------------------------------------------------------------
  const canSew = k => st.sewn[k].words.trim() || st.sewn[k].picture !== "none", sewnAt = () => Object.keys(WHERE).filter(canSew), flatten = s => s.trim().replace(/\s+/g, " ");
  function words(size, k) { const c = el("canvas", {width: size, height: size}), m = size * .07; S.draw(c, {...st.look, ...st.sewn[k]}, [m, m * 1.4, size - 2 * m, size - 2.8 * m]); return c; }
  function stitch(only) { if (doll) for (const k of only ? [only] : Object.keys(WHERE)) doll.stitch(k, canSew(k) ? words(512, k) : null); }
  const FACE = {left: .36, right: -.36, back: Math.PI - .2};
  function goTo(k) { if (!doll) return; const full = 2 * Math.PI, to = FACE[k] * (k === "back" || st.bear === "sitting-bear" ? 1 : .5); turnTo(to + full * Math.round((doll.yaw - to) / full)); }
  // the words and the picture on the table belong to the place that is chosen
  function choosePlace(k) { st.place = k; $("#w-words").value = st.sewn[k].words; const p = document.querySelector(`[name=maker-picture][value=${st.sewn[k].picture}]`); if (p) p.checked = true; $(`[name=maker-place][value=${k}]`).checked = true; }
  function radios(box, key, items, draw) { for (const [id, title] of items) { const r = el("input", {type: "radio", name: "maker-" + key, value: id, checked: (key === "picture" ? st.sewn[st.place] : st.look)[key] === id}), l = el("label", {title}, r, draw(id), el("span", {textContent: title})); r.addEventListener("change", () => { (key === "picture" ? st.sewn[st.place] : st.look)[key] = id; stitch(key === "picture" ? st.place : ""); change(); }); $(box).append(l); } }
  const small = (w, h, look) => { const c = el("canvas", {width: w, height: h}); S.draw(c, look, [w * .06, h * .1, w * .88, h * .8]); return c; };
  document.fonts.ready.then(() => Promise.all(["Averia", "Dancing", "Caveat"].map(f => document.fonts.load(`700 60px ${f}`)))).catch(() => {}).then(() => {
    radios("#w-letters", "letters", Object.entries(S.LETTERS).map(([k, v]) => [k, v[0]]), id => small(200, 84, {words: "Love you", letters: id, thread: "navy"}));
    radios("#w-threads", "thread", Object.entries(S.THREADS).map(([k, v]) => [k, v[0]]), id => { const i = el("i"); i.style.setProperty("--t", S.THREADS[id][1]); return i; });
    radios("#w-pictures", "picture", Object.entries(S.PICTURES).map(([k, v]) => [k, v[0]]), id => id === "none" ? el("i") : small(84, 84, {picture: id, thread: "navy"})); stitch(); });
  let due = 0; $("#w-words").addEventListener("input", e => { const k = st.place; st.sewn[k].words = e.target.value; clearTimeout(due); due = setTimeout(() => { stitch(k); change(); }, 140); });
  document.querySelectorAll("[name=maker-place]").forEach(r => r.addEventListener("click", () => { stitch(st.place); choosePlace(r.value); goTo(r.value); say(`Words on the ${low(WHERE[r.value])}`); }));

  // ---- turning ----------------------------------------------------------------------------------------------------
  const cv = $("#doll"); let spin = 0;
  function turnTo(yaw, ms = 520) { cancelAnimationFrame(spin); if (!doll) return; if (calm.matches) { doll.yaw = yaw; doll.draw(); return; } const a = doll.yaw, t0 = performance.now(); (function go(t) { const k = Math.min(1, Math.max(0, (t - t0) / ms)), s = 1 - (1 - k) ** 3; doll.yaw = a + (yaw - a) * s; doll.draw(); if (k < 1) spin = requestAnimationFrame(go); })(t0); }
  let down = null, hover = 0; const here = e => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  cv.addEventListener("pointerdown", e => { if (e.button || !doll) return; cancelAnimationFrame(spin); down = {x: e.clientX, y: e.clientY, yaw: doll.yaw, far: false}; cv.setPointerCapture(e.pointerId); });
  cv.addEventListener("pointermove", e => { if (!doll) return; if (down) { const d = e.clientX - down.x; if (Math.abs(d) > 6) down.far = true; if (down.far) { doll.glow = ""; doll.yaw = down.yaw + d / cv.clientWidth * 4.4; doll.draw(); } } else if (e.pointerType === "mouse" && !hover) { const p = here(e); hover = requestAnimationFrame(() => { hover = 0; const k = doll.pick(...p); cv.classList.toggle("on", !!k); glow(k); }); } });
  cv.addEventListener("pointerup", e => { if (down && !down.far) { const k = doll.pick(...here(e)); if (k) { tab("cloth"); sew(k); } } down = null; }); cv.addEventListener("pointercancel", () => { down = null; }); cv.addEventListener("pointerleave", () => glow(""));
  const step = d => turnTo((doll ? doll.yaw : 0) + d * Math.PI / 5); $("#turn-l").addEventListener("click", () => step(-1)); $("#turn-r").addEventListener("click", () => step(1));
  cv.addEventListener("keydown", e => { const d = {ArrowLeft: -1, ArrowRight: 1}[e.key]; if (d) { e.preventDefault(); step(d); } });

  // ---- tabs -------------------------------------------------------------------------------------------------------
  const tabs = [...document.querySelectorAll(".tabs [role=tab]")];
  function tab(id) { for (const t of tabs) { const me = t.id === "tab-" + id; t.setAttribute("aria-selected", me); t.tabIndex = me ? 0 : -1; $("#" + t.getAttribute("aria-controls")).hidden = !me; } }
  tabs.forEach((t, i) => { t.addEventListener("click", () => { tab(t.id.slice(4)); if (t.id === "tab-words") goTo(st.place); }); t.addEventListener("keydown", e => { const d = {ArrowRight: 1, ArrowLeft: -1}[e.key]; if (d) { e.preventDefault(); const n = tabs[(i + d + tabs.length) % tabs.length]; tab(n.id.slice(4)); n.focus(); } }); });

  // ---- the price, and everything that follows the bear ------------------------------------------------------------
  const count = k => st.sewn[k].words.split("\n").filter(x => x.trim()).slice(0, 3).length + (st.sewn[k].picture === "none" ? 0 : 1), lineWords = n => `${n} line${n > 1 ? "s" : ""}`;
  function sewing() { const at = sewnAt(), feet = at.filter(k => k !== "back"), row = (where, n, [first, more]) => [`Embroidery on the ${where}, ${lineWords(n)}`, first + more * (n - 1)];
    return [...(SEWING.eachFoot ? feet.map(k => row(low(WHERE[k]), count(k), SEWING.foot)) : feet.length ? [row("feet", feet.reduce((n, k) => n + count(k), 0), SEWING.foot)] : []), ...(at.includes("back") ? [row("back", count("back"), SEWING.back)] : [])]; }
  function bill() { const rows = [[BEARS[st.bear][0], BEARS[st.bear][1]]]; if (st.mini) rows.push(["Mini " + BEARS[st.bear][0], MINI]); st.extras.forEach(x => rows.push([THINGS[x][0], THINGS[x][1]])); rows.push(...sewing()); return {rows, sum: rows.reduce((n, r) => n + (typeof r[1] === "number" ? r[1] : 0), 0), later: rows.filter(r => typeof r[1] !== "number").map(r => r[0])}; }
  function paint() { list(); things(); mark(); $(`#which [value="${st.bear}"]`).checked = true; $("#mini").checked = st.mini; const b = bill(); $("#bill").replaceChildren(el("strong", {textContent: "$" + b.sum}), ` planned for the ${BEARS[st.bear][0]}${st.mini ? " and its mini" : ""}${st.extras.length || sewnAt().length ? ` with ${[st.extras.length && "extras", sewnAt().length && "embroidery"].filter(Boolean).join(" and ")}` : ""}${b.later.length ? `. ${b.later.join(" and ")}: no price yet` : ""}`);
    if (doll) doll.mini = st.mini; cv.setAttribute("aria-label", `${BEARS[st.bear][0]}. ${made().map(([c, p]) => `${c}: ${p.join(", ").toLowerCase()}`).join(". ")}`); }
  const made = () => { const m = new Map(); for (const p of IDS) { const c = st.wear[p]; m.set(c, [...(m.get(c) || []), PARTS[p][0]]); } return [...m].map(([c, p]) => [nameOf(c), p, c]); };
  heard.push(paint);

  // ---- the plan: one file that opens in any browser, prints, and can be opened here again -------------------------
  const ideas = () => [...(touched ? made().map(([c, p]) => `${c}: ${p.join(", ").toLowerCase()}`) : [`Look: ${window.Bears.PATTERNS[st.pattern].toLowerCase()}`]), ...st.extras.map(x => `Extra: ${low(THINGS[x][0])}`), ...sewnAt().map(k => { const {words, picture} = st.sewn[k], thread = S.THREADS[st.look.thread][0].toLowerCase(); return `Embroidery on the ${low(WHERE[k])}: ${[words.trim() && S.LETTERS[st.look.letters][0].toLowerCase(), picture !== "none" && S.PICTURES[picture][0].toLowerCase()].filter(Boolean).join(" and ")} in ${thread}`; })].slice(0, 20);
  const fields = () => ({bear: st.bear, minis: st.mini ? 1 : 0, addons: [...new Set(st.extras.map(x => x === "bow-tie" ? "tie" : x).filter(x => THINGS[x][1] > 0))], stitching: sewnAt().filter(k => st.sewn[k].words.trim()).map(k => `${WHERE[k]}: ${flatten(st.sewn[k].words)}`).join(" / ").slice(0, 240), ideas: ideas(), embroidery: Object.fromEntries(sewnAt().map(k => [k, count(k)]))});
  const ownUsed = () => Object.keys(st.own).filter(id => Object.values(st.wear).includes(id)).map(id => st.own[id].name);
  async function thumb(c) { const k = el("canvas", {width: 120, height: 120}), g = k.getContext("2d"); if (st.own[c]) g.drawImage(st.own[c].canvas, 0, 0, 120, 120); else { const im = new Image(); im.src = `img/fabric/${c}.webp`; await im.decode(); g.drawImage(im, 0, 0, 200, 200, 0, 0, 120, 120); } return k.toDataURL("image/jpeg", .82); }
  async function plan(request) {
    await show(); const shot = (yaw, what) => doll ? `<img src="${doll.picture(820, 940, yaw).toDataURL("image/jpeg", .86)}" alt="The bear from the ${what}">` : "", b = bill(), fam = request.family, safe = o => JSON.stringify(o).replace(/</g, "\\u003c");
    const rows = (await Promise.all(made().map(async ([n, p, c]) => `<tr><td><img src="${await thumb(c)}" alt=""></td><th>${esc(n)}</th><td>${esc(p.join(", "))}</td></tr>`))).join(""), keep = {v: 2, bear: st.bear, mini: st.mini, wear: st.wear, extras: st.extras, look: st.look, sewn: st.sewn, place: st.place, pattern: st.pattern, own: Object.fromEntries(Object.entries(st.own).map(([k, o]) => [k, {name: o.name, src: o.canvas.toDataURL("image/jpeg", .85)}]))};
    const lines = (t, x) => x.length ? `<h2>${t}</h2><ul>${x.map(i => `<li>${esc(i)}</li>`).join("")}</ul>` : "";
    return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>A bear plan${fam.for_person ? " for " + esc(fam.for_person) : ""}</title><style>
body{font:17px/1.55 Georgia,serif;color:#1d2a44;max-width:820px;margin:0 auto;padding:36px 24px}h1{font-size:38px;line-height:1.15;margin:0 0 6px}h2{font-size:23px;margin:34px 0 8px}.pair{display:grid;grid-template-columns:1fr 1fr;gap:14px;margin:24px 0}.pair img{width:100%;border-radius:6px}table{border-collapse:collapse;width:100%}td,th{border-top:1px solid #b9c8db;padding:8px 14px 8px 0;text-align:left;vertical-align:middle}td img{width:52px;height:52px;border-radius:4px;display:block}.n td:last-child,.n th:last-child{text-align:right}.sewn{display:grid;grid-template-columns:repeat(3,1fr);gap:14px}.sewn figure{margin:0;break-inside:avoid}.sewn img{background:#46628e;border-radius:6px;width:100%;display:block}.soft{color:#475672}@media print{body{padding:0}h2{break-after:avoid}tr,.pair{break-inside:avoid}}</style></head><body>
<h1>${fam.for_person ? `A bear for ${esc(fam.for_person)}` : "Your bear, so far"}</h1><p class="soft">${esc(BEARS[st.bear][0])}${st.mini ? " with a mini" : ""}. Saved ${esc(new Date().toLocaleDateString("en-US", {dateStyle: "long"}))}. This is an idea, not an order, and it can change as often as you like</p><div class="pair">${shot(-.3, "front")}${shot(Math.PI - .3, "back")}</div>
<h2>Which cloth goes where</h2><table>${rows}</table><p class="soft">Left and right are as you face that side of the bear</p>${sewnAt().length ? `<h2>To stitch</h2><div class="sewn">${sewnAt().map(k => `<figure><img src="${words(520, k).toDataURL()}" alt="${esc(flatten(st.sewn[k].words) || S.PICTURES[st.sewn[k].picture][0])}"><figcaption>${WHERE[k]}</figcaption></figure>`).join("")}</div>` : ""}
${lines("The clothes", request.garments.map(g => g.name))}${fam.notes ? `<h2>Notes</h2><p>${esc(fam.notes)}</p>` : ""}<h2>Planned price</h2><table class="n">${b.rows.map(([n, p]) => `<tr><th>${esc(n)}</th><td>${cost(p)}</td></tr>`).join("")}<tr><th>Together</th><td><b>$${b.sum}</b></td></tr></table><p class="soft">Prices are planned and can change. They include the kit and shipping both ways within the lower 48 states. A small picture counts as a line of embroidery</p>
<h2>Until then</h2><p>Keep the clothes at home. If something still smells like them, set it aside before anyone washes it. To change this plan, open ${/^https:\/\//.test((window.FOREVER_BEAR || {}).siteUrl) ? `<a href="${esc(window.FOREVER_BEAR.siteUrl)}">the Forever Bear page</a>` : "the Forever Bear page"} and choose “Open a plan”.</p>
<script type="application/json" id="forever-bear-request">${safe(request)}</script><script type="application/json" id="forever-bear-look">${safe(keep)}</script></body></html>`;
  }
  const pictureOf = async id => { const im = new Image(); im.src = id; await im.decode(); const c = el("canvas", {width: 512, height: 512}); c.getContext("2d").drawImage(im, 0, 0, 512, 512); return c; };
  // a saved plan is a file from outside: every value is checked against what this page knows
  async function open(text) {
    const doc = new DOMParser().parseFromString(text, "text/html"), look = JSON.parse(doc.getElementById("forever-bear-look").textContent), own = {};
    for (const [id, o] of Object.entries(look.own || {}).slice(0, 30)) if (/^own\d{1,3}$/.test(id) && /^data:image\/jpeg;base64,/.test(o.src)) own[id] = {name: String(o.name).slice(0, 60), canvas: await pictureOf(o.src)};
    if (!(look.bear in BEARS)) throw 0; const known = c => c in own || c in CLOTH || c === "tan" || c === "navy", base = wearOf(look.bear); keepPast();
    st.own = {}; for (const id in own) addOwn(id, own[id].name, own[id].canvas); Object.assign(st, {bear: look.bear, mini: look.mini === true, pattern: look.pattern in window.Bears.PATTERNS ? look.pattern : "mixed", wear: Object.fromEntries(IDS.map(p => [p, known((look.wear || {})[p]) ? look.wear[p] : base[p]])), extras: (look.extras || []).filter(x => x in THINGS)}); st.extras = st.extras.filter(fits);
    const l = look.look || {}; st.look = {letters: l.letters in S.LETTERS ? l.letters : "script", thread: l.thread in S.THREADS ? l.thread : "cream"}; st.sewn = bare();
    // an early plan held one set of words, on the chest or a foot. Words from the chest go to the back
    const sewn = look.sewn || {[look.place === "foot" ? "right" : "back"]: l}; for (const k in WHERE) { const s = sewn[k] || {}; st.sewn[k] = {words: String(s.words || "").slice(0, 60), picture: s.picture in S.PICTURES ? s.picture : "none"}; }
    for (const k of ["letters", "thread"]) { const r = document.querySelector(`[name=maker-${k}][value=${st.look[k]}]`); if (r) r.checked = true; } shelf(); await show(); stitch(); choosePlace(look.place in WHERE ? look.place : sewnAt()[0] || "right"); past = []; $("#undo").disabled = true; change(); say("Your bear is back");
    const r = doc.getElementById("forever-bear-request"); return r ? JSON.parse(r.textContent) : null;
  }
  const save = (blob, name) => { const a = el("a", {href: URL.createObjectURL(blob), download: name}); a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000); };
  $("#save-pic").addEventListener("click", () => { if (doll) doll.picture(1200, 1400, doll.yaw).toBlob(b => { save(b, "our-bear.png"); say("Picture saved to your device"); }); });

  // ---- start ------------------------------------------------------------------------------------------------------
  const q = new URLSearchParams(location.search); if (q.get("bear") in BEARS) { st.bear = q.get("bear"); st.wear = wearOf(st.bear); } if (q.get("size") === "mini") st.mini = true; if (q.get("cloth") in LOOKS) { st.pattern = q.get("cloth"); st.wear = wearOf(st.pattern); }
  shelf(); paint(); tab("cloth"); stitch();
  let back = -.3;
  async function build(yaw) { const d = new Doll(cv); d.mini = st.mini; d.yaw = yaw; for (const id in st.own) d.own(id, st.own[id].canvas); await d.set({bear: st.bear, wear: st.wear, extras: st.extras}); doll = d; stitch(); return d; }
  const ready = (async () => { const box = $("#stand"); try { const d = await build(-.3); box.classList.add("live"); if (!calm.matches) { d.yaw -= 2 * Math.PI; turnTo(-.3, 3200); }
      // a phone may take the drawing memory back. The bear is then drawn again just as it was
      cv.addEventListener("webglcontextlost", e => { e.preventDefault(); cancelAnimationFrame(spin); if (doll) { doll.gone = true; back = doll.yaw; doll = null; } }); cv.addEventListener("webglcontextrestored", () => { build(back).catch(() => {}); }); return d; }
    catch { box.classList.add("flat"); say("This browser cannot show the bear in the round, so the picture stays still. Your choices are still kept in your plan"); return null; } })();
  return {st, ready, fields, ownUsed, plan, open, save, bear, onchange: f => heard.push(f), get touched() { return touched; }, get doll() { return doll; }};
})();

"use strict";
(() => {
  const $ = s => document.querySelector(s), B = window.Bears, S = window.Stitch;
  const FACTS = {   // regular height, mini height, planned price, a line about the bear
    "sitting-bear": [18, 7, 299, "Sits on a shelf, a chair or the other pillow"],
    "round-hugger": [18, 7, 299, "As wide as it is friendly. The one to hold on to"],
    "long-legged-bear": [24, 9, 375, "More room for sleeves, legs and long pieces"]};
  const turner = new B.Turner($("#turner")), at = turner.at, pick = $("#patterns");

  // ---- which bear, which size, which cloth ------------------------------------------------------------------------
  for (const [id, name] of Object.entries(B.PATTERNS)) {
    const l = document.createElement("label"), r = Object.assign(document.createElement("input"), {type: "radio", name: "pattern", value: id}), im = Object.assign(new Image(110, 110), {src: `img/cloth/${id}.webp`, alt: ""});
    l.append(r, im, Object.assign(document.createElement("span"), {textContent: name})); r.addEventListener("change", () => { at.pattern = id; paint(); }); pick.append(l);
  }
  function paint() {
    const mini = at.size === "mini", [tall, small, price, line] = FACTS[at.style], name = (mini ? "Mini " : "") + B.STYLES[at.style];
    turner.show({}); $("#name").textContent = name; document.title = `${name}, Forever Bear`;
    $("#line").textContent = mini ? `${small} inches tall, cut from the same clothes as the regular bear beside it. For a brother, a daughter, a friend` : `${tall} inches tall. ${line}`;
    $("#price").textContent = mini ? "$165" : "$" + price; $("#price-note").textContent = mini ? "Planned price, made together with a regular bear" : "Planned price, with the kit and shipping both ways in the lower 48 states";
    $("#pattern-name").textContent = B.PATTERNS[at.pattern];
    pick.querySelector(`[value="${at.pattern}"]`).checked = true; $(`[name=size][value=${at.size}]`).checked = true;
    document.querySelectorAll("#styles a").forEach(a => { const me = a.hash === "#" + at.style; if (me) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current"); });
    document.querySelectorAll(".mini-note").forEach(e => { e.hidden = !mini; });
    $("#ask").href = `index.html?bear=${at.style}&size=${at.size}&cloth=${at.pattern}#top`;
  }
  function read() { const m = location.hash.slice(1).match(/^(sitting-bear|round-hugger|long-legged-bear)(-mini)?$/); if (m) { at.style = m[1]; at.size = m[2] ? "mini" : "regular"; } paint(); }
  const keep = () => history.replaceState(null, "", `#${at.style}${at.size === "mini" ? "-mini" : ""}`);
  $("#styles").addEventListener("click", e => { const a = e.target.closest("a"); if (!a) return; e.preventDefault(); at.style = a.hash.slice(1); keep(); paint(); });
  document.querySelectorAll("[name=size]").forEach(r => r.addEventListener("change", () => { at.size = r.value; keep(); paint(); }));
  const ahead = () => B.fetch(B.src(at.style, at.size, B.next(at.pattern), at.i)).catch(() => {});
  $("#next").addEventListener("click", () => { at.pattern = B.next(at.pattern); paint(); ahead(); });
  $("#next").addEventListener("pointerenter", ahead);
  addEventListener("hashchange", read);
  const from = new URLSearchParams(location.search).get("cloth"); if (from in B.PATTERNS) at.pattern = from;
  read();

  // ---- the activity sets ------------------------------------------------------------------------------------------
  const el = (t, a = {}, ...k) => { const e = Object.assign(document.createElement(t), a); e.append(...k); return e; };
  for (const [id, t] of Object.entries(window.Sets)) {
    const im = el("img", {width: 600, height: 667, loading: "lazy"}), look = el("p"), price = el("b");
    const wear = who => { im.src = `img/sets/${id}-${who}.webp`; im.alt = `${t.name}, ${who}'s version, on the ${B.STYLES[t.bear]}`; look.textContent = `${t.look[who]}. ${t.has}`; price.textContent = "$" + t.price[who]; };
    const pick = ["man", "woman"].map(who => { const r = el("input", {type: "radio", name: "who-" + id, value: who, checked: who === t.first}); r.addEventListener("change", () => wear(who)); return el("label", {}, r, el("span", {textContent: who === "man" ? "Man's version" : "Woman's version"})); });
    wear(t.first);
    $("#set-list").append(el("article", {}, im, el("div", {className: "head"}, el("h3", {textContent: t.name}), price), el("fieldset", {className: "under"}, el("legend", {textContent: `${t.name}, which version`}), ...pick), look,
      ...Object.entries(window.Sets.more).filter(([k]) => t[k]).map(([, [name, cents, line]]) => el("p", {className: "add"}, el("b", {textContent: `${name}, $${cents}`}), ` ${line}`))));
  }

  // ---- the embroidery table. Nothing typed here leaves the page ---------------------------------------------------
  const o = {words: $("#words").value, letters: "print", thread: "cream", picture: "heart"}, hoop = $("#hoop"), cv = $("#stitches");
  function choice(box, name, list, first, face) {
    for (const [id, [title]] of Object.entries(list)) {
      const l = document.createElement("label"), r = Object.assign(document.createElement("input"), {type: "radio", name, value: id, checked: id === first}); l.title = title;
      l.append(r, face(id), Object.assign(document.createElement("span"), {textContent: title})); r.addEventListener("change", () => { o[name] = id; sew(); }); $(box).append(l);
    }
  }
  const small = (w, h, look) => { const c = Object.assign(document.createElement("canvas"), {width: w, height: h}); S.draw(c, look, [w * .06, h * .1, w * .88, h * .8]); return c; };
  const sew = () => { const c = cv.getContext("2d"); c.clearRect(0, 0, cv.width, cv.height); S.draw(cv, o, [110, 90, cv.width - 220, cv.height - 180]);
    cv.setAttribute("aria-label", `${o.words.trim() ? `"${o.words.trim().replace(/\n/g, " ")}"` : "No words"} in ${S.THREADS[o.thread][0].toLowerCase()} thread${o.picture === "none" ? "" : `, with a ${S.PICTURES[o.picture][0].toLowerCase()}`}`); };
  document.fonts.ready.then(() => Promise.all(["Averia", "Dancing", "Caveat"].map(f => document.fonts.load(`700 60px ${f}`)))).catch(() => {}).then(() => {
    choice("#letters", "letters", S.LETTERS, o.letters, id => small(230, 92, {words: "Love you", letters: id, thread: "navy"}));
    choice("#threads", "thread", S.THREADS, o.thread, id => { const i = document.createElement("i"); i.style.setProperty("--t", S.THREADS[id][1]); return i; });
    choice("#pictures", "picture", S.PICTURES, o.picture, id => id === "none" ? document.createElement("i") : small(96, 96, {picture: id, thread: {heart: "red", daisy: "cream", bird: "sky", fish: "rose", leaf: "green", star: "gold", note: "navy"}[id]}));
    sew();
  });
  let due = 0; $("#words").addEventListener("input", e => { o.words = e.target.value; cancelAnimationFrame(due); due = requestAnimationFrame(sew); });
  document.querySelectorAll("[name=under]").forEach(r => r.addEventListener("change", () => { hoop.dataset.cloth = r.value; }));
})();

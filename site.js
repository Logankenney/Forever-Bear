"use strict";
(() => {
  const $ = s => document.querySelector(s), cfg = window.FOREVER_BEAR || {}, M = window.Maker;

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

  // ---- the plan, and the request ----------------------------------------------------------------------------------
  const form = $("#form"), f = form.elements, say = $("#form-say"), send = $("#send"), still = $("#plan-pic");
  const ready = /^https:\/\//.test(cfg.intakeEndpoint || "") && cfg.requestsOpen === true;
  if (ready) { $("#open-note").textContent = "We are welcoming our first twenty families now"; $("#request-note").textContent = "Sending this is not an order and there is nothing to pay. We answer by hand, usually with a question or two"; f.name.required = f.email.required = true; }
  else { send.textContent = "Save my plan"; document.querySelectorAll(".when-open").forEach(e => { e.hidden = true; }); }
  if (cfg.contactEmail) { const a = document.createElement("a"); a.href = "mailto:" + cfg.contactEmail; a.textContent = cfg.contactEmail; $("#mail").append(a); }
  // their bear stands beside the form, and is drawn again only when it comes into view
  let stale = true, near = false; const snap = () => { if (!near || !stale || !M.doll) return; stale = false; const c = M.doll.picture(640, 730, -.3); still.src = c.toDataURL("image/jpeg", .88); still.alt = $("#doll").getAttribute("aria-label"); };
  new IntersectionObserver(([e]) => { near = e.isIntersecting; snap(); }, {rootMargin: "200px"}).observe(still); M.onchange(() => { stale = true; setTimeout(snap, 700); }); M.ready.then(snap);
  const answer = (words, bad) => { say.textContent = words; say.className = "wide" + (bad ? " bad" : ""); };
  const request = () => ({   // the same fields the workshop reads
    kind: "forever-bear-request", version: 2, sent: new Date().toISOString(), founding: true, adult: f.adult.checked, terms: false, ...M.fields(),
    family: {name: f.name.value.trim(), email: f.email.value.trim(), for_person: f.for_person.value.trim(), notes: (f.blanket.checked ? "Hoping for a blanket when they are ready. " : "") + f.notes.value.trim()},
    garments: [...new Set([...M.ownUsed(), ...f.garments.value.split("\n").map(x => x.trim()).filter(Boolean)])].slice(0, 20).map(name => ({name}))});
  form.addEventListener("submit", async e => {
    e.preventDefault();
    const bad = [...form.querySelectorAll("[required]")].filter(x => { const no = !x.checkValidity(); x.setAttribute("aria-invalid", no); return no; });
    if (bad.length) { answer(bad[0] === f.adult ? "Please confirm this is a keepsake for an adult" : bad[0] === f.email ? "Please check your email address, so we can answer you" : "Please tell us your name", true); bad[0].focus(); return; }
    send.disabled = true;
    try {
      if (ready) { const r = await fetch(cfg.intakeEndpoint, {method: "POST", headers: {"Content-Type": "application/json"}, body: JSON.stringify(request())}); if (!r.ok) throw 0; form.reset(); answer("Thank you. Your request reached us, and a person will write back"); }
      else { M.save(new Blob([await M.plan(request())], {type: "text/html"}), "our-bear-plan.html"); answer("Saved to your device. Open it any time to look at it, print it or share it. Nothing was sent to us"); }
    } catch { answer(ready ? "Your request did not go through. Nothing was lost: please press Send again in a moment" : "The plan could not be saved. Please try once more", true); }
    send.disabled = false;
  });
  const back = $("#plan-file"); document.querySelectorAll(".open-plan").forEach(b => b.addEventListener("click", () => { back.value = ""; back.click(); }));
  back.addEventListener("change", async () => { const file = back.files[0]; if (!file) return;
    try { await M.ready; const d = await M.open(await file.text()), fam = d && d.family || {}; if (d) { for (const k of ["name", "email", "for_person", "notes"]) f[k].value = String(fam[k] || "").replace(/^Hoping for a blanket when they are ready\. /, () => { f.blanket.checked = true; return ""; }); const mine = M.ownUsed(); f.garments.value = (d.garments || []).map(x => String(x.name)).filter(x => !mine.includes(x)).join("\n"); } $("#top").scrollIntoView(); }
    catch { $("#maker-say").textContent = "This does not look like a saved bear plan. Choose the file named our-bear-plan.html"; } });
})();

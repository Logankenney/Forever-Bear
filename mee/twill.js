// Twill, the Mee agent of Forever Bear (keepsake bears and blankets sewn from a loved one's clothes; vMia: virtual micro
//   interactive agent). Rev 1, 2026-12-27: a real teddy bear (Logan 2026-12-27, Claude project "Forever Bear": "create a teddy
//   Mee"). Rev 0 (2026-12-26) was a small person in a hood with bear ears. Name and colour lane are still waiting on Logan.
//   Logan 2026-12-26 12:18Z (Claude project "Forever Bear"): "It's a stuffed animal and blankets made out of deceased loved
//   ones clothes" (PA:NEW, the Mee field left blank, so proposed). Twill looks after the clothes: it counts them in, shows
//   the family the cutting plan and says where each piece is.
// Built on Wade's rig (docs/Mee Agents/Wade/wade.js, Ticker's and Rova's rig before it): the same body, arms, strands and
//   bubble; the travel props are left out and two sewing ones added. Born with no antenna (house standard, Logan 2026-12-02
//   05:20Z: "eliminate all antennae from all Mee agents"). Says it is an AI by the "TWILL · AI agent" badge.
// What is Twill's own: colour lane soft sage #93c795 on a deep sewing-room green #0d160f, a worn denim coat #33476a (hue 122:
//   no free 40-degree lane is left; it sits in the widest gap, 30 degrees from Ferra, 28 from Doxie and 34 from Ticker, listed
//   as known overlaps for Logan); head shape a teddy bear's own head sewn from four garments (chambray, striped shirt, flannel,
//   cream cotton), two round ears, button eyes, a stitched nose, paws with pads and no fingers; bubble icon a heart patch that is stitched on, then a tick. It moves slowly: no bursts, no sparkle rush.
//
// MeeTwill.draw(ctx, t, a, opts)   local space: feet at 0,0, head centre 0,-124. t = seconds, a = alpha.
//   opts.coat   default MeeTwill.coats.fb (the coat in Forever Bear's colours)
//   opts.left / opts.right   the poses of the rig ('down' 'wave' 'point' 'thumb' 'log' 'hold' 'stitch')
//   opts.light true draws the outlines in navy, for a pale page.   opts.still true holds one quiet frame (reduced motion)
//   opts.bubble false hides the speech bubble.   opts.load 0..1, how much it is processing (live strands)
(function (root) {
  // orchid is the lane key of the rig (accentKey): here soft sage #93c795. The cloth colours are Twill's own
  var C = { paper: '240,240,232', white: '250,250,244', chambray: '128,158,200', orchid: '147,199,149', orchidHi: '212,238,210', slate: '244,246,240', sky: '142,170,208', coral: '232,132,120',
            amber: '222,184,112', green: '147,226,160', blush: '232,164,150', ink: '9,16,11', deep: '15,27,19', leather: '110,84,62',
            denim: '70,98,142', plaid: '158,62,58', plaidLine: '58,30,34', cream: '226,214,188', stripe: '118,146,176', hair: '94,68,50' };
  var COATS = {
    fb: { name: 'Forever Bear colours', fill: '51,71,106', trim: '147,199,149', badge: true },
    white: { name: 'White coat (record only)', fill: '30,40,36', trim: '236,244,240', badge: false },
    badge: { name: 'White coat + badge (record only)', fill: '30,40,36', trim: '236,244,240', badge: true }
  };
  function rgba(c, a) { return 'rgba(' + c + ',' + a + ')'; }
  function sk(ctx, col, a, w) { ctx.strokeStyle = rgba(col, a); ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.stroke(); }
  function fl(ctx, col, a) { ctx.fillStyle = rgba(col, a); ctx.fill(); }
  function ease(t0, dur, t) { var v = Math.max(0, Math.min(1, (t - t0) / dur)); return v * v * (3 - 2 * v); }
  function pop(x) { x = Math.max(0, Math.min(1, x)); return x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; }
  function star(ctx, x, y, r, col, a) { ctx.beginPath(); ctx.moveTo(x, y - r); ctx.quadraticCurveTo(x, y, x + r, y); ctx.quadraticCurveTo(x, y, x, y + r); ctx.quadraticCurveTo(x, y, x - r, y); ctx.quadraticCurveTo(x, y, x, y - r); fl(ctx, col, a); }
  function rr(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.lineTo(x + w - r, y); ctx.quadraticCurveTo(x + w, y, x + w, y + r); ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h); ctx.lineTo(x + r, y + h); ctx.quadraticCurveTo(x, y + h, x, y + h - r); ctx.lineTo(x, y + r); ctx.quadraticCurveTo(x, y, x + r, y); ctx.closePath(); }
  // a row of stitches along the current path
  function stitch(ctx, a, w) { ctx.setLineDash([3.2, 2.8]); sk(ctx, C.paper, a, w || 1.3); ctx.setLineDash([]); }
  // the Forever Bear mark, small: a bear's head with one round ear and one patched ear
  function logo(ctx, x, y, s, a) {
    [-1, 1].forEach(function (d) { ctx.beginPath(); ctx.arc(x + d * s * .8, y - s * .75, s * .48, 0, 6.283); fl(ctx, d < 0 ? C.orchid : C.sky, a); });
    ctx.beginPath(); ctx.arc(x, y, s * 1.05, 0, 6.283); fl(ctx, C.orchid, a); sk(ctx, C.paper, a, Math.max(.5, s * .16));
    ctx.beginPath(); ctx.ellipse(x, y + s * .32, s * .46, s * .34, 0, 0, 6.283); fl(ctx, C.paper, a);
    ctx.beginPath(); ctx.arc(x, y + s * .2, Math.max(.4, s * .15), 0, 6.283); fl(ctx, C.deep, a); }
  function heartPath(ctx, r) { ctx.beginPath(); ctx.moveTo(0, r * .9); ctx.bezierCurveTo(-r * 1.5, -r * .1, -r * .85, -r * 1.15, 0, -r * .42); ctx.bezierCurveTo(r * .85, -r * 1.15, r * 1.5, -r * .1, 0, r * .9); ctx.closePath(); }
  // the bubble icon: a heart patch laid down, then stitched on all the way round; `u` 0..1
  function heart(ctx, x, y, r, a, u, col) { ctx.save(); ctx.translate(x, y); heartPath(ctx, r); fl(ctx, col, a * Math.min(1, u * 2));
    ctx.save(); ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, r * 2, -1.57, -1.57 + 6.283 * Math.max(.001, Math.min(1, u))); ctx.closePath(); ctx.clip();
    heartPath(ctx, r * .78); stitch(ctx, a, 1.6); ctx.restore(); ctx.restore(); }
  // a small finished bear, held up: plaid body, denim ear and paw, a sage heart
  function bear(ctx, x, y, s, a, t) { ctx.save(); ctx.translate(x, y); ctx.rotate(Math.sin(t * 1.2) * .05); ctx.scale(s, s);
    [[-6, 11, C.plaid], [6, 11, C.denim]].forEach(function (p) { ctx.beginPath(); ctx.ellipse(p[0], p[1], 5, 4.4, 0, 0, 6.283); fl(ctx, p[2], a); sk(ctx, C.paper, a, 1.2); });
    [[-10, 1, .5, C.denim], [10, 1, -.5, C.plaid]].forEach(function (p) { ctx.beginPath(); ctx.ellipse(p[0], p[1], 3.6, 6, p[2], 0, 6.283); fl(ctx, p[3], a); sk(ctx, C.paper, a, 1.2); });
    ctx.beginPath(); ctx.ellipse(0, 3, 9, 10, 0, 0, 6.283); fl(ctx, C.plaid, a); sk(ctx, C.paper, a, 1.3);
    [[-7, -19, C.plaid], [7, -19, C.denim]].forEach(function (p) { ctx.beginPath(); ctx.arc(p[0], p[1], 4, 0, 6.283); fl(ctx, p[2], a); sk(ctx, C.paper, a, 1.2); });
    ctx.beginPath(); ctx.arc(0, -13, 9, 0, 6.283); fl(ctx, C.cream, a); sk(ctx, C.paper, a, 1.3);
    [-3.4, 3.4].forEach(function (xx) { ctx.beginPath(); ctx.arc(xx, -14.5, 1.2, 0, 6.283); fl(ctx, C.ink, a); });
    ctx.beginPath(); ctx.ellipse(0, -10.6, 1.8, 1.2, 0, 0, 6.283); fl(ctx, C.leather, a);
    ctx.translate(0, 3); heartPath(ctx, 4); fl(ctx, C.orchid, a); ctx.restore(); }
  // a needle drawing a line of stitches through a square of cloth
  function sewing(ctx, x, y, w, a, t) { ctx.save(); ctx.translate(x, y); var c = (t % 4) / 4, h = w * .62, n = Math.min(1, c / .8), nx = -w * .38 + w * .76 * n, ny = Math.sin(t * 6) * 2.4 * (n < 1 ? 1 : 0);
    rr(ctx, -w / 2, -h / 2, w, h, 4); fl(ctx, C.denim, a); sk(ctx, C.paper, a, 1.6);
    rr(ctx, -w * .42, -h * .3, w * .84, h * .3, 2); fl(ctx, C.plaid, a);
    ctx.beginPath(); ctx.moveTo(-w * .38, 0); ctx.lineTo(nx, 0); stitch(ctx, a, 1.8);
    ctx.beginPath(); ctx.moveTo(nx, ny); ctx.lineTo(nx + 13, ny - 9); sk(ctx, C.slate, a, 1.7);
    ctx.beginPath(); ctx.moveTo(nx + 13, ny - 9); ctx.quadraticCurveTo(nx + 4, -h * .9, -w * .2, -h * .62); sk(ctx, C.orchid, a * .9, 1.1); ctx.restore(); }
  // the spool it carries at rest
  function spool(ctx, x, y, a) { ctx.save(); ctx.translate(x, y); rr(ctx, -5, -6, 10, 12, 1.5); fl(ctx, C.orchid, a);
    [-3, 0, 3].forEach(function (yy) { ctx.beginPath(); ctx.moveTo(-5, yy); ctx.lineTo(5, yy - 1); sk(ctx, C.deep, a * .45, .8); });
    [-7.5, 7.5].forEach(function (yy) { rr(ctx, -7, yy - 1.8, 14, 3.6, 1.4); fl(ctx, C.leather, a); sk(ctx, C.paper, a * .8, .9); }); ctx.restore(); }
  function tick(ctx, x, y, r, a, col) { ctx.beginPath(); ctx.arc(x, y, r, 0, 6.283); fl(ctx, C.deep, a); sk(ctx, col, a, 2.2);
    ctx.beginPath(); ctx.moveTo(x - r * .45, y + r * .02); ctx.lineTo(x - r * .1, y + r * .38); ctx.lineTo(x + r * .5, y - r * .36); sk(ctx, col, a, 2.6); }
  // the order book, open: the newest garment is written in as you watch and ticked
  function journal(ctx, x, y, w, a, t) { ctx.save(); ctx.translate(x, y); var h = w * .62, c = (t % 2.4) / 2.4;
    [-1, 1].forEach(function (s) { ctx.beginPath(); ctx.moveTo(0, -h / 2 + 2); ctx.quadraticCurveTo(s * w * .25, -h / 2 - 3, s * w / 2, -h / 2); ctx.lineTo(s * w / 2, h / 2);
      ctx.quadraticCurveTo(s * w * .25, h / 2 - 3, 0, h / 2 + 2); ctx.closePath(); fl(ctx, C.deep, a * .96); sk(ctx, C.paper, a, 1.6); });
    ctx.beginPath(); ctx.moveTo(0, -h / 2 + 2); ctx.lineTo(0, h / 2 + 2); sk(ctx, C.orchid, a, 1.6);
    [-.25, -.05, .15].forEach(function (yy) { ctx.beginPath(); ctx.moveTo(-w * .42, h * yy); ctx.lineTo(-w * .08, h * yy); sk(ctx, C.paper, a * .55, 1.1); });
    var wr = Math.min(1, c / .6); ctx.beginPath(); ctx.moveTo(w * .08, -h * .2); ctx.lineTo(w * (.08 + .32 * wr), -h * .2); sk(ctx, C.orchid, a, 1.6);
    [.0, .2].forEach(function (yy) { ctx.beginPath(); ctx.moveTo(w * .08, h * yy); ctx.lineTo(w * .4, h * yy); sk(ctx, C.paper, a * .45, 1.1); });
    if (c > .62) tick(ctx, w * .3, h * .32, w * .1 * pop((c - .62) / .15), a, C.green);
    ctx.restore(); }

  // --- the live threads (Albert Rev 1.2 protocol) -------------------------------------------------------------------
  // Each strand is a running stitch that leaves the edge of the head, arcs, pulses in length and fades at its tip; load (0..1)
  // adds routes, lengthens and speeds them and sends bright packets along them. At load 0 only five short quiet ones show.
  var FIL = (function () { var out = [], seed = 57; function r() { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; }
    for (var i = 0; i < 22; i++) out.push({ g: Math.PI * (1.12 + .76 * r()), len: 14 + 14 * r(), sp: 1.1 + 1.5 * r(), ph: r() * 6.283, curl: (r() - .5) * 1.6, k: r() });
    [1.14, 1.28, 1.4, 1.62, 1.8].forEach(function (g, j) { out[j].g = Math.PI * g; out[j].k = j / 60; });
    return out.sort(function (x, y) { return x.k - y.k; }); })();
  function threads(ctx, a, t, load) {
    var n = Math.round(5 + 17 * load), fast = 1 + 2.2 * load;
    for (var i = 0; i < n && i < FIL.length; i++) { var f = FIL[i];
      var grow = i < 5 ? 1 : Math.min(1, (load * 17 - (i - 5)) * 1.5); if (grow <= 0) continue;
      if (Math.abs(f.g - Math.PI * 1.5) < .1) continue;   // none straight up from the crown
      var pulse = .5 + .5 * Math.sin(t * f.sp * fast + f.ph), L = f.len * (.7 + .3 * pulse) * (1 + 1.2 * load) * grow;
      var r0 = 60 + 2 * Math.abs(Math.sin(f.g * 3)), g2 = f.g + f.curl * .14 * Math.sin(t * .9 * fast + f.ph);
      var bx = Math.cos(f.g) * r0, by = -132 + Math.sin(f.g) * r0, ex = Math.cos(g2) * (r0 + L), ey = -132 + Math.sin(g2) * (r0 + L);
      var ux = -(ey - by), uy = ex - bx, ul = Math.sqrt(ux * ux + uy * uy) || 1; ux /= ul; uy /= ul;
      var P = []; for (var q = 0; q <= 14; q++) { var u = q / 14, w = Math.sin(u * 4 - t * 2 * fast + f.ph) * L * .08 * u;
        P.push([bx + (ex - bx) * u + ux * w, by + (ey - by) * u + uy * w]); }
      var col = i % 4 === 3 ? C.sky : C.orchid, gr = ctx.createLinearGradient(bx, by, ex, ey);
      gr.addColorStop(0, rgba(col, a * (i < 5 ? .95 : .8))); gr.addColorStop(.6, rgba(col, a * (.45 + .35 * load))); gr.addColorStop(1, rgba(col, 0));
      ctx.setLineDash([4, 3]); ctx.lineDashOffset = -t * 12 * fast;
      ctx.beginPath(); P.forEach(function (p, k) { if (k) ctx.lineTo(p[0], p[1]); else ctx.moveTo(p[0], p[1]); });
      ctx.strokeStyle = gr; ctx.lineWidth = 2.1; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.stroke();
      ctx.setLineDash([]); ctx.lineDashOffset = 0;
      if (load > .15 && (i % 2 === 0 || load > .6)) { var v = (t * (.7 + f.sp * .3) * fast + f.k * 5) % 1, pp = P[Math.min(14, Math.floor(v * 14))];
        ctx.beginPath(); ctx.arc(pp[0], pp[1], 1.7, 0, 6.283); fl(ctx, C.orchidHi, a * (1 - v) * Math.min(1, load * 2)); }
    }
  }
  // --- the bear's head, sewn from four garments (its head shape) -------------------------------------------------------------
  function headPath(ctx) { ctx.beginPath(); ctx.moveTo(0, -169); ctx.bezierCurveTo(34, -169, 55, -148, 55, -121); ctx.bezierCurveTo(55, -94, 34, -79, 0, -79);
    ctx.bezierCurveTo(-34, -79, -55, -94, -55, -121); ctx.bezierCurveTo(-55, -148, -34, -169, 0, -169); ctx.closePath(); }
  function checks(ctx, a, x0, x1) { [[C.plaidLine, 0, 4], [C.cream, 5, 1]].forEach(function (k) { ctx.beginPath();
      for (var x = x0; x <= x1; x += 13) { ctx.moveTo(x + k[1], -205); ctx.lineTo(x + k[1], -105); } for (var y = -203; y <= -108; y += 13) { ctx.moveTo(x0, y + k[1]); ctx.lineTo(x1, y + k[1]); }
      ctx.strokeStyle = rgba(k[0], a * (k[2] > 2 ? .5 : .45)); ctx.lineWidth = k[2]; ctx.lineCap = 'butt'; ctx.stroke(); }); }
  function ears(ctx, a) { [-1, 1].forEach(function (s) { var x = 39 * s, y = -159;
      ctx.beginPath(); ctx.arc(x, y, 19, 0, 6.283); fl(ctx, s < 0 ? C.plaid : C.denim, a);
      if (s < 0) { ctx.save(); ctx.beginPath(); ctx.arc(x, y, 19, 0, 6.283); ctx.clip(); checks(ctx, a, -60, -18); ctx.restore(); }
      ctx.beginPath(); ctx.arc(x, y, 19, 0, 6.283); sk(ctx, C.paper, a, 3);
      ctx.beginPath(); ctx.arc(x, y + 1, 10.5, 0, 6.283); fl(ctx, s < 0 ? C.cream : C.orchid, a); ctx.beginPath(); ctx.arc(x, y + 1, 10.5, 0, 6.283); stitch(ctx, a * .6, 1.1); }); }
  function head(ctx, a) {
    headPath(ctx); fl(ctx, C.chambray, a);                                                                                     // left cheek, chambray
    ctx.save(); headPath(ctx); ctx.clip();
    ctx.save(); ctx.beginPath(); ctx.moveTo(15, -175); ctx.quadraticCurveTo(9, -130, 16, -76); ctx.lineTo(62, -76); ctx.lineTo(62, -175); ctx.closePath(); fl(ctx, C.orchid, a); ctx.clip();   // right cheek, a sage corduroy
    for (var x = 12; x < 62; x += 4.5) { ctx.beginPath(); ctx.moveTo(x, -175); ctx.lineTo(x, -76); sk(ctx, '104,156,108', a * .7, 1.1); } ctx.restore();
    ctx.save(); ctx.beginPath(); ctx.moveTo(-15, -175); ctx.quadraticCurveTo(-9, -130, -16, -76); ctx.lineTo(16, -76); ctx.quadraticCurveTo(9, -130, 15, -175); ctx.closePath(); fl(ctx, C.cream, a); ctx.clip();   // the gusset, a striped shirt
    [-12, -6, 0, 6, 12].forEach(function (x) { ctx.beginPath(); ctx.moveTo(x, -175); ctx.lineTo(x, -76); sk(ctx, C.stripe, a * .8, 1.2); }); ctx.restore();
    ctx.save(); ctx.beginPath(); ctx.moveTo(-60, -136); ctx.lineTo(-40, -172); ctx.lineTo(-70, -180); ctx.closePath(); fl(ctx, C.plaid, a); ctx.restore();   // a flannel mend by the ear
    ctx.beginPath(); ctx.moveTo(-56, -141); ctx.lineTo(-39, -171); stitch(ctx, a, 1.6);
    [-1, 1].forEach(function (s) { ctx.beginPath(); ctx.moveTo(15 * s, -175); ctx.quadraticCurveTo(9 * s, -130, 16 * s, -76); ctx.setLineDash([3.6, 3]); sk(ctx, C.white, a, 2); ctx.setLineDash([]); });
    ctx.restore();
    headPath(ctx); sk(ctx, C.paper, a, 3); }
  function face(ctx, a, blink) {
    ctx.beginPath(); ctx.ellipse(0, -99, 21, 16.5, 0, 0, 6.283); fl(ctx, '246,238,218', a); sk(ctx, C.deep, a * .35, 1.2);           // muzzle
    ctx.beginPath(); ctx.ellipse(0, -99, 18.4, 14, 0, 0, 6.283); ctx.setLineDash([3, 2.6]); sk(ctx, C.leather, a * .55, 1.1); ctx.setLineDash([]);
    [-1, 1].forEach(function (s) { var ex = 24 * s, ey = -122;
      if (blink) { ctx.beginPath(); ctx.moveTo(ex - 7, ey); ctx.quadraticCurveTo(ex, ey + 6, ex + 7, ey); sk(ctx, C.ink, a, 3); }
      else { ctx.beginPath(); ctx.arc(ex, ey, 8, 0, 6.283); fl(ctx, C.ink, a); ctx.beginPath(); ctx.arc(ex, ey, 5.8, 0, 6.283); sk(ctx, C.slate, a * .28, 1);   // shirt button eyes
        ctx.beginPath(); ctx.arc(ex - 2.6, ey - 3, 2.6, 0, 6.283); fl(ctx, C.white, a); ctx.beginPath(); ctx.arc(ex + 2.6, ey + 2.8, 1.2, 0, 6.283); fl(ctx, C.white, a * .8); }
      ctx.beginPath(); ctx.moveTo(ex - 6 * s, ey - 14); ctx.quadraticCurveTo(ex + 1 * s, ey - 17, ex + 7 * s, ey - 13); sk(ctx, C.ink, a * .7, 2.2);
      ctx.beginPath(); ctx.ellipse(38 * s, -104, 6.5, 4, 0, 0, 6.283); fl(ctx, C.coral, a * .38); });
    ctx.beginPath(); ctx.moveTo(-7.5, -109); ctx.quadraticCurveTo(0, -112.5, 7.5, -109); ctx.quadraticCurveTo(5.5, -102, 0, -100.5); ctx.quadraticCurveTo(-5.5, -102, -7.5, -109); ctx.closePath(); fl(ctx, '62,42,36', a);
    ctx.beginPath(); [-4, -1.3, 1.3, 4].forEach(function (x) { ctx.moveTo(x, -109.6); ctx.lineTo(x * .6, -103.2); }); sk(ctx, '122,92,76', a * .8, .8);        // satin stitches
    ctx.beginPath(); ctx.moveTo(0, -100.5); ctx.lineTo(0, -95.5); ctx.moveTo(-8, -95.5); ctx.quadraticCurveTo(-4.5, -90, 0, -95.5); ctx.quadraticCurveTo(4.5, -90, 8, -95.5); sk(ctx, '62,42,36', a, 2); }
  // a foot seen sole on: its cloth and its pad
  function foot(ctx, s, a) { ctx.save(); ctx.translate(16 * s, -11); ctx.rotate(.14 * s);
    ctx.beginPath(); ctx.ellipse(0, 0, 13.5, 12, 0, 0, 6.283); fl(ctx, s < 0 ? C.denim : C.plaid, a); if (s > 0) { ctx.save(); ctx.beginPath(); ctx.ellipse(0, 0, 13.5, 12, 0, 0, 6.283); ctx.clip(); ctx.translate(0, 160); checks(ctx, a, -16, 16); ctx.restore(); }
    ctx.beginPath(); ctx.ellipse(0, 0, 13.5, 12, 0, 0, 6.283); sk(ctx, C.paper, a, 3);
    ctx.beginPath(); ctx.ellipse(0, 1.2, 8, 7, 0, 0, 6.283); fl(ctx, C.cream, a); ctx.beginPath(); ctx.ellipse(0, 1.2, 6.4, 5.4, 0, 0, 6.283); ctx.setLineDash([2.4, 2.2]); sk(ctx, C.leather, a * .6, 1); ctx.setLineDash([]); ctx.restore(); }
  // --- the Mee agent coat (README 3a), in Forever Bear's colours: worn denim ---
  function coatBody(ctx, a, t, coat) {
    var f = coat.fill, tr = coat.trim;
    ctx.beginPath(); ctx.moveTo(-19, -84); ctx.bezierCurveTo(-36, -66, -43, -42, -37, -21); ctx.quadraticCurveTo(0, -12, 37, -21);
    ctx.bezierCurveTo(43, -42, 36, -66, 19, -84); ctx.closePath(); fl(ctx, f, a); sk(ctx, C.paper, a, 3);
    ctx.beginPath(); ctx.moveTo(-8, -81); ctx.lineTo(0, -56); ctx.lineTo(8, -81); ctx.closePath(); fl(ctx, C.deep, a);
    ctx.beginPath(); ctx.moveTo(-6, -80); ctx.lineTo(0, -73); ctx.lineTo(6, -80); sk(ctx, C.paper, a, 2);
    ctx.beginPath(); ctx.moveTo(0, -73); ctx.lineTo(-2.4, -68); ctx.lineTo(0, -59); ctx.lineTo(2.4, -68); ctx.closePath(); fl(ctx, C.orchid, a * .95);
    [-1, 1].forEach(function (s) { ctx.beginPath(); ctx.moveTo(9 * s, -82); ctx.lineTo(18 * s, -78); ctx.lineTo(15 * s, -71); ctx.lineTo(19 * s, -69);
      ctx.lineTo(2 * s, -50); sk(ctx, tr, a, 2.4); });
    ctx.beginPath(); ctx.moveTo(2, -50); ctx.lineTo(3, -19); sk(ctx, C.paper, a * .8, 2);
    [-43, -34, -25].forEach(function (y) { ctx.beginPath(); ctx.arc(7, y, 1.9, 0, 6.283); fl(ctx, C.paper, a * .25); sk(ctx, C.paper, a * .9, 1.3); });
    // the parent's mark on the left chest; breast pocket with trim piping, a pencil and a folded handkerchief
    logo(ctx, 16, -64, 3, a);
    ctx.beginPath(); ctx.moveTo(10, -56); ctx.lineTo(23, -56); ctx.lineTo(24, -46); ctx.lineTo(11, -46); ctx.closePath(); sk(ctx, C.paper, a * .7, 1.6);
    ctx.beginPath(); ctx.moveTo(13.5, -55); ctx.lineTo(13, -64); sk(ctx, C.amber, a, 2.2);
    ctx.beginPath(); ctx.moveTo(16.5, -56); ctx.lineTo(17, -62); ctx.lineTo(20, -60.5); ctx.lineTo(23, -62.5); ctx.lineTo(22.5, -56); sk(ctx, C.sky, a * .9, 1.3);
    ctx.beginPath(); ctx.moveTo(10, -56); ctx.lineTo(23, -56); sk(ctx, tr, a, 2);
    [-1, 1].forEach(function (s) { ctx.beginPath(); ctx.moveTo(14 * s, -36); ctx.lineTo(29 * s, -37); sk(ctx, tr, a * .9, 2);
      ctx.beginPath(); ctx.moveTo(14.5 * s, -36); ctx.lineTo(15 * s, -27); ctx.moveTo(29 * s, -37); ctx.lineTo(31 * s, -28); sk(ctx, C.paper, a * .5, 1.4); });
    if (coat.badge) { ctx.save(); ctx.translate(17, -44); ctx.rotate(.04);
      ctx.beginPath(); ctx.moveTo(0, -9); ctx.lineTo(0, -5); sk(ctx, C.paper, a * .8, 1.4);
      ctx.beginPath(); ctx.rect(-13, -5, 27, 12); fl(ctx, C.deep, a); sk(ctx, tr, a, 1.5);
      ctx.beginPath(); ctx.rect(-11, -3, 4.5, 7); fl(ctx, C.paper, a * .25);
      ctx.fillStyle = rgba(C.white, a); ctx.font = '700 3.2px -apple-system, "Segoe UI", Helvetica, Arial, sans-serif'; ctx.textAlign = 'left';
      ctx.fillText('TWILL', -5, 0.6); ctx.font = '500 2.8px -apple-system, "Segoe UI", Helvetica, Arial, sans-serif'; ctx.fillStyle = rgba(C.orchid, a);
      ctx.fillText('AI agent', -5, 4.6); ctx.restore(); }
  }
  // --- arms (Albert Rev 1.1 protocol), each with its own cue in the accent -------------------------
  //   wave     (Hello)          a slow wave, motion arcs and a fading trail of the arm
  //   point    (Look here)      finger lifts, a small star at the fingertip
  //   thumb    (Approved)       thumbs-up, a round tick badge beside it
  //   log      (Counted in)     opens the order book; the newest garment is written in and ticked
  //   hold     (It is finished) holds up a small finished bear
  //   stitch   (Sewing)         a needle draws a line of stitches through cloth
  var POSES = { down: [14, 6], wave: [96, 142], point: [96, 160], thumb: [30, 112], log: [44, 84], hold: [58, 108], stitch: [46, 92] };
  function dir(deg, s) { var r = deg * Math.PI / 180; return [s * Math.sin(r), Math.cos(r)]; }
  function angles(pose, t) {
    var p = POSES[pose] || POSES.down, up = p[0], fo = p[1];
    if (pose === 'wave') { up += 4 * Math.sin(t * 4); fo += 26 * Math.sin(t * 4); }
    if (pose === 'point') { var k = Math.pow(Math.max(0, Math.sin(t * 4)), 3); up += 8 * k; fo += 10 * k; }
    if (pose === 'thumb') { var b = pop((t % 1.6) / .35); up += 10 * (1 - b); fo -= 18 * (1 - b); }
    if (pose === 'log') { fo += 4 * Math.sin(t * 2.2); }
    return [up, fo];
  }
  function geom(s, pose, t) {
    var g = angles(pose, t), sh = [17 * s, -76], d1 = dir(g[0], s), d2 = dir(g[1], s);
    var el = [sh[0] + d1[0] * 17, sh[1] + d1[1] * 17], wr = [el[0] + d2[0] * 15, el[1] + d2[1] * 15];
    return { sh: sh, el: el, wr: wr, d1: d1, d2: d2 };
  }
  function hand(ctx, kind, x, y, d, s, a, t, alert) {
    var n = [-d[1], d[0]], ang = Math.atan2(d[1], d[0]);
    ctx.save(); ctx.translate(x, y);
    function paw() { ctx.beginPath(); ctx.arc(0, 0, 8.6, 0, 6.283); fl(ctx, s < 0 ? C.plaid : C.chambray, a); sk(ctx, C.paper, a, 2.6); }
    function pad() { ctx.beginPath(); ctx.ellipse(d[0] * -.6, d[1] * -.6, 4.4, 4, 0, 0, 6.283); fl(ctx, C.cream, a);
      [-.62, 0, .62].forEach(function (g) { ctx.beginPath(); ctx.arc(Math.cos(ang + g) * 5.9, Math.sin(ang + g) * 5.9, 1.4, 0, 6.283); fl(ctx, C.cream, a); }); }
    if (kind === 'wave') { paw(); pad(); var sw = Math.cos(t * 4);
      [0, 1, 2].forEach(function (q) { ctx.beginPath(); ctx.arc(0, 0, 15 + q * 5, ang - .7, ang + .7); sk(ctx, C.orchid, a * (.85 - q * .25) * Math.abs(sw), 2.2 - q * .4); });
    } else {
      if (kind === 'log') journal(ctx, d[0] * 12 + 10 * s, d[1] * 12 - 16, 40, a, t);
      if (kind === 'hold') bear(ctx, d[0] * 16 + 6 * s, d[1] * 16 - 10, 1.25, a, t);
      if (kind === 'stitch') sewing(ctx, d[0] * 14 + 12 * s, d[1] * 14 - 12, 46, a, t);
      if (kind === 'rest' && s < 0) spool(ctx, d[0] * 6, d[1] * 6 + 9, a);
      paw();
      if (kind === 'point') { pad(); var k2 = Math.pow(Math.max(0, Math.sin(t * 4)), 3), tipx = d[0] * 21, tipy = d[1] * 21;
        for (var r = 0; r < 8; r++) { var gg = r * Math.PI / 4 + .2; ctx.beginPath(); ctx.moveTo(tipx + Math.cos(gg) * (5 + 3 * k2), tipy + Math.sin(gg) * (5 + 3 * k2));
          ctx.lineTo(tipx + Math.cos(gg) * (8 + 6 * k2), tipy + Math.sin(gg) * (8 + 6 * k2)); sk(ctx, alert ? C.coral : C.orchid, a * (.35 + .65 * k2), 2.2); }
        star(ctx, tipx, tipy, 3.5 + 2 * k2, C.paper, a); }
      if (kind === 'thumb') { pad(); var bp = pop(((t % 4) - .15) / .3); if (bp > 0) tick(ctx, 19 * s, -10, 8 * bp, a, C.green); }   // a paw held up and a tick
    }
    ctx.restore();
  }
  function arm(ctx, s, pose, a, t, coat, alert) {
    if (pose === 'wave') [.16, .08].forEach(function (dt, k) { var gh = geom(s, pose, t - dt);
      ctx.beginPath(); ctx.moveTo(gh.sh[0], gh.sh[1]); ctx.lineTo(gh.el[0], gh.el[1]); ctx.lineTo(gh.wr[0] + gh.d2[0] * 5, gh.wr[1] + gh.d2[1] * 5);
      sk(ctx, C.orchid, a * (k ? .3 : .15), 12); });
    var g = geom(s, pose, t), d1 = g.d1, d2 = g.d2, sh = g.sh, el = g.el, wr = g.wr;
    ctx.beginPath(); ctx.moveTo(sh[0], sh[1]); ctx.lineTo(el[0], el[1]); ctx.lineTo(wr[0], wr[1]);
    ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = rgba(C.paper, a); ctx.lineWidth = 18; ctx.stroke();
    ctx.strokeStyle = rgba(coat.fill, a); ctx.lineWidth = 12.2; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(el[0] - d1[0] * 3, el[1] - d1[1] * 3); ctx.lineTo(el[0] + d2[0] * 3, el[1] + d2[1] * 3); sk(ctx, C.paper, a * .35, 1.2);
    var n2 = [-d2[1], d2[0]], cf = [wr[0] - d2[0] * 3.5, wr[1] - d2[1] * 3.5];
    ctx.beginPath(); ctx.moveTo(cf[0] + n2[0] * 6, cf[1] + n2[1] * 6); ctx.lineTo(cf[0] - n2[0] * 6, cf[1] - n2[1] * 6); sk(ctx, coat.trim, a, 2.8);
    if (coat.badge && s < 0) { var pm = [sh[0] + d1[0] * 8, sh[1] + d1[1] * 8]; ctx.beginPath(); ctx.arc(pm[0], pm[1], 4.6, 0, 6.283); fl(ctx, C.deep, a); sk(ctx, coat.trim, a, 1.3);
      logo(ctx, pm[0], pm[1], 2, a); }
    hand(ctx, pose === 'down' ? 'rest' : pose, wr[0] + d2[0] * 4.5, wr[1] + d2[1] * 4.5, d2, s, a, t, alert);
  }

  function mee(ctx, t, a, opts) {
    t = typeof t === 'number' && isFinite(t) && t >= 0 ? t : 0; a = typeof a === 'number' ? Math.max(0, Math.min(1, a)) : 1;
    opts = opts || {}; var coat = (opts.coat && opts.coat.fill) ? opts.coat : COATS.fb, alert = opts.alert === true;
    if (opts.still === true) t = 3.2;
    var right = opts.right || (t > .5 && t < 2.6 ? 'wave' : 'hold'), left = opts.left || 'down';
    var paper = C.paper; if (opts.light === true) C.paper = '29,42,68';
    try { figure(ctx, t, a, opts, coat, alert, left, right); } finally { C.paper = paper; }
  }
  function figure(ctx, t, a, opts, coat, alert, left, right) {
    ctx.save();
    var blink = (t % 3.6) > 3.44 || (t > .2 && t < .34);
    var load = opts.load != null ? Math.max(0, Math.min(1, +opts.load || 0)) : (opts.bubble !== false && t > 1.6 && t < 2.3 ? .8 : .1);
    ctx.beginPath(); ctx.ellipse(0, 3, 36, 6, 0, 0, 6.283); sk(ctx, C.paper, a * .25, 2);
    foot(ctx, -1, a); foot(ctx, 1, a);
    coatBody(ctx, a, t, coat);
    threads(ctx, a, t, load);
    ears(ctx, a);
    head(ctx, a); face(ctx, a, blink);
    arm(ctx, -1, left, a, t, coat, alert); arm(ctx, 1, right, a, t, coat, alert);
    [[-74, -200, 0], [70, -40, 1.3], [-70, -24, 2.1], [74, -196, 3]].forEach(function (p, i) { var tw = Math.max(0, Math.sin(t * 2.6 + p[2]));
      star(ctx, p[0], p[1], 4 + 4 * tw, i % 2 ? C.paper : C.orchid, a * tw); });
    var b = opts.bubble === false ? 0 : ease(1.6, .35, t); if (b > 0) { var dots = t < 2.3; ctx.save(); ctx.translate(96, -236); ctx.scale(b, b);
      ctx.beginPath(); ctx.moveTo(-32, -20); ctx.lineTo(32, -20); ctx.quadraticCurveTo(40, -20, 40, -12); ctx.lineTo(40, 12); ctx.quadraticCurveTo(40, 20, 32, 20); ctx.lineTo(-14, 20); ctx.lineTo(-26, 34); ctx.lineTo(-22, 20); ctx.lineTo(-32, 20); ctx.quadraticCurveTo(-40, 20, -40, 12); ctx.lineTo(-40, -12); ctx.quadraticCurveTo(-40, -20, -32, -20); fl(ctx, C.deep, a * .92); sk(ctx, C.paper, a, 2.5);
      if (dots) { for (var dd = 0; dd < 3; dd++) { ctx.beginPath(); ctx.arc(-12 + dd * 12, 0, 3.2, 0, 6.283); fl(ctx, C.white, a * (.35 + .65 * (Math.floor(t * 6) % 3 === dd))); } }
      else { heart(ctx, -9, -1, 13, a, ease(2.3, 1.1, t), alert ? C.coral : C.orchid); ctx.beginPath(); ctx.moveTo(14, 1); ctx.lineTo(20, 8); ctx.lineTo(31, -8); sk(ctx, alert ? C.coral : C.green, a, 3.5); }
      ctx.restore(); }
    ctx.restore();
  }
  root.MeeTwill = { draw: mee, palette: C, coats: COATS, poses: Object.keys(POSES), accentKey: 'orchid', logo: logo, journal: journal, heart: heart, bear: bear, sewing: sewing, spool: spool, antennaTip: [0, -172] };   // the crown of the head (named for older sheets; nothing is drawn there)
})(this);

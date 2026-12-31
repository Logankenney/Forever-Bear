"use strict";
// Draws words and small pictures as satin stitch: every shape is filled with slanted threads that catch the light.
window.Stitch = (() => {
  const THREADS = {cream: ["Cream", "#f4ead2"], gold: ["Old gold", "#d3a03f"], red: ["Barn red", "#a83a36"], rose: ["Rose", "#d78a99"], green: ["Garden green", "#3f7355"], sky: ["Sky blue", "#7ba6d6"], navy: ["Navy", "#24365c"], charcoal: ["Charcoal", "#33343a"]};
  const LETTERS = {print: ["Print", "700 {}px Averia, Georgia, serif"], script: ["Script", "700 {}px Dancing, cursive"], hand: ["Their handwriting", "700 {}px Caveat, cursive"]};
  // each picture sits in a 100 unit square: [path, thread, slant in degrees]; "" takes the chosen thread
  const petal = (a, r = 24) => { const x = 50 + r * Math.cos(a), y = 46 + r * Math.sin(a); return `M${x - 15} ${y}a15 15 0 1 0 30 0a15 15 0 1 0 -30 0Z`; };
  const PICTURES = {
    none: ["No picture", []],
    heart: ["Heart", [["M50 88C18 62 8 46 12 30C17 10 42 10 50 30C58 10 83 10 88 30C92 46 82 62 50 88Z", "", 35]]],
    daisy: ["Daisy", [...[0, 1, 2, 3, 4, 5].map(k => [petal(k * Math.PI / 3), "", 60 * k + 90]), ["M37 46a13 13 0 1 0 26 0a13 13 0 1 0 -26 0Z", "gold", 20]]],
    bird: ["Bird", [["M8 48C22 30 40 28 56 36C62 22 82 20 88 34L98 40L88 45C86 66 66 78 44 74C34 72 26 66 22 58L4 62Z", "", 20], ["M34 46C44 40 58 44 64 56C52 64 38 60 34 46Z", "cream", 70]]],
    fish: ["Fish", [["M6 50C22 24 58 22 76 46L96 28C92 42 92 58 96 72L76 54C58 78 22 76 6 50Z", "", 65], ["M22 44a4 4 0 1 0 8 0a4 4 0 1 0 -8 0Z", "charcoal", 0]]],
    leaf: ["Leaf", [["M50 6C82 26 86 60 52 82L52 34L48 34L48 82C14 60 18 26 50 6Z", "", 40], ["M47 34H53V96H47Z", "gold", 90]]],
    star: ["Star", [["M50 6L62 38L96 39L69 60L79 93L50 73L21 93L31 60L4 39L38 38Z", "", 30]]],
    note: ["Music note", [["M36 16L82 6V68C82 80 58 82 58 70C58 60 70 58 74 61V28L44 34V80C44 92 18 94 18 82C18 72 32 70 36 73Z", "", 25]]]
  };
  const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const noise = n => { const x = Math.sin(n * 127.1) * 43758.5453; return x - Math.floor(x); };
  // lay: draws the shape in black on a canvas as big as the area. The threads then fill it
  function sew(g, area, lay, color, slant, w) {
    const [L, T, W, H] = area.map(Math.round), c = document.createElement("canvas"); c.width = W; c.height = H;
    const m = c.getContext("2d", {willReadFrequently: true}); m.translate(-L, -T); lay(m);
    const im = m.getImageData(0, 0, W, H), d = im.data, a = new Float32Array(W * H), soft = new Float32Array(W * H), [R, G, B] = rgb(color), t = slant * Math.PI / 180, cx = Math.cos(t), sx = Math.sin(t);
    for (let i = 0; i < a.length; i++) a[i] = d[i * 4 + 3] / 255;
    const r = Math.max(2, Math.round(w * 1.3)), k = 2 * r + 1, tmp = new Float32Array(W * H);   // a soft copy, so the middle of a shape stands higher than its edge
    for (let y = 0; y < H; y++) { let s = 0; for (let x = -r; x < W; x++) { if (x + r < W) s += a[y * W + x + r]; if (x - r - 1 >= 0) s -= a[y * W + x - r - 1]; if (x >= 0) tmp[y * W + x] = s / k; } }
    for (let x = 0; x < W; x++) { let s = 0; for (let y = -r; y < H; y++) { if (y + r < H) s += tmp[(y + r) * W + x]; if (y - r - 1 >= 0) s -= tmp[(y - r - 1) * W + x]; if (y >= 0) soft[y * W + x] = s / k; } }
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const i = y * W + x; if (!a[i]) continue;
      const u = (x * sx + y * cx) / w, n = Math.floor(u), f = u - n, along = x * cx - y * sx, high = soft[i];
      const round = Math.sin(Math.PI * f), slope = (soft[Math.max(0, i - W - 1)] - soft[Math.min(a.length - 1, i + W + 1)]) * -1.1;
      const v = (.58 + .42 * round) * (.8 + .28 * high) * (.93 + .14 * noise(n)) + slope * .35 + .05 * Math.sin(along / w * .7 + n * 2.1), gleam = Math.max(0, high - .62) * round * 46;
      d[i * 4] = R * v + gleam; d[i * 4 + 1] = G * v + gleam; d[i * 4 + 2] = B * v + gleam;
      d[i * 4 + 3] = 255 * Math.min(1, a[i] * (f < .12 && high < .72 ? .55 : 1));
    }
    m.putImageData(im, 0, 0);
    g.save(); g.shadowColor = "rgba(20,16,12,.5)"; g.shadowBlur = w * 1.1; g.shadowOffsetX = w * .35; g.shadowOffsetY = w * .6; g.drawImage(c, L, T); g.restore();
  }
  // o: {words, letters, thread, picture}. box: [x, y, width, height] in canvas pixels
  function draw(canvas, o, box) {
    const g = canvas.getContext("2d"), [X, Y, W, H] = box || [0, 0, canvas.width, canvas.height], color = THREADS[o.thread][1], pic = PICTURES[o.picture || "none"][1], lines = (o.words || "").split("\n").map(x => x.trim()).filter(Boolean).slice(0, 3);
    const w = Math.max(2.2, Math.min(W, H) / 110), ph = pic.length ? (lines.length ? H * .42 : H * .86) : 0, th = H - ph - (ph && lines.length ? H * .05 : 0);
    const px = X + W / 2 - ph / 2, py = Y + (lines.length ? 0 : (H - ph) / 2);
    for (const [path, own, slant] of pic) sew(g, [px - 4, py - 4, ph + 8, ph + 8], m => { m.translate(px, py); m.scale(ph / 100, ph / 100); m.fill(new Path2D(path)); }, own ? THREADS[own][1] : color, slant, w);
    if (!lines.length) return;
    const font = LETTERS[o.letters || "print"][1]; g.save(); g.font = font.replace("{}", 100); const wide = Math.max(...lines.map(l => g.measureText(l).width)); g.restore();
    const size = Math.min(th / lines.length / 1.02, W / wide * 100, H * .46);
    sew(g, [Math.max(0, X - 20), Math.max(0, Y + H - th - 14), W + 40, th + 28], m => { m.font = font.replace("{}", size); m.textAlign = "center"; m.textBaseline = "middle"; m.lineJoin = "round"; m.lineWidth = size * (o.letters === "hand" ? .035 : .02);
      lines.forEach((l, i) => { const y = Y + H - th / 2 + (i - (lines.length - 1) / 2) * size * 1.02; m.fillText(l, X + W / 2, y); m.strokeText(l, X + W / 2, y); }); }, color, 18, w);
  }
  return {THREADS, LETTERS, PICTURES, draw};
})();

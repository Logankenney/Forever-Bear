"use strict";
// Draws a bear in three dimensions, in any cloth. Plain WebGL 2, no library. Models: models/<bear>.bear and models/<bear>-<extra>.bear
window.Doll = (() => {
  const VS = `#version 300 es
layout(location=0) in vec3 p; layout(location=1) in vec2 ae; layout(location=2) in vec3 n; layout(location=3) in vec2 uv;
uniform mat4 M, V, L; out vec3 w, o, N; out vec2 q; out vec4 sh; out float ao, edge, oy;
void main(){ o = p * 409.5875; vec4 a = M * vec4(o, 1.); w = a.xyz; N = mat3(M) * n; oy = n.y; q = uv * 15.99951; ao = ae.x; edge = ae.y; sh = L * a; gl_Position = V * a; }`;
  const COMMON = `#version 300 es
precision highp float; uniform highp sampler2DShadow S; uniform vec3 eye, sun;
float shade(vec4 s, float r){ vec3 c = s.xyz * .5 + .5; c.z -= .0022; float a = 0., k = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) * 6.283;
  for (int i = 0; i < 14; i++){ float t = float(i) * 2.39996 + k, d = sqrt((float(i) + .5) / 14.) * r; a += texture(S, vec3(c.xy + vec2(cos(t), sin(t)) * d, c.z)); } return a / 14.; }
vec3 lin(vec3 c){ return pow(c, vec3(2.2)); }
vec3 show(vec3 c){ c = c * .93; c = c * (1. + c * .16) / (1. + c * .55) * 1.3; return pow(clamp(c, 0., 1.), vec3(1. / 2.2)); }
`;
  const FS = COMMON + `in vec3 w, o, N; in vec2 q; in vec4 sh; in float ao, edge, oy; out vec4 f;
uniform sampler2D T, W; uniform vec4 color; uniform float rough, scale, glow; uniform vec3 rect; uniform int id;
void main(){ vec3 n = normalize(N); if (!gl_FrontFacing) n = -n; vec3 v = normalize(eye - w); vec3 c; float soft = 1.;
  if (color.a > .5) { c = color.rgb; soft = 0.; } else { vec2 u = q * scale; c = lin(texture(T, u).rgb);
    float h = dot(texture(T, u).rgb, vec3(.33)) - dot(texture(T, u, 2.5).rgb, vec3(.33)); vec3 dx = dFdx(w), dy = dFdy(w); vec3 r1 = cross(dy, n), r2 = cross(n, dx); float det = dot(dx, r1);
    vec3 g = sign(det) * (dFdx(h) * r1 + dFdy(h) * r2); n = normalize(abs(det) * n - .55 * g); }
  if (rect.z != 0. && oy * rect.z < -.1 * abs(rect.z)) { vec2 u = (o.xz - rect.xy) / vec2(rect.z, abs(rect.z)) + .5; if (u.x > 0. && u.x < 1. && u.y > 0. && u.y < 1.) { vec4 s = texture(W, vec2(u.x, 1. - u.y)); c = mix(c, lin(s.rgb / max(s.a, .01)), s.a); } }
  float l = dot(n, sun), key = max(0., (l + .18) / 1.18) * mix(1., shade(sh, .006), smoothstep(-.05, .2, l)), nv = max(0., dot(n, v)), a = mix(.28, 1., ao);
  vec3 sky = mix(vec3(.47, .43, .40), vec3(.78, .84, .93), n.z * .5 + .5) * a * .74, fill = vec3(.20, .21, .24) * max(0., dot(n, normalize(vec3(.8, -.55, .2)))) * a;
  vec3 r = c * (key * vec3(1.14, 1.06, .95) * mix(.72, 1., ao) + sky + fill);
  r += soft * pow(1. - nv, 3.5) * (c * .5 + .05) * a * .55;
  if (soft < .5) { vec3 hv = normalize(v + sun); r += pow(max(0., dot(n, hv)), mix(160., 12., rough)) * (1. - rough) * 1.1 * key; }
  r *= 1. - .34 * smoothstep(.45, 1., edge); r = mix(r, r * 1.16 + .05, glow); f = vec4(show(r), 1.); }`;
  const FLOOR = COMMON + `in vec3 w; in vec4 sh; out vec4 f; uniform vec3 blob; uniform float wide; void main(){ float s = 1. - shade(sh, .02); vec2 d = (w.xy - blob.xy) / blob.z; float r = length(d), side = gl_FragCoord.x / wide, a = s * smoothstep(0., .1, side) * smoothstep(1., .84, side) * .30 * smoothstep(2.15, .8, r) + .34 * exp(-r * r * 2.2); f = vec4(vec3(.10, .09, .10) * a, a); }`;
  const ID = `#version 300 es
precision mediump float; uniform int id; out vec4 f; void main(){ f = vec4(float(id) / 255., 0., 0., 1.); }`;
  const NONE = `#version 300 es
precision mediump float; void main(){}`;
  const mul = (a, b) => { const o = new Float32Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) for (let k = 0; k < 4; k++) o[c * 4 + r] += a[k * 4 + r] * b[c * 4 + k]; return o; };
  const sub = (a, b) => a.map((x, i) => x - b[i]), dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], unit = a => { const l = Math.hypot(...a); return a.map(x => x / l); };
  function look(e, t) { const z = unit(sub(e, t)), x = unit(cross([0, 0, 1], z)), y = cross(z, x); return new Float32Array([x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -dot(x, e), -dot(y, e), -dot(z, e), 1]); }
  const lens = (fov, asp, n, f) => { const k = 1 / Math.tan(fov / 2); return new Float32Array([k / asp, 0, 0, 0, 0, k, 0, 0, 0, 0, (f + n) / (n - f), -1, 0, 0, 2 * f * n / (n - f), 0]); };
  const flat = (s, n, f) => new Float32Array([1 / s, 0, 0, 0, 0, 1 / s, 0, 0, 0, 0, -2 / (f - n), 0, 0, 0, -(f + n) / (f - n), 1]);
  const turn = (a, k, x, y, z) => { const c = Math.cos(a) * k, s = Math.sin(a) * k; return new Float32Array([c, s, 0, 0, -s, c, 0, 0, 0, 0, k, 0, x, y, z, 1]); };

  // the parts a family thinks in, made of the pieces the pattern has
  const PARTS = {ears: ["Ears", /^Ear/], brow: ["Forehead", /^Head gusset/], head: ["Sides of the head", /^Head side/], cheeks: ["Cheeks", /^Cheek/], muzzle: ["Muzzle", /^Muzzle/], frontr: ["Left front", /^Body front R/], frontl: ["Right front", /^Body front L/], armr: ["Left arm", /^Arm .*R$/], arml: ["Right arm", /^Arm .*L$/], legr: ["Left leg", /^Leg .*R$/], legl: ["Right leg", /^Leg .*L$/], feet: ["Foot pads", /^Foot/], backl: ["Left back", /^Body back L/], backr: ["Right back", /^Body back R/]};
  // where words can be stitched: the pieces, and a square on them (across, up, size; a size below zero is read from behind).
  // The Sitting Bear shows its foot pads. The other two stand on theirs, so the words go on the front of the foot
  const feet = (x, z, k, pad) => ({left: [pad ? /^Foot pad R/ : /^Leg .*R$/, [-x, z, k]], right: [pad ? /^Foot pad L/ : /^Leg .*L$/, [x, z, k]]}), back = (z, k) => ({back: [/^Body back/, [0, z, -k]]});
  const PLACES = {"sitting-bear": {...feet(116, -176, 70, true), ...back(-62, 145)}, "round-hugger": {...feet(64, -176, 60), ...back(-20, 145)}, "long-legged-bear": {...feet(61, -262, 46), ...back(72, 102)}};
  const IDS = Object.keys(PARTS), SUN = unit([-.5, -.72, .95]);

  class Doll {
    constructor(canvas) {
      this.c = canvas; const g = this.g = canvas.getContext("webgl2", {alpha: true, antialias: true, premultipliedAlpha: true}); if (!g) throw new Error("no WebGL 2");
      const make = fs => { const p = g.createProgram(); for (const [t, s] of [[g.VERTEX_SHADER, VS], [g.FRAGMENT_SHADER, fs]]) { const h = g.createShader(t); g.shaderSource(h, s); g.compileShader(h); g.attachShader(p, h); } g.linkProgram(p); if (!g.getProgramParameter(p, g.LINK_STATUS)) throw new Error(g.getProgramInfoLog(p) || [...g.getAttachedShaders(p)].map(s => g.getShaderInfoLog(s)).join()); const u = {}; for (let i = 0; i < g.getProgramParameter(p, g.ACTIVE_UNIFORMS); i++) { const n = g.getActiveUniform(p, i).name; u[n] = g.getUniformLocation(p, n); } return {p, u}; };
      this.cloth = make(FS); this.floor = make(FLOOR); this.ids = make(ID); this.depth = make(NONE);
      const t = this.shadow = g.createTexture(); this.size = 1536; g.bindTexture(g.TEXTURE_2D, t); g.texStorage2D(g.TEXTURE_2D, 1, g.DEPTH_COMPONENT24, this.size, this.size); for (const [k, v] of [[g.TEXTURE_COMPARE_MODE, g.COMPARE_REF_TO_TEXTURE], [g.TEXTURE_MIN_FILTER, g.LINEAR], [g.TEXTURE_MAG_FILTER, g.LINEAR], [g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE]]) g.texParameteri(g.TEXTURE_2D, k, v);
      this.fb = g.createFramebuffer(); g.bindFramebuffer(g.FRAMEBUFFER, this.fb); g.framebufferTexture2D(g.FRAMEBUFFER, g.DEPTH_ATTACHMENT, g.TEXTURE_2D, t, 0); g.drawBuffers([g.NONE]); g.readBuffer(g.NONE); g.bindFramebuffer(g.FRAMEBUFFER, null);
      const q = this.quad = g.createVertexArray(); g.bindVertexArray(q); const b = g.createBuffer(); g.bindBuffer(g.ARRAY_BUFFER, b); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 0, 1, -1, 0, -1, 1, 0, 1, 1, 0]), g.STATIC_DRAW); g.enableVertexAttribArray(0); g.vertexAttribPointer(0, 3, g.FLOAT, false, 0, 0); g.bindVertexArray(null);
      this.aniso = g.getExtension("EXT_texture_filter_anisotropic"); this.models = new Map(); this.tex = new Map(); this.wear = {}; this.on = []; this.yaw = -.3; this.mini = false; this.glow = ""; this.words = {}; this.bear = null; this.due = 0;
      this.blank = this.upload(null, 1); new ResizeObserver(() => this.draw()).observe(canvas);
    }
    model(name) {
      if (!this.models.has(name)) { const job = (async () => {
        const r = await fetch(`models/${name}.bear`); if (!r.ok) throw new Error(name); const a = await new Response(r.body.pipeThrough(new DecompressionStream("gzip"))).arrayBuffer();
        const g = this.g, hl = new DataView(a).getUint32(0, true), h = JSON.parse(new TextDecoder().decode(new Uint8Array(a, 4, hl))), at = 4 + hl; h.vao = [];
        const vb = g.createBuffer(); g.bindBuffer(g.ARRAY_BUFFER, vb); g.bufferData(g.ARRAY_BUFFER, new Uint8Array(a, at, h.vertices * 16), g.STATIC_DRAW); const ib = g.createBuffer(); g.bindVertexArray(null); g.bindBuffer(g.ELEMENT_ARRAY_BUFFER, ib); g.bufferData(g.ELEMENT_ARRAY_BUFFER, new Uint8Array(a, at + h.vertices * 16, h.indices * 2), g.STATIC_DRAW);
        for (const d of h.draw) { d.vao = g.createVertexArray(); g.bindVertexArray(d.vao); g.bindBuffer(g.ARRAY_BUFFER, vb); g.bindBuffer(g.ELEMENT_ARRAY_BUFFER, ib); const o = d.base * 16; for (let i = 0; i < 4; i++) g.enableVertexAttribArray(i);
          g.vertexAttribPointer(0, 3, g.SHORT, true, 16, o); g.vertexAttribPointer(1, 2, g.UNSIGNED_BYTE, true, 16, o + 6); g.vertexAttribPointer(2, 3, g.BYTE, true, 16, o + 8); g.vertexAttribPointer(3, 2, g.SHORT, true, 16, o + 12); d.part = d.piece ? IDS.findIndex(k => PARTS[k][1].test(d.piece)) : -1; }
        g.bindVertexArray(null); return h; })(); this.models.set(name, job); job.catch(() => this.models.delete(name)); }
      return this.models.get(name);
    }
    upload(src, size) { const g = this.g, t = g.createTexture(); g.bindTexture(g.TEXTURE_2D, t); if (src) { g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, src); g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); } else g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, size, size, 0, g.RGBA, g.UNSIGNED_BYTE, null);
      g.generateMipmap(g.TEXTURE_2D); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.LINEAR_MIPMAP_LINEAR); if (this.aniso) g.texParameterf(g.TEXTURE_2D, this.aniso.TEXTURE_MAX_ANISOTROPY_EXT, 8); return t; }
    fabric(name) { if (!this.tex.has(name)) { const im = new Image(); im.src = `img/fabric/${name}.webp`; const job = im.decode().then(() => { const t = {t: this.upload(im), scale: 1}; this.tex.set(name, t); return t; }); this.tex.set(name, job); job.catch(() => this.tex.delete(name)); } return this.tex.get(name); }
    own(name, canvas) { const g = this.g, t = this.upload(canvas); g.bindTexture(g.TEXTURE_2D, t); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_S, g.MIRRORED_REPEAT); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_T, g.MIRRORED_REPEAT); this.tex.set(name, {t, scale: 1}); }
    // everything the picture needs, then the picture. The last one asked for wins
    async set({bear, wear, extras}) {
      const mine = this.ask = (this.ask || 0) + 1, b = bear || this.name, w = wear || this.wear, e = extras || this.extras || [];
      const [m, ...x] = await Promise.all([this.model(b), ...e.map(k => this.model(`${b}-${k}`))]); await Promise.all([...new Set([...Object.values(w), ...x.flatMap(h => h.draw.map(d => d.tex).filter(Boolean))])].map(k => this.fabric(k)));
      if (mine !== this.ask) return false; this.name = b; this.bear = m; this.wear = {...w}; this.extras = e; this.on = x; this.draw(); return true;
    }
    stitch(place, canvas) { const g = this.g; if (this.words[place]) { g.deleteTexture(this.words[place]); delete this.words[place]; } if (canvas) { const t = this.words[place] = this.upload(canvas); g.bindTexture(g.TEXTURE_2D, t); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE); } this.draw(); }
    draw() { if (!this.due && !this.gone) this.due = requestAnimationFrame(() => { this.due = 0; if (this.gone) return; const r = Math.min(2, devicePixelRatio || 1), w = Math.round(this.c.clientWidth * r), h = Math.round(this.c.clientHeight * r); if (!w || !this.bear) return; if (this.c.width !== w || this.c.height !== h) { this.c.width = w; this.c.height = h; } this.paint(); }); }
    views(yaw) {
      const b = this.bear, H = b.top - b.floor, asp = this.c.width / this.c.height, pair = this.mini, wide = pair ? 1.42 : this.name === "long-legged-bear" ? .8 : .98, fov = .30;
      const need = Math.max(H * 1.2, H * wide / asp) * (this.extras && this.extras.some(x => x.includes("-set-")) ? 1.13 : 1), dist = need / 2 / Math.tan(fov / 2), mid = [0, 0, b.floor + H * .485], eye = [0, -dist * .985, mid[2] + dist * .17], X = pair ? H * .2 : 0;
      this.V = mul(lens(fov, asp, dist - 700, dist + 900), look(eye, mid)); this.eye = eye; const s = mid.map((x, i) => x + SUN[i] * 900); this.L = mul(flat(H * (pair ? .98 : .78), 100, 1900), look(s, mid));
      this.Ms = [turn(yaw, 1, X, 0, 0)]; if (pair) { const k = b.mini; this.Ms.push(turn(yaw + .17, k, X - H * (this.name === "long-legged-bear" ? .56 : .66), -H * .14, b.floor * (1 - k))); } this.pairX = X;
    }
    each(fn) { this.Ms.forEach((M, i) => { for (const d of this.bear.draw) fn(M, d, i); if (!i) for (const h of this.on) for (const d of h.draw) fn(M, d, i); }); }
    paint(yaw = this.yaw) {
      const g = this.g, b = this.bear; this.views(yaw); g.enable(g.DEPTH_TEST); g.disable(g.BLEND); g.disable(g.CULL_FACE);
      const go = (pr, V) => { g.useProgram(pr.p); g.uniformMatrix4fv(pr.u.V, false, V); if (pr.u.L) g.uniformMatrix4fv(pr.u.L, false, this.L); };
      g.bindFramebuffer(g.FRAMEBUFFER, this.fb); g.viewport(0, 0, this.size, this.size); g.clear(g.DEPTH_BUFFER_BIT); go(this.depth, this.L); this.each((M, d) => { g.uniformMatrix4fv(this.depth.u.M, false, M); g.bindVertexArray(d.vao); g.drawElements(g.TRIANGLES, d.count, g.UNSIGNED_SHORT, d.from * 2); });
      g.bindFramebuffer(g.FRAMEBUFFER, null); g.viewport(0, 0, this.c.width, this.c.height); g.clearColor(0, 0, 0, 0); g.clear(g.COLOR_BUFFER_BIT | g.DEPTH_BUFFER_BIT); g.activeTexture(g.TEXTURE2); g.bindTexture(g.TEXTURE_2D, this.shadow);
      const F = this.floor; go(F, this.V); g.uniform1i(F.u.S, 2); g.depthMask(false); g.uniformMatrix4fv(F.u.M, false, new Float32Array([3, 0, 0, 0, 0, 3, 0, 0, 0, 0, 1, 0, 0, 0, b.floor, 1])); g.uniform3f(F.u.blob, this.pairX, 0, (b.top - b.floor) * (this.name === "long-legged-bear" ? .2 : .33)); g.uniform1f(F.u.wide, this.c.width); g.bindVertexArray(this.quad); g.enable(g.BLEND); g.blendFunc(g.ONE, g.ONE_MINUS_SRC_ALPHA); g.drawArrays(g.TRIANGLE_STRIP, 0, 4); g.disable(g.BLEND); g.depthMask(true);
      const C = this.cloth, u = C.u; go(C, this.V); g.uniform1i(u.S, 2); g.uniform1i(u.T, 0); g.uniform1i(u.W, 1); g.uniform3fv(u.eye, this.eye); g.uniform3fv(u.sun, SUN);
      this.each((M, d, mini) => {
        g.uniformMatrix4fv(u.M, false, M); const part = IDS[d.part], name = part ? this.wear[part] : d.tex, t = name && this.tex.get(name); g.activeTexture(g.TEXTURE0); g.bindTexture(g.TEXTURE_2D, t && t.t || this.blank); g.uniform1f(u.scale, (t && t.scale || 1) * (mini ? b.mini : 1));
        const c = d.color || (d.piece === "face" ? [.022, .015, .012] : null); g.uniform4f(u.color, ...(c || [0, 0, 0]), c ? 1 : 0); g.uniform1f(u.rough, d.rough || .55); g.uniform1f(u.glow, part && part === this.glow ? 1 : 0);
        const spots = PLACES[this.name], at = !mini && d.piece && Object.keys(this.words).find(k => spots[k][0].test(d.piece)); g.activeTexture(g.TEXTURE1); g.bindTexture(g.TEXTURE_2D, at ? this.words[at] : this.blank); g.uniform3f(u.rect, ...(at ? spots[at][1] : [0, 0, 0]));
        g.bindVertexArray(d.vao); g.drawElements(g.TRIANGLES, d.count, g.UNSIGNED_SHORT, d.from * 2); });
      g.bindVertexArray(null);
    }
    // which part is at this point of the canvas, in CSS pixels
    pick(x, y) {
      if (!this.bear) return ""; const g = this.g, w = this.c.width, h = this.c.height, k = w / this.c.clientWidth; this.views(this.yaw);
      const fb = g.createFramebuffer(), t = g.createRenderbuffer(), z = g.createRenderbuffer(); g.bindFramebuffer(g.FRAMEBUFFER, fb); g.bindRenderbuffer(g.RENDERBUFFER, t); g.renderbufferStorage(g.RENDERBUFFER, g.RGBA8, w, h); g.framebufferRenderbuffer(g.FRAMEBUFFER, g.COLOR_ATTACHMENT0, g.RENDERBUFFER, t); g.bindRenderbuffer(g.RENDERBUFFER, z); g.renderbufferStorage(g.RENDERBUFFER, g.DEPTH_COMPONENT16, w, h); g.framebufferRenderbuffer(g.FRAMEBUFFER, g.DEPTH_ATTACHMENT, g.RENDERBUFFER, z);
      const px = Math.round(x * k), py = h - 1 - Math.round(y * k); g.viewport(0, 0, w, h); g.enable(g.SCISSOR_TEST); g.scissor(px, py, 1, 1); g.enable(g.DEPTH_TEST); g.disable(g.BLEND); g.clearColor(0, 0, 0, 0); g.clear(g.COLOR_BUFFER_BIT | g.DEPTH_BUFFER_BIT); g.useProgram(this.ids.p); g.uniformMatrix4fv(this.ids.u.V, false, this.V);
      this.each((M, d) => { g.uniformMatrix4fv(this.ids.u.M, false, M); g.uniform1i(this.ids.u.id, d.part >= 0 ? d.part + 1 : d.piece === "face" ? 200 : 201); g.bindVertexArray(d.vao); g.drawElements(g.TRIANGLES, d.count, g.UNSIGNED_SHORT, d.from * 2); });
      const out = new Uint8Array(4); g.readPixels(px, py, 1, 1, g.RGBA, g.UNSIGNED_BYTE, out); g.disable(g.SCISSOR_TEST); g.bindFramebuffer(g.FRAMEBUFFER, null); g.deleteFramebuffer(fb); g.deleteRenderbuffer(t); g.deleteRenderbuffer(z); return IDS[out[0] - 1] || "";
    }
    // a still picture on a plain ground, for the plan
    picture(w, h, yaw) { const c = this.c, [a, b] = [c.width, c.height], glow = this.glow; c.width = w; c.height = h; this.glow = ""; this.paint(yaw); const o = document.createElement("canvas"); o.width = w; o.height = h; const x = o.getContext("2d"), s = x.createLinearGradient(0, 0, 0, h); s.addColorStop(0, "#c9d6e6"); s.addColorStop(1, "#eef3f8"); x.fillStyle = s; x.fillRect(0, 0, w, h); x.drawImage(c, 0, 0); c.width = a; c.height = b; this.glow = glow; this.paint(); return o; }
  }
  return {Doll, PARTS};
})();

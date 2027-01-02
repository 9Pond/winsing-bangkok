// โมเดล 3D ที่ปั้นด้วยโค้ด และเสียง (ยกมาจากเวอร์ชันแรก)
'use strict';
const LIT = new THREE.MeshLambertMaterial({ vertexColors: true }), GLOW = new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide });
const rnd = (a, b) => a + Math.random() * (b - a), pick = a => a[Math.random() * a.length | 0], clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const _c = new THREE.Color();
function Model() {
  const lit = { p: [], n: [], c: [] }, glow = { p: [], n: [], c: [] };
  const put = (g, col, x, y, z, o = {}) => {
    g = g.index ? g.toNonIndexed() : g;
    if (o.top) { // บีบด้านบนให้สอบ
      const a = g.attributes.position;
      for (let i = 0; i < a.count; i++) if (a.getY(i) > 0) a.setXYZ(i, a.getX(i) * o.top[0], a.getY(i), a.getZ(i) * o.top[1] + (o.top[2] || 0));
      g.computeVertexNormals();
    }
    if (o.rx) g.rotateX(o.rx); if (o.rz) g.rotateZ(o.rz); if (o.ry) g.rotateY(o.ry);
    g.translate(x, y, z); if (api.tf) g.applyMatrix4(api.tf);
    const t = o.glow ? glow : lit, P = g.attributes.position.array, N = g.attributes.normal.array;
    _c.set(col);
    for (let i = 0; i < P.length; i += 3) { t.p.push(P[i], P[i + 1], P[i + 2]); t.n.push(N[i], N[i + 1], N[i + 2]); t.c.push(_c.r, _c.g, _c.b); }
    g.dispose();
  };
  const mesh = (t, mat) => {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(t.p, 3));
    if (t.n) g.setAttribute('normal', new THREE.Float32BufferAttribute(t.n, 3));
    if (t.c) g.setAttribute('color', new THREE.Float32BufferAttribute(t.c, 3));
    const m = new THREE.Mesh(g, mat); m.frustumCulled = false; return m;
  };
  const api = {
    tf: null,
    box: (w, h, d, col, x, y, z, o) => put(new THREE.BoxGeometry(w, h, d), col, x, y, z, o),
    cyl: (a, b, h, col, x, y, z, o = {}) => put(new THREE.CylinderGeometry(a, b, h, o.seg || 10), col, x, y, z, o),
    ball: (r, col, x, y, z, o) => put(new THREE.SphereGeometry(r, 10, 8), col, x, y, z, o),
    pane: (w, h, col, x, y, z, ry = 0) => put(new THREE.PlaneGeometry(w, h), col, x, y, z, { ry, glow: true }),
    wheel(r, w, x, y, z) { this.cyl(r, r, w, 0x17171a, x, y, z, { rz: Math.PI / 2, seg: 12 }); this.cyl(r * .5, r * .5, w + .03, 0x9a9da3, x, y, z, { rz: Math.PI / 2, seg: 8 }); },
    done() {
      const g = new THREE.Group();
      if (lit.p.length) g.add(mesh(lit, LIT));
      if (glow.p.length) g.add(mesh(glow, GLOW));
      return g;
    }
  };
  return api;
}

function person(m, x, z, col) {
  m.box(.36, .75, .28, pick([0x27324a, 0x4a3a30, 0x333333]), x, .55, z); m.box(.46, .62, .3, col, x, 1.2, z); m.ball(.17, 0xc68d64, x, 1.7, z); m.ball(.18, 0x1d1714, x, 1.76, z - .03);
}
function tuk(col) {
  const m = Model();
  m.box(1.4, .55, 1.5, col, 0, .68, .55); m.box(.9, .7, 1, col, 0, .75, -.85, { top: [.8, .6, .1] }); m.box(1.2, .5, .25, 0x9c2030, 0, 1.15, .95);
  m.box(1.5, .12, 2.5, 0xf0c02c, 0, 2, .1, { top: [.9, .94] }); m.box(1.52, .16, .1, 0xd8dce0, 0, .45, 1.34);
  for (const s of [-1, 1]) { for (const z of [-.95, 1.2]) m.cyl(.035, .035, 1.1, 0xdfe3e6, s * .66, 1.45, z, { seg: 6 }); m.box(.2, .22, .05, 0xff2a1c, s * .55, .72, 1.33, { glow: true }); m.wheel(.27, .16, s * .62, .27, .85); m.pane(.05, .8, 0x54e0ff, s * .7, 1.5, 1.25); }
  m.box(1.1, .07, .05, 0x62ff7a, 0, 1.9, 1.36, { glow: true }); m.wheel(.27, .16, 0, .27, -1.2); person(m, 0, -.35, 0x3a78b8);
  return { g: m.done(), w: 1.5, l: 2.8 };
}
function songthaew() {
  const m = Model(), r = 0xc22b20;
  m.box(1.8, .6, 5, r, 0, .85, 0); m.box(1.7, .75, 1.3, 0x1d2732, 0, 1.5, -1.1, { top: [.88, .7, .12] }); m.box(1.5, .07, 1, r, 0, 1.9, -1);
  m.box(1.9, .14, 3.1, r, 0, 2.3, 1, { top: [.92, .96] }); m.box(1.7, .1, 2.8, 0xfff0c0, 0, 2.2, 1, { glow: true });
  for (const s of [-1, 1]) { for (const z of [-.3, 1, 2.4]) m.cyl(.035, .035, 1.15, 0xd9dde0, s * .84, 1.7, z, { seg: 6 }); m.box(.25, .25, .05, 0xff2a1c, s * .75, .9, 2.52, { glow: true }); m.wheel(.38, .24, s * .8, .38, 1.6); m.wheel(.38, .24, s * .8, .38, -1.6); person(m, s * .5, .7, pick([0xf2cc5c, 0xffffff, 0x3d8bbd])); }
  return { g: m.done(), w: 1.9, l: 5 };
}
function bike(vest, seat, box) { // ใช้ทั้งผู้เล่นและรถส่งของ
  const m = Model(), skin = 0xb87c55;
  m.wheel(.3, .12, 0, .3, .68); m.wheel(.3, .1, 0, .3, -.68);
  m.box(.3, .32, 1.15, seat, 0, .66, .12, { top: [.8, .95] }); m.box(.28, .1, 1, 0x1a1a1d, 0, .87, .28); m.box(.36, .5, .3, seat, 0, .72, -.48, { rx: -.25 });
  m.cyl(.07, .09, .75, 0xb9bdc2, .24, .42, .5, { rx: Math.PI / 2 - .12 }); m.box(.74, .05, .05, 0x222222, 0, 1.12, -.5); m.box(.22, .22, .16, seat, 0, 1.05, -.56);
  m.box(.22, .13, .05, 0xff2414, 0, .78, .74, { glow: true }); m.box(.26, .18, .03, 0xf4f4ee, 0, .58, .82); m.box(.18, .14, .04, 0xfff6d8, 0, 1.06, -.66, { glow: true });
  const rider = (z, y, top, hel, arms) => {
    for (const s of [-1, 1]) { m.box(.17, .18, .55, 0x28344c, s * .2, y - .02, z - .18, { ry: s * -.12 }); m.box(.15, .5, .17, 0x28344c, s * .25, y - .28, z - .4); m.box(.16, .1, .28, 0x191919, s * .26, y - .54, z - .44);
      m.cyl(.055, .06, .62, arms ? skin : top, s * .31, y + .33, z - .24, { rx: .95, seg: 7 }); m.ball(.07, skin, s * .31, y + .15, z - .5); m.ball(.09, top, s * .28, y + .53, z); }
    m.box(.5, .62, .28, top, 0, y + .32, z, { top: [1.06, .9, -.05], rx: -.06 });
    m.ball(.185, hel, 0, y + .86, z - .05); m.box(.28, .12, .08, 0x141a22, 0, y + .84, z - .2);
  };
  rider(.0, .96, vest, 0x20242c, true);
  m.box(.4, .05, .02, 0xfff3a0, 0, 1.2, .16, { glow: true });
  if (box) { m.box(.62, .58, .56, box, 0, 1.26, .5); m.box(.4, .1, .02, 0xffffff, 0, 1.3, .79); } else rider(.42, 1, 0xf5f1e6, 0xe8453a, false);
  return { g: m.done(), w: .7, l: 1.9 };
}

function roof(m, w, d, y, x, z, col, trim) { for (let i = 0; i < 3; i++) m.box(w - i * 1.6, 1.5, d - i * 1.2, i % 2 ? trim : col, x, y + i * 1.1, z, { top: [.72, .4] }); }
const LANDMARK = [
  m => { m.cyl(9, 10, 2, 0xb5ada0, 0, 1, 0, { seg: 20 }); m.cyl(5, 6, 3, 0xc6beb0, 0, 3.4, 0, { seg: 5 }); for (let i = 0; i < 5; i++) { const a = i * 1.2566; m.box(1.3, 30, 1.3, 0xd6cebf, Math.sin(a) * 1.5, 19, Math.cos(a) * 1.5, { top: [.25, .25], ry: a }); m.box(.9, 3.4, .9, 0x4d4a44, Math.sin(a) * 5.4, 5.6, Math.cos(a) * 5.4); m.ball(.5, 0x4d4a44, Math.sin(a) * 5.4, 7.7, Math.cos(a) * 5.4); } },
  m => { m.box(26, 24, 18, 0x2f4a63, 0, 12, 0); m.box(27, 1, 19, 0xe6ebef, 0, 24, 0); for (let y = 3; y < 23; y += 2.5) m.pane(25, .35, 0x9fe3ff, 0, y, 9.05); m.box(11, 13, .5, 0x111111, 3, 14, 9.3); m.pane(10.4, 12.4, 0xff5f8f, 3, 14, 9.6); m.pane(6, 6, 0xffe14d, 3, 15.5, 9.65); m.pane(8, 1.2, 0xffffff, 3, 10, 9.65); m.box(.5, 9, 13, 0x111111, 13.2, 14, 0); m.pane(12, 8, 0x43d6c6, 13.5, 14, 0, Math.PI / 2); },
  m => { for (const x of [-8, -3.6, 3.6, 8]) { m.cyl(.7, .8, 11, 0xbb1c1c, x, 5.5, 0); m.cyl(1, 1.1, 1, 0xe0b23c, x, .5, 0); } m.box(18, 1.8, 1.6, 0x16705a, 0, 10.5, 0); m.pane(7, 1.4, 0xffd75a, 0, 10.5, .85); roof(m, 21, 5, 12.3, 0, 0, 0xd49a26, 0xb3261e); roof(m, 9, 4, 15.8, 0, 0, 0xd49a26, 0xb3261e); for (let i = -4; i < 5; i++) { m.ball(.55, 0xff3b28, i * 2, 8.6, .8, { glow: true }); } },
  m => { m.box(13, 2, 9, 0xd9d2c4, 0, 1, 0); for (const s of [-1, 1]) { m.cyl(.6, .85, 25, 0xb5251c, s * 3.6, 14, 0); for (const z of [-2.4, 2.4]) m.box(.5, 9, .5, 0xb5251c, s * 3.9, 6, z, { rx: z * -.06 }); } m.box(11, 1, 1, 0xb5251c, 0, 26.3, 0); m.box(9, 1.6, .7, 0x9c1f18, 0, 24.4, 0); m.box(7, 1.8, .6, 0xb5251c, 0, 27.6, 0, { top: [.25, 1] }); for (const s of [-1, 1]) m.cyl(0, .4, 2.4, 0xe0b23c, s * 5.3, 27.8, 0); m.box(14, 9, 14, 0xf1ece0, -18, 4.5, -8); roof(m, 17, 16, 10, -18, -8, 0xd2761f, 0x2b7a52); },
  m => { const prang = (x, z, s) => { for (let i = 0; i < 6; i++) m.box((13 - i * 2) * s, 2.6 * s, (13 - i * 2) * s, i % 2 ? 0xcfc3ae : 0xe9dfcb, x, (1.3 + i * 2.5) * s, z, { top: [.88, .88] }); m.cyl(.9 * s, 2.3 * s, 15 * s, 0xe0d5be, x, 22 * s, z, { seg: 8 }); m.ball(1.05 * s, 0xe9dfcb, x, 29.5 * s, z); m.cyl(0, .25 * s, 5 * s, 0xe0b23c, x, 32.6 * s, z); for (let y = 3; y < 28; y += 5) m.pane(2.2 * s, .5 * s, 0xffc765, x, y * s, z + (y < 16 ? 7.1 - y * .36 : 2.2) * s); }; prang(0, 0, 1); for (const a of [-1, 1]) for (const b of [-1, 1]) prang(a * 10, b * 10, .42); }
];

const WINDK = 2; // ความดังลมรวม
const snd = {
  on: true, ac: null,
  init() {
    this.held = false; if (this.ac) return void this.ac.resume();
    const A = window.AudioContext || window.webkitAudioContext; if (!A) return;
    try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch { } // iPhone: ดังแม้เปิดสวิตช์เงียบ
    const a = this.ac = new A(); this.out = a.createGain(); this.out.gain.value = this.on ? this.vol || .5 : 0; this.out.connect(a.destination);
    // ท่อ: เสียงอัดจริง 3 ช่วงรอบ ไขว้กันตามรอบเครื่อง ผ่านตัวบีบให้ดังแน่น
    const sh = a.createWaveShaper(), cv = new Float32Array(1025); for (let i = 0; i < 1025; i++) cv[i] = Math.tanh((i / 512 - 1) * 2.1) * .95; sh.curve = cv;
    this.body = a.createBiquadFilter(); this.body.type = 'peaking'; this.body.frequency.value = 150; this.body.gain.value = 5; this.lp = a.createBiquadFilter(); this.lp.type = 'lowpass'; this.lp.frequency.value = 3000;
    this.eg = a.createGain(); this.eg.gain.value = 0; this.pipe = a.createGain(); this.pipe.connect(sh); sh.connect(this.body); this.body.connect(this.lp); this.lp.connect(this.eg); this.eg.connect(this.out);
    this.L = {}; this.pops = []; this.rpm = 12; this.popQ = 0; const S = window.SND; if (!S) return;
    const dec = src => { const b = atob(src.split(',')[1]), u = new Uint8Array(b.length); for (let i = 0; i < u.length; i++) u[i] = b.charCodeAt(i); return new Promise((ok, no) => a.decodeAudioData(u.buffer, ok, no)); };
    { const n = a.createBuffer(1, a.sampleRate * 2, a.sampleRate), d = n.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; const s = a.createBufferSource(); s.buffer = n; s.loop = true; const hp = a.createBiquadFilter(), lp = a.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 900; lp.type = 'lowpass'; lp.frequency.value = 7200; this.rg = a.createGain(); this.rg.gain.value = 0; s.connect(hp); hp.connect(lp); lp.connect(this.rg); this.rg.connect(this.out); this.nz = n;
      const m = a.createBuffer(1, a.sampleRate * 3, a.sampleRate), e = m.getChannelData(0); for (let i = 0; i < 260; i++) { const at = Math.random() * (e.length - 900) | 0, v = .15 + .85 * Math.random() ** 2.5, k = 70 + Math.random() * 160; for (let j = 0; j < 800; j++) e[at + j] += (Math.random() * 2 - 1) * v * Math.exp(-j / k); } const r = a.createBufferSource(), rf = a.createBiquadFilter(); r.buffer = m; r.loop = true; rf.type = 'bandpass'; rf.frequency.value = 1500; rf.Q.value = .5; this.rdg = a.createGain(); this.rdg.gain.value = 0; r.connect(rf); rf.connect(this.rdg); this.rdg.connect(this.out); r.start(); this.rds = r; // เม็ดฝนกระแทกหมวก
      s.start(); } // ลมปะทะตามความเร็ว
    this.C = { horn: [], honk: [] };
    return this.ready = Promise.all([...['idle', 'mid', 'high'].map(k => dec(S[k].src).then(buf => { const s = a.createBufferSource(), g = a.createGain(); s.buffer = buf; s.loop = true; g.gain.value = 0; s.connect(g); g.connect(this.pipe); s.start(); this.L[k] = { s, g, hz: S[k].hz }; })), ...S.pops.map((p, i) => dec(p).then(b => this.pops[i] = b)), ...Object.keys(this.C).flatMap(k => (S[k] || []).map((p, i) => dec(p).then(b => this.C[k][i] = b)))]).catch(() => { });
  },
  pop(t, vol, rate) { const b = this.pops[Math.random() * this.pops.length | 0]; if (!b) return; const s = this.ac.createBufferSource(), g = this.ac.createGain(); s.buffer = b; s.playbackRate.value = rate; g.gain.value = vol; s.connect(g); g.connect(this.out); s.start(t); },
  burst(n, t) { let q = t; for (let i = 0; i < n; i++) { this.pop(q, rnd(.55, 1.15) * (i ? 1 : 1.2), rnd(.72, 1.25)); q += rnd(.045, .17); } }, // ท่อลั่นเป็นชุด
  vb: {}, until: 0,
  talking() { return this.ac ? this.ac.currentTime < this.until : false; },
  voice(t, vol = 1, pan = 0, force) { // เล่นเสียงพากย์ของบทนั้น คืนความยาวเป็นวินาที ไม่พูดทับกันเว้นแต่ force
    const src = window.VOICE && window.VOICE[t], a = this.ac; if (!src || !a) return 0; if (this.talking()) { if (!force) return 0; try { this.vs?.stop(); } catch { } }
    const play = b => { const s = a.createBufferSource(), g = a.createGain(); s.buffer = b; g.gain.value = vol * 1.5; s.connect(g); if (a.createStereoPanner) { const p = a.createStereoPanner(); p.pan.value = pan; g.connect(p); p.connect(this.out); } else g.connect(this.out); s.start(); this.vs = s; this.until = a.currentTime + b.duration; this.spoken = (this.spoken || []).concat(t); return b.duration; };
    if (this.vb[t]) return play(this.vb[t]); const c = atob(src.split(',')[1]), u = new Uint8Array(c.length); for (let i = 0; i < u.length; i++) u[i] = c.charCodeAt(i); this.until = a.currentTime + .4; a.decodeAudioData(u.buffer, b => { this.vb[t] = b; play(b); }, () => { }); return Math.max(1, c.length / 7000);
  },
  rain(r, v = 0) { // ยิ่งเร็ว ฝนยิ่งปะทะแรงและถี่
    if (!this.rg) return; const t = this.ac.currentTime, x = clamp(Math.abs(v) / 40, 0, 1), d = this.talking() ? .6 : 1; this.rg.gain.setTargetAtTime(r * (.16 + .42 * x ** 1.2) * d, t, .2); this.rdg.gain.setTargetAtTime(r * (.25 + 2.6 * x ** 1.3) * d, t, .15); this.rds.playbackRate.setTargetAtTime(.8 + .9 * x, t, .2);
  },
  thunder(vol) { const a = this.ac; if (!a || !this.nz) return; const s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain(), t = a.currentTime; s.buffer = this.nz; s.loop = true; s.playbackRate.value = .5; f.type = 'lowpass'; f.frequency.setValueAtTime(420, t); f.frequency.exponentialRampToValueAtTime(70, t + 3); g.gain.setValueAtTime(.001, t); for (const [q, v] of [[.06, 1], [.5, .45], [.8, .8], [1.5, .3], [1.9, .45], [3.6, .001]]) g.gain.exponentialRampToValueAtTime(Math.max(.001, v * vol * 1.6), t + q); s.connect(f); f.connect(g); g.connect(this.out); s.start(t); s.stop(t + 3.7); },
  clip(k, i, vol, rate = 1, pan = 0) { const b = this.C && this.C[k][i]; if (!b) return; const a = this.ac, s = a.createBufferSource(), g = a.createGain(); s.buffer = b; s.playbackRate.value = rate; g.gain.value = vol; s.connect(g); if (a.createStereoPanner) { const p = a.createStereoPanner(); p.pan.value = clamp(pan, -1, 1); g.connect(p); p.connect(this.out); } else g.connect(this.out); s.start(); },
  engine(v, gas, live, boost, dt = 1 / 60, at) { // รอบเครื่องไล่ตามคันเร่งและความเร็ว: บิดแล้วเสียงไต่ขึ้นเรื่อย ๆ ผ่อนแล้วตกทันที
    if (!this.ac || !this.L.idle) return; const t = at ?? this.ac.currentTime; this.thr = (this.thr || 0) + ((gas ? 1 : 0) - (this.thr || 0)) * Math.min(1, dt * (gas ? 4 : 9)); const th = this.thr, gear = [7, 13, 20, 29].filter(x => v >= x).length;
    const want = Math.max(12, (13 + v * 1.62) * (.66 + .34 * th) + th * 15) * (boost ? 1.12 : 1); this.rpm += (want - this.rpm) * Math.min(1, dt * (want > this.rpm ? 7 : 5)); const R = this.rpm;
    if (live) { if (this.was && !gas && R > 30) this.burst(3 + Math.random() * 4 | 0, t + .03); // ผ่อนคันเร่ง ท่อลั่น
      if (gas && this.gear !== undefined && gear > this.gear) { this.burst(1 + Math.random() * 2 | 0, t); this.rpm *= .93; } if (boost && Math.random() < dt * 5) this.pop(t, rnd(.4, .8), rnd(.9, 1.3)); } // เปลี่ยนเกียร์ และตอนเทอร์โบ
    this.was = gas; this.gear = gear; const h = clamp((R - 15) / 11, 0, 1), m = clamp((R - 40) / 14, 0, 1), w = { idle: Math.cos(h * 1.571), mid: Math.sin(h * 1.571) * Math.cos(m * 1.571), high: Math.sin(h * 1.571) * Math.sin(m * 1.571) };
    for (const k in this.L) { const l = this.L[k]; l.s.playbackRate.setTargetAtTime(clamp(R / l.hz, .45, 2.4), t, .025); l.g.gain.setTargetAtTime(w[k], t, .03); }
    this.pipe.gain.setTargetAtTime(.8 + .8 * th, t, .04); this.lp.frequency.setTargetAtTime(1900 + th * 2600 + R * 45 + (boost ? 2500 : 0), t, .05); this.eg.gain.setTargetAtTime(live ? (this.talking() ? .62 : 1) * (.3 + .2 * th + .16 * Math.min(1, R / 75)) * (1 - .28 * clamp(v / 40, 0, 1) ** 1.5) : 0, t, .05);
    if (this.W && this.W.rush && this.W.gust) { // ลมอัดจริงสองชั้น: ลมกระโชกมาก่อนตอนช้า ลมกรรโชกต่อเนื่องเข้ามาแทนเมื่อเร็ว ยิ่งเร็วยิ่งแหลมและทึบน้อยลง
      const x = clamp(Math.abs(v) / 40, 0, 1.1), on = live ? (this.talking() ? .6 : 1) : 0, gu = 1 + .13 * Math.sin(t * .9) * Math.sin(t * .37 + 1), { rush: r, gust: g } = this.W, set = (p, q, k) => p.setTargetAtTime(q, t, k);
      set(r.g.gain, on * WINDK * 1.25 * x ** 1.9 * gu, .12); set(r.s.playbackRate, .74 + .42 * x, .25); set(r.f.frequency, 500 + 8500 * x ** 1.5, .15); set(g.g.gain, on * WINDK * 1.05 * x ** 1.25 * (1 - .3 * x), .12); set(g.s.playbackRate, .85 + .3 * x, .25); set(g.f.frequency, 900 + 9000 * x, .15); }
  },
  async ambLoad() { // เสียงบรรยากาศ: ถอดรหัสทีหลัง ไม่หน่วงตอนกดเริ่ม
    const a = this.ac, A = window.AMB; if (!a || !A || this.B) return; this.B = {}; this.O = {}; for (const k in A) { const b = atob(A[k].src.split(',')[1]), u = new Uint8Array(b.length); for (let i = 0; i < u.length; i++) u[i] = b.charCodeAt(i); const buf = await new Promise((ok, no) => a.decodeAudioData(u.buffer, ok, no)).catch(() => null); if (!buf) continue; if (!A[k].len) { this.O[k] = buf; continue; } const s = a.createBufferSource(), g = a.createGain(); if (A[k].wind) { const f = a.createBiquadFilter(); f.type = 'lowpass'; f.Q.value = .3; f.frequency.value = 800; g.gain.value = 0; s.buffer = buf; s.loop = true; s.loopStart = .15; s.loopEnd = .15 + A[k].len; s.connect(f); f.connect(g); g.connect(this.out); s.start(0, .15 + Math.random() * A[k].len * .9); (this.W ||= {})[k] = { s, f, g }; continue; } s.buffer = buf; s.loop = true; s.loopStart = .15; s.loopEnd = .15 + A[k].len; g.gain.value = 0; s.connect(g); g.connect(this.out); s.start(0, .15 + Math.random() * A[k].len * .9); this.B[k] = g; }
  },
  ambient(w, live) { if (!this.ac) return; if (!this.B) this.ambLoad(); const t = this.ac.currentTime, duck = this.talking() ? .5 : 1; for (const k in this.B) this.B[k].gain.setTargetAtTime(live ? (w[k] || 0) * duck * 1.1 : 0, t, k === 'siren' ? .12 : .5); },
  ems(vol, pitch, yelp) { // ไซเรนรถพยาบาล: เสียงกวาดขึ้นลง ใกล้แล้วเปลี่ยนเป็นจังหวะถี่
    const a = this.ac; if (!a) return; if (!this.E) { if (!vol) return; const o = a.createOscillator(), f = a.createBiquadFilter(), l = a.createBiquadFilter(), g = a.createGain(); o.type = 'sawtooth'; f.type = 'bandpass'; f.frequency.value = 1250; f.Q.value = .8; l.type = 'lowpass'; l.frequency.value = 3200; g.gain.value = 0; o.connect(f); f.connect(l); l.connect(g); g.connect(this.out); o.start(); this.E = { o, g, l, p: 0, t: a.currentTime }; }
    const E = this.E, t = a.currentTime; E.p += (t - E.t) * (yelp ? 2.6 : .3); E.t = t; const w = E.p % 1, k = yelp ? w < .8 ? w / .8 : (1 - w) / .2 : w < .5 ? w * 2 : 2 - w * 2; E.o.frequency.setTargetAtTime((620 + 780 * k) * pitch, t, .012); E.l.frequency.setTargetAtTime(900 + 2600 * vol, t, .1); E.g.gain.setTargetAtTime(vol ** 1.3 * .5 * (this.talking() ? .45 : 1), t, vol ? .15 : .4);
  },
  amb1(k, vol) { const b = this.O && this.O[k]; if (!b) return; const s = this.ac.createBufferSource(), g = this.ac.createGain(); s.buffer = b; g.gain.value = vol; s.connect(g); g.connect(this.out); s.start(); },
  held: false,
  hold(on) { if (on === this.held) return; this.held = on; const a = this.ac; if (a) (on ? a.suspend() : a.resume()).catch(() => { }); }, // กดพัก: แช่ทุกเสียงไว้ทั้งชุด กดเล่นต่อแล้วดังต่อจากเดิม
  hush() { try { this.vs?.stop(); } catch { } this.until = 0; },
  squish() { const a = this.ac; if (!a || !this.nz) return; const t = a.currentTime, s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain(); s.buffer = this.nz; f.type = 'lowpass'; f.frequency.setValueAtTime(2600, t); f.frequency.exponentialRampToValueAtTime(180, t + .22); g.gain.setValueAtTime(.9, t); g.gain.exponentialRampToValueAtTime(.001, t + .28); s.connect(f); f.connect(g); g.connect(this.out); s.start(t); s.stop(t + .3); this.tone(150, .2, 'sine', .7, 45); this.tone(520, .34, 'triangle', .3, 1500); }, // แผละแล้วปี๊บแบบตุ๊กตายาง
  tone(f, len, type = 'square', vol = .15, to) {
    if (!this.ac) return; const a = this.ac, o = a.createOscillator(), g = a.createGain(), t = a.currentTime; o.type = type; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + len);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + len); o.connect(g); g.connect(this.out); o.start(); o.stop(t + len);
  },
  crash() {
    if (!this.ac) return; const a = this.ac, b = a.createBuffer(1, a.sampleRate * .5, a.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length) ** 3;
    const s = a.createBufferSource(), g = a.createGain(); s.buffer = b; g.gain.value = .6; s.connect(g); g.connect(this.out); s.start(); this.tone(110, .35, 'triangle', .4, 40);
  },
  win() { [523, 659, 784, 1047].forEach((f, i) => setTimeout(() => this.tone(f, .22, 'triangle', .25), i * 90)); }
};


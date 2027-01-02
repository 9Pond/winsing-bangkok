// พื้นผิววาดด้วยโค้ด ใช้แทนจนกว่าจะมีภาพจริงใน art/raw (รัน tools/cut.py แล้วภาพจริงจะมาแทนเอง)
'use strict';
const TEX = (() => {
  const R = (a, b) => a + Math.random() * (b - a), P = a => a[Math.random() * a.length | 0], FONT = '"Bai Jamjuree","Sukhumvit Set",Thonburi,sans-serif';
  const cv = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d', { willReadFrequently: true }), w, h); return c; };
  function grain(g, w, h, n, blotch = 0) { // เม็ดหยาบ + คราบ
    for (let i = 0; i < blotch; i++) { const x = R(0, w), y = R(0, h), r = R(20, 130), s = g.createRadialGradient(x, y, 0, x, y, r), a = R(.02, .1); s.addColorStop(0, `rgba(${Math.random() < .6 ? '0,0,0' : '255,240,220'},${a})`); s.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = s; g.fillRect(x - r, y - r, r * 2, r * 2); }
    const d = g.getImageData(0, 0, w, h), a = d.data; for (let i = 0; i < a.length; i += 4) { const k = (Math.random() + Math.random() - 1) * n; a[i] += k; a[i + 1] += k; a[i + 2] += k; } g.putImageData(d, 0, 0);
  }
  const asphalt = () => cv(512, 512, (g, w, h) => { g.fillStyle = '#4a4a4f'; g.fillRect(0, 0, w, h); grain(g, w, h, 46, 50); g.strokeStyle = '#26262aaa'; for (let i = 0; i < 7; i++) { g.lineWidth = R(.6, 1.8); g.beginPath(); let x = R(0, w), y = R(0, h); g.moveTo(x, y); for (let k = 0; k < 12; k++) g.lineTo(x += R(-26, 26), y += R(-4, 30)); g.stroke(); } });
  const paving = () => cv(256, 256, (g, w, h) => { for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { const l = R(96, 132), red = (x + y) % 4 === 0; g.fillStyle = red ? `rgb(${l + 14},${l - 22},${l - 30})` : `rgb(${l},${l - 2},${l - 7})`; g.fillRect(x * 32 + 1, y * 32 + 1, 30, 30); } grain(g, w, h, 30, 16); });
  const concrete = () => cv(256, 256, (g, w, h) => { g.fillStyle = '#85827f'; g.fillRect(0, 0, w, h); g.fillStyle = '#5a5856'; g.fillRect(0, 126, w, 3); g.fillRect(126, 0, 2, h); for (let i = 0; i < 18; i++) { g.fillStyle = `rgba(30,28,26,${R(.04, .16)})`; g.fillRect(R(0, w), 0, R(3, 14), R(50, h)); } grain(g, w, h, 20, 22); });
  const ground = () => cv(256, 256, (g, w, h) => { g.fillStyle = '#716c65'; g.fillRect(0, 0, w, h); grain(g, w, h, 30, 40); });
  const WALL = [['#b8ab90', '#8fa596'], ['#b28a86', '#8d8c90'], ['#b89a5e', '#a8875a'], ['#8f8e8b', '#77909c'], ['#a9a7a2', '#9c8f9c']];
  const SIGN = [['ก๋วยเตี๋ยว', 'ขายยา', 'ซ่อมรถ'], ['ร้านทอง', 'ตัดผม', 'ข้าวมันไก่'], ['ชาเย็น', 'บะหมี่', 'ยาจีน'], ['ส้มตำ', 'นวดไทย', 'ซักรีด'], ['หมูปิ้ง', 'กาแฟ', 'ของชำ']];
  const INK = [['#a81a1c', '#ffe6a0'], ['#f1ece0', '#b3161a'], ['#0d5c45', '#fff'], ['#e9b92d', '#9c1416'], ['#1b4c94', '#fff']];
  const shop = v => cv(1024, 768, (g, w, h) => { // 3 คูหา 4 ชั้น = 12 x 13.2 ม.
    const F = h / 4, U = w / 3;
    for (let u = 0; u < 3; u++) {
      const x = u * U; g.fillStyle = WALL[v][u % 2]; g.fillRect(x, 0, U, h);
      for (let f = 0; f < 3; f++) {
        const y = f * F; g.fillStyle = '#0003'; g.fillRect(x, y + F - 16, U, 16); g.fillStyle = '#ffffff22'; g.fillRect(x, y + F - 20, U, 4);
        const lit = Math.random() < .42, ww = U * .74, wx = x + U * .13, wy = y + 38, wh = F - 92, pane = 3;
        g.fillStyle = '#0006'; g.fillRect(wx - 7, wy - 9, ww + 14, wh + 18); g.fillStyle = '#6f6a63'; g.fillRect(wx - 5, wy - 5, ww + 10, wh + 10);
        for (let p = 0; p < pane; p++) { const px = wx + p * ww / pane + 3, pw = ww / pane - 6, s = g.createLinearGradient(0, wy, 0, wy + wh); if (lit) { s.addColorStop(0, '#ffdf9c'); s.addColorStop(1, '#a8743c'); } else { s.addColorStop(0, '#4d5a68'); s.addColorStop(1, '#1c2229'); } g.fillStyle = s; g.fillRect(px, wy, pw, wh); if (Math.random() < .6) { g.fillStyle = lit ? '#c9915a88' : '#8c8a7f55'; g.fillRect(px, wy, pw * R(.3, .8), wh); } }
        if (Math.random() < .6) { g.strokeStyle = v === 2 ? '#3c6b50' : '#2c2b2a'; g.lineWidth = 2; for (let k = 0; k <= 14; k++) { g.beginPath(); g.moveTo(wx + k * ww / 14, wy - 3); g.lineTo(wx + k * ww / 14, wy + wh + 3); g.stroke(); } for (const q of [.33, .66]) { g.beginPath(); g.moveTo(wx, wy + wh * q); g.lineTo(wx + ww, wy + wh * q); g.stroke(); } }
        if (Math.random() < .65) { const ax = x + R(.12, .6) * U, ay = y + F - 46; g.fillStyle = '#0007'; g.fillRect(ax + 5, ay + 6, 74, 42); g.fillStyle = '#bdbab2'; g.fillRect(ax, ay, 74, 42); g.fillStyle = '#55534e'; g.beginPath(); g.arc(ax + 25, ay + 21, 16, 0, 7); g.fill(); g.strokeStyle = '#8f8c85'; g.lineWidth = 1.5; for (let r = 4; r < 16; r += 4) { g.beginPath(); g.arc(ax + 25, ay + 21, r, 0, 7); g.stroke(); } g.fillStyle = '#3a221055'; g.fillRect(ax + 30, ay + 42, 5, R(20, 90)); }
        for (let k = 0; k < 5; k++) { g.fillStyle = `rgba(25,20,16,${R(.05, .2)})`; g.fillRect(x + R(0, U), y + R(0, 50), R(2, 9), R(40, F)); }
      }
      g.fillStyle = '#0005'; g.fillRect(x - 3, 0, 6, h);
      const gy = 3 * F, open = Math.random() < .78; // ชั้นล่าง
      g.fillStyle = '#1b1715'; g.fillRect(x + 8, gy + 44, U - 16, F - 44);
      if (open) {
        const s = g.createLinearGradient(0, gy + 44, 0, h); s.addColorStop(0, '#fff3cf'); s.addColorStop(.5, '#d8a866'); s.addColorStop(1, '#57371f'); g.fillStyle = s; g.fillRect(x + 18, gy + 50, U - 36, F - 62);
        for (let r = 0; r < 4; r++) { g.fillStyle = '#3a2413aa'; g.fillRect(x + 22, gy + 87 + r * 25, U - 44, 3); for (let k = 0; k < 44; k++) { g.fillStyle = `hsla(${P([8, 20, 32, 42, 95, 200])},${R(18, 48)}%,${R(18, 48)}%,.8)`; const hh = R(8, 17); g.fillRect(x + 24 + k * (U - 50) / 44, gy + 87 + r * 25 - hh, R(3, 7), hh); } }
        for (let k = 0; k < 2; k++) { const px = x + U * R(.3, .85); g.fillStyle = '#1a1310d0'; g.beginPath(); g.arc(px, gy + 92, 9, 0, 7); g.fill(); g.fillRect(px - 13, gy + 102, 26, 84); }
        g.fillStyle = '#8d9499'; g.fillRect(x + U * .12, h - 50, U * .44, 42); g.fillStyle = '#ffe9b5cc'; g.fillRect(x + U * .12, h - 66, U * .44, 20); g.fillStyle = '#fffbe8'; g.fillRect(x + U * .25, gy + 54, U * .5, 5);
      } else for (let k = 0; k < 20; k++) { g.fillStyle = k % 2 ? '#6c7073' : '#83878a'; g.fillRect(x + 14, gy + 48 + k * 7.3, U - 28, 7.3); }
      const [bg, fg] = INK[(u + v * 2) % 5]; g.fillStyle = '#0008'; g.fillRect(x + 12, gy - 14, U - 20, 66); g.fillStyle = bg; g.fillRect(x + 8, gy - 20, U - 16, 66); let z = 54; do g.font = `600 ${z -= 2}px ${FONT}`; while (g.measureText(SIGN[v][u]).width > U - 50); g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(SIGN[v][u], x + U / 2, gy + 14);
    }
    g.strokeStyle = '#121110dd'; for (let i = 0; i < 9; i++) { g.lineWidth = R(1.5, 4); const y = F * 3 - R(24, 52); g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(w * .3, y + R(5, 34), w * .6, y - R(0, 16), w, y); g.stroke(); }
    grain(g, w, h, 20, 46);
  });
  const tower = v => cv(512, 512, (g, w, h) => { g.fillStyle = ['#8f8a88', '#5d6a78', '#9a8d80'][v]; g.fillRect(0, 0, w, h); for (let y = 0; y < 8; y++) { for (let x = 0; x < 8; x++) { const lit = Math.random() < .34, X = x * 64, Y = y * 64, s = g.createLinearGradient(0, Y, 0, Y + 64); s.addColorStop(0, lit ? P(['#ffe2a0', '#fff0c8', '#ffd084']) : '#5d6b7c'); s.addColorStop(1, lit ? '#b5854a' : '#242c36'); g.fillStyle = s; v === 1 ? g.fillRect(X + 2, Y + 5, 60, 50) : g.fillRect(X + 9, Y + 12, 46, 36); if (v !== 1) { g.fillStyle = '#0004'; g.fillRect(X + 4, Y + 50, 56, 5); g.fillStyle = '#c9c4be66'; g.fillRect(X + 4, Y + 44, 56, 6); } } } grain(g, w, h, 15, 24); });
  const sky = () => cv(2048, 1024, (g, w, h) => { const s = g.createLinearGradient(0, 0, 0, h); [[0, '#4a4a72'], [.3, '#7a6a90'], [.55, '#c08a94'], [.75, '#eda184'], [.9, '#f2b28c'], [1, '#c79a98']].forEach(a => s.addColorStop(...a)); g.fillStyle = s; g.fillRect(0, 0, w, h); for (let i = 0; i < 520; i++) { const y = R(0, .86) ** .8 * h, x = R(-100, w), W = R(80, 420), H = R(4, 20), c = g.createRadialGradient(0, 0, 0, 0, 0, 1); c.addColorStop(0, y > h * .5 ? `rgba(255,${R(150, 205) | 0},${R(130, 165) | 0},${R(.06, .2)})` : `rgba(${R(85, 175) | 0},${R(90, 130) | 0},${R(125, 165) | 0},${R(.06, .2)})`); c.addColorStop(1, 'rgba(0,0,0,0)'); g.save(); g.translate(x, y); g.rotate(R(-.05, .03)); g.scale(W, H); g.fillStyle = c; g.fillRect(-1, -1, 2, 2); g.restore(); } for (let x = 0; x < w;) { const b = R(8, 30), t = R(8, 62) * (Math.random() < .15 ? 1.8 : 1); g.fillStyle = `rgba(122,92,112,${R(.45, .8)})`; g.fillRect(x, h - t, b, t); x += b + R(-3, 12); } });
  const led = () => cv(512, 256, (g, w, h) => { const s = g.createLinearGradient(0, 0, w, h); s.addColorStop(0, '#ff3d7f'); s.addColorStop(.5, '#ffb02e'); s.addColorStop(1, '#22c3d6'); g.fillStyle = s; g.fillRect(0, 0, w, h); g.fillStyle = '#fff'; g.font = `800 92px ${FONT}`; g.textAlign = 'center'; g.fillText('สยาม', w / 2, 120); g.font = `600 44px ${FONT}`; g.fillText('ลดทั้งห้าง ยกเว้นใจ', w / 2, 200); g.fillStyle = '#0002'; for (let y = 0; y < h; y += 4) g.fillRect(0, y, w, 1); });
  const treeCut = v => cv(512, 512, (g, w, h) => { g.strokeStyle = '#4a382b'; g.lineCap = 'round'; const br = (x, y, a, l, t) => { if (t < 2) return; g.lineWidth = t; const X = x + Math.cos(a) * l, Y = y + Math.sin(a) * l; g.beginPath(); g.moveTo(x, y); g.lineTo(X, Y); g.stroke(); br(X, Y, a - R(.2, .6), l * .74, t * .66); br(X, Y, a + R(.2, .6), l * .74, t * .66); }; br(256, 510, -1.57, 130, 22); for (let i = 0; i < 2600; i++) { const a = R(0, 6.28), r = Math.sqrt(Math.random()), x = 256 + Math.cos(a) * r * 225, y = 190 + Math.sin(a) * r * 150, l = 16 + (1 - (y - 40) / 320) * 26 + R(-6, 9); g.fillStyle = `hsl(${v ? R(88, 112) : R(76, 104)},${R(24, 42)}%,${l}%)`; g.beginPath(); g.ellipse(x, y, R(5, 13), R(3, 7), R(0, 3), 0, 7); g.fill(); } });
  return { asphalt, paving, concrete, ground, shop, tower, sky, led, treeCut, FONT, INK };
})();

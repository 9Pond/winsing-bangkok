// เล่นออนไลน์: หนึ่งคนเปิดห้อง เพื่อนเข้าด้วยรหัส ต่อถึงกันตรง ๆ ด้วย WebRTC (PeerJS ใช้แค่จับคู่)
// ส่งตำแหน่งผู้เล่นทุก 66 มิลลิวินาที และรถบนถนนทุก 132 มิลลิวินาที (ใครคิดรถคันไหนดู ROAD ใน game.js)
'use strict';
function Online(G) { // G = สิ่งที่เกมเปิดให้ใช้
  const $ = id => document.getElementById(id), MAX = 6, PRE = 'winsing-bkk-1-', ABC = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789', COL = ['#ff8a2a', '#39b8ff', '#ffd83c', '#7be06a', '#ff6fae', '#b79bff'];
  const num = (v, a, b) => Number.isFinite(v = +v) ? Math.min(b, Math.max(a, v)) : a, clean = s => String(s ?? '').replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u202a-\u202e\u2066-\u2069<>]/g, '').trim().slice(0, 14);
  let peer = null, host = false, up = null, conns = new Map(), code = '', me = 'h', P = new Map(), state = 'off', leg = 0, goal = 1, startAt = 0, sendT = 0, endAt = 0, timer = 0, joinT = 0, heard = 0, joinAt = 0, lastTick = 0, results = null;
  const name = () => clean($('nName').value) || 'วิน' + (100 + Math.random() * 900 | 0);
  try { $('nName').value = localStorage.bkkName || ''; } catch { }
  const note = (t, bad) => { $('nNote').textContent = t; $('nNote').className = bad ? 'bad' : ''; };
  const rows = () => [...P.values()], racing = () => state === 'race' || state === 'done';
  const mk = (id, n, i) => ({ id, n, i, c: COL[i % COL.length], d: 0, x: 0, v: 0, lx: 0, f: 0, fin: 0, buf: [], at: performance.now(), off: 0 });
  // ---------- ส่งข้อความ ----------
  const put = (c, m) => { try { if (c && c.open) c.send(m); } catch { } }, all = (m, not) => { for (const [id, c] of conns) if (id !== not) put(c, m); };
  const roster = () => rows().map(p => [p.id, p.n, p.i]), tellRoom = () => { all({ t: 'room', list: roster(), leg, goal, state }); lobby(); };
  function setRoster(list) { const was = P; P = new Map(); for (const q of (Array.isArray(list) ? list : []).slice(0, MAX)) { const id = String(q[0]).slice(0, 64), o = was.get(id); if (o) { o.n = clean(q[1]) || 'วิน'; P.set(id, o); } else P.set(id, mk(id, clean(q[1]) || 'วิน', num(q[2], 0, 5) | 0)); } for (const [id, o] of was) if (!P.has(id)) drop(o); }
  const drop = p => { if (p.k) { G.scene.remove(p.k); p.k = null; } if (p.g) { G.scene.remove(p.g); p.g = null; } };
  const close = () => { clearInterval(timer); clearTimeout(joinT); timer = 0; for (const p of P.values()) drop(p); P.clear(); conns.clear(); up = null; const q = peer; peer = null; if (q) try { q.destroy(); } catch { } state = 'off'; host = false; results = null; code = ''; tags(); board(); };
  const fail = t => { const live = racing(); close(); if (live) { G.toast(t, '#ff7a66', 3); G.menu(); } open(); note(t, true); };
  const why = e => ({ 'peer-unavailable': 'ไม่เจอห้องนี้ เช็กรหัสอีกที หรือห้องปิดไปแล้ว', 'browser-incompatible': 'เบราว์เซอร์นี้ต่อออนไลน์ไม่ได้ ลอง Chrome หรือ Safari ตัวใหม่', network: 'ต่อเซิร์ฟเวอร์จับคู่ไม่ได้ เช็กเน็ตแล้วลองใหม่', 'server-error': 'เซิร์ฟเวอร์จับคู่ไม่ตอบ ลองใหม่อีกครั้ง', 'socket-error': 'ต่อเซิร์ฟเวอร์จับคู่ไม่ได้ เช็กเน็ตแล้วลองใหม่', 'socket-closed': 'ต่อเซิร์ฟเวอร์จับคู่ไม่ได้ เช็กเน็ตแล้วลองใหม่' })[e?.type] || 'ต่อไม่สำเร็จ ลองใหม่อีกครั้ง';
  const keepName = () => { const n = name(); $('nName').value = n; try { localStorage.bkkName = n; } catch { } return n; };
  // ---------- เจ้าของห้อง ----------
  function create(tries = 0) {
    close(); if (!window.Peer) return note('โหลดระบบออนไลน์ไม่ได้', true); const n = keepName(); host = true; me = 'h'; state = 'wait'; note('กำลังเปิดห้อง...'); lobby(); code = [...crypto.getRandomValues(new Uint8Array(5))].map(b => ABC[b % ABC.length]).join(''); const my = peer = new Peer(PRE + code, { debug: 0 });
    my.on('open', () => { if (peer !== my) return; state = 'lobby'; P.set('h', mk('h', n, 0)); note('ส่งรหัสนี้ให้เพื่อน'); lobby(); });
    my.on('error', e => { if (peer !== my) return; if (e.type === 'unavailable-id' && tries < 4) return create(tries + 1); if (state === 'wait') fail(why(e)); });
    my.on('disconnected', () => { if (peer === my && state !== 'wait') try { my.reconnect(); } catch { } }); // หลุดจากตัวจับคู่ไม่กระทบคนที่ต่อกันแล้ว
    my.on('connection', c => { const id = c.peer.slice(0, 64); c.on('data', m => hear(id, c, m)); c.on('close', () => gone(id, c)); c.on('error', () => gone(id, c)); });
    timer = setInterval(tick, 66);
  }
  function gone(id, c) { if (!host || c && conns.get(id) !== c) return; conns.delete(id); const p = P.get(id); if (!p) return; drop(p); P.delete(id); if (racing()) G.toast(p.n + ' หลุดไปแล้ว', '#ffb066', 1.6); tellRoom(); verdict(); }
  function hear(id, c, m) { // เจ้าของห้องรับจากเพื่อน
    if (!host || !m || typeof m !== 'object') return; const p = P.get(id);
    if (m.t === 'hi') { if (p) return; if (m.v !== 3) return put(c, { t: 'no', w: 'เกมคนละเวอร์ชัน ให้ทุกคนรีเฟรชหน้าเว็บ' }); if (P.size >= MAX) return put(c, { t: 'no', w: 'ห้องเต็มแล้ว (สูงสุด 6 คน)' }); if (state !== 'lobby') return put(c, { t: 'no', w: 'ห้องนี้กำลังแข่งอยู่ รอรอบหน้า' }); let i = 0; while (rows().some(q => q.i === i)) i++; conns.set(id, c); P.set(id, mk(id, clean(m.n) || 'วิน', i)); put(c, { t: 'you', id }); G.beep(); return tellRoom(); }
    if (!p || conns.get(id) !== c) return; p.at = performance.now(); if (m.t === 's') take(p, m.s); else if (m.t === 'w') { if (racing()) { const w = G.world.clean(m); w.o = p.i; G.world.got(w); spread(w, id); } } else if (m.t === 'f' && state !== 'lobby' && !p.fin) { p.fin = num(m.ms, 1, 36e5); finished(p); } else if (m.t === 'y') { if (p.yt > p.at) return; p.yt = p.at + 900; const k = String(m.k).slice(0, 80); shout(p, k); all({ t: 'y', id, k }, id); }
  }
  const spread = (w, not) => { for (const [id, c] of conns) { const q = P.get(id); if (id !== not && q) put(c, G.world.cut(w, q.buf.length ? q.buf[q.buf.length - 1].d : G.S.d0)); } };
  function start() { if (!host || state !== 'lobby') return; for (const p of P.values()) Object.assign(p, { fin: 0, buf: [], d: 0, at: performance.now() }); endAt = 0; const seed = (crypto.getRandomValues(new Uint32Array(1))[0] & ~15 | G.rules()) >>> 0; /* 4 บิตท้าย = ความหนาแน่นรถกับอากาศที่เจ้าของห้องตั้งไว้ */ all({ t: 'go', ms: 4000, list: roster(), leg, goal, seed }); go(4000, seed); }
  function finished(p) { if (!endAt) endAt = performance.now() + 90000; const k = rows().filter(q => q.fin).length; G.toast(`${p.n} เข้าเส้นชัย ที่ ${k}`, p.c, 2); all({ t: 'fin', id: p.id, ms: p.fin }); results = rank(); panel(); verdict(); }
  function verdict() { if (!host || !racing()) return; if (rows().every(p => p.fin) || endAt && performance.now() > endAt) { const r = rank().map(p => [p.id, p.fin || 0]); all({ t: 'end', r }); conclude(); } }
  function conclude() { results = rank(); state = 'end'; G.stop(); panel(); }
  // ---------- ผู้เข้าห้อง ----------
  function join(raw) {
    const k = String(raw || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 5); if (k.length !== 5) return note('รหัสห้องมี 5 ตัว', true); close(); if (!window.Peer) return note('โหลดระบบออนไลน์ไม่ได้', true); const n = keepName(); code = k; state = 'wait'; note('กำลังเข้าห้อง ' + k + '...'); lobby(); const my = peer = new Peer({ debug: 0 }); joinT = setTimeout(() => peer === my && state === 'wait' && fail('ต่อกันไม่ติด เน็ตฝ่ายใดฝ่ายหนึ่งอาจบล็อก ลองสลับไปใช้เน็ตมือถือ'), 15000);
    my.on('open', () => { if (peer !== my) return; const c = up = my.connect(PRE + k, { reliable: true, serialization: 'json' }); c.on('open', () => put(c, { t: 'hi', n, v: 3 })); c.on('data', m => peer === my && got(m)); c.on('close', () => peer === my && fail('เจ้าของห้องออกไปแล้ว')); });
    my.on('error', e => { if (peer === my && state === 'wait') fail(why(e)); }); my.on('disconnected', () => { if (peer === my && state !== 'wait') try { my.reconnect(); } catch { } }); timer = setInterval(tick, 66);
  }
  function got(m) {
    heard = performance.now(); if (!m || typeof m !== 'object') return; if (m.t === 'no') return fail(clean2(m.w)); if (m.t === 'you') { me = String(m.id); clearTimeout(joinT); return; }
    if (m.t === 'room') { setRoster(m.list); leg = num(m.leg, 0, G.STOP.length - 2) | 0; goal = num(m.goal, leg + 1, G.STOP.length - 1) | 0; if (m.state === 'lobby') { if (state === 'end' || state === 'wait') { state = 'lobby'; G.net(); } note('รอเจ้าของห้องเริ่ม'); } return lobby(); }
    if (m.t === 'go') { setRoster(m.list); leg = num(m.leg, 0, G.STOP.length - 2) | 0; goal = num(m.goal, leg + 1, G.STOP.length - 1) | 0; for (const p of P.values()) Object.assign(p, { fin: 0, buf: [], d: 0 }); return go(num(m.ms, 500, 9000), num(m.seed, 0, 4294967295)); }
    if (m.t === 'w') { if (racing()) G.world.got(G.world.clean(m)); return; }
    if (m.t === 'S') { for (const [id, s] of Array.isArray(m.a) ? m.a.slice(0, MAX) : []) { const p = P.get(String(id)); if (p && id !== me) take(p, s); } return; }
    const p = P.get(String(m.id)); if (m.t === 'y' && p) return shout(p, String(m.k).slice(0, 80)); if (m.t === 'fin' && p) { if (!p.fin) { p.fin = num(m.ms, 1, 36e5); G.toast(`${p.n} เข้าเส้นชัย ที่ ${rows().filter(q => q.fin).length}`, p.c, 2); } results = rank(); return panel(); }
    if (m.t === 'end') { for (const [id, f] of Array.isArray(m.r) ? m.r.slice(0, MAX) : []) { const q = P.get(String(id)); if (q) q.fin = num(f, 0, 36e5); } conclude(); }
  }
  const clean2 = s => String(s ?? '').slice(0, 80);
  // ---------- ระหว่างแข่ง ----------
  function go(ms, seed) { state = 'race'; results = null; startAt = performance.now() + ms; const r = rows().sort((a, b) => a.i - b.i); G.race(leg, r.findIndex(p => p.id === me), r.length, { seed, goal, me: P.get(me).i }); panel(); tell = 9; }
  let tell = 9; const wait = () => state === 'race' && performance.now() < startAt;
  function take(p, s) { if (!Array.isArray(s)) return; const o = { t: performance.now(), d: num(s[0], 0, G.STOP[G.STOP.length - 1] + 60), x: num(s[1], -12, 40), v: num(s[2], -5, 50), lx: num(s[3], -9, 9), f: num(s[4], 0, 255) | 0, c: s.length > 6 ? [num(s[5], -200, 200), num(s[6], -12, 40)] : null }; p.at = o.t; p.buf.push(o); if (p.buf.length > 12) p.buf.shift(); }
  let odd = false;
  function mates() { const now = performance.now(), o = []; for (const p of P.values()) { if (p.id === me) continue; const b = p.buf[p.buf.length - 1]; o.push(b ? { i: p.i, d: b.d + b.v * Math.min(.5, (now - b.t) / 1000 + .05), x: b.x, v: b.v } : { i: p.i, d: G.S.d0, x: 99, v: 0 }); } return o; }
  function tick() {
    const now = performance.now(), S = G.S; if (now - lastTick > 4000) { heard = now; for (const p of P.values()) p.at = now; } lastTick = now; // เครื่องเราเองเพิ่งตื่น อย่าเพิ่งโทษเพื่อน
    if (racing()) { const f = (S.boost ? 1 : 0) | (G.braking() ? 2 : 0) | (S.sig === -1 ? 4 : S.sig === 1 ? 8 : 0), s = [+S.d.toFixed(2), +S.x.toFixed(2), +S.v.toFixed(2), +(S.vx || 0).toFixed(2), f], cop = G.cop(); if (cop) s.push(+(cop.d - S.d).toFixed(1), +cop.x.toFixed(2)); if (odd = !odd) { const w = G.world.pack(); if (w) host ? spread(w) : put(up, w); } if (host) { const a = [[me, s]]; for (const p of P.values()) if (p.id !== me && p.buf.length) { const b = p.buf[p.buf.length - 1]; a.push([p.id, [+b.d.toFixed(2), +b.x.toFixed(2), +b.v.toFixed(2), +b.lx.toFixed(2), b.f, ...(b.c || [])]]); } all({ t: 'S', a }); verdict(); } else put(up, { t: 's', s }); }
    else if (!host && now - sendT > 3000) { sendT = now; put(up, { t: 's', s: [0, 0, 0, 0, 0] }); }
    if (peer && state !== 'wait' && peer.disconnected && !peer.destroyed && now - joinAt > 4000) { joinAt = now; try { peer.reconnect(); } catch { } } // กลับจากแอปอื่นแล้วต่อตัวจับคู่ใหม่ เพื่อนถึงจะเข้าห้องได้
    if (host && now - sendT > 3000) { sendT = now; all({ t: 'hb' }); } if (!host && state !== 'wait' && now - heard > (state === 'race' || state === 'done' ? 15000 : 90000)) return fail('ขาดการติดต่อกับเจ้าของห้อง');
    if (host) for (const [id, c] of conns) { const p = P.get(id); if (p && now - p.at > (racing() ? 20000 : 90000)) { gone(id, c); try { c.close(); } catch { } } }
  }
  function finish() { if (state !== 'race') return; const p = P.get(me); state = 'done'; p.fin = Math.max(1, performance.now() - startAt); if (host) finished(p); else { put(up, { t: 'f', ms: p.fin }); results = rank(); panel(); } }
  const prog = p => p.id === me ? G.S.d : p.d, rank = () => rows().sort((a, b) => a.fin && b.fin ? a.fin - b.fin : a.fin ? -1 : b.fin ? 1 : prog(b) - prog(a));
  function shout(p, k) { if (!G.taunts().includes(k)) return; const gap = Math.abs(prog(p) - G.S.d); G.voice(k, Math.max(.3, 1.1 - gap / 130)); G.cap(p.n, k, 2.6, p.c); }
  function taunt() { if (!racing() || performance.now() < (taunt.t || 0)) return; taunt.t = performance.now() + 1200; const k = G.pickTaunt(); if (!k) return; G.say(k); if (host) all({ t: 'y', id: me, k }); else put(up, { t: 'y', k }); }
  function draw(dt, t) { // วางรถเพื่อน: เล่นย้อนหลัง 0.13 วิให้ลื่น ขาดช่วงก็เดาต่อสั้น ๆ
    if (wait()) { const n = Math.ceil((startAt - performance.now()) / 1000); if (n !== tell && n <= 3) { tell = n; G.toast(String(n), '#ffd23c', .9); G.beep(); } } else if (tell < 9 && tell > 0) { tell = 0; G.toast('ไป!', '#7be06a', 1.1); G.beep(1); }
    const now = performance.now() - 130; for (const p of P.values()) { if (p.id === me) continue; const b = p.buf; if (!racing() || !b.length) { if (p.g) p.g.visible = false; if (p.k) p.k.visible = false; continue; } let i = b.length - 1; while (i > 0 && b[i].t > now) i--; const a = b[i], c = b[i + 1]; let d, x; if (c) { const f = Math.min(1, Math.max(0, (now - a.t) / (c.t - a.t || 1))); d = a.d + (c.d - a.d) * f; x = a.x + (c.x - a.x) * f; } else { const e = Math.min(.4, Math.max(0, now - a.t) / 1000); d = a.d + a.v * e; x = a.x; }
      const last = b[b.length - 1]; p.d = d; p.v = last.v; p.f = last.f; p.cop = last.c; p.lx += (last.lx - p.lx) * Math.min(1, 8 * dt); if (!p.g) p.g = G.rider(p.c); const near = Math.abs(d - G.S.d) < 330; p.g.visible = near; G.chaser(p, near && p.cop, t); if (!near) { p.x = x; continue; }
      const free = G.freeX(d, x), off = free === null ? 0 : free - x; p.off += Math.max(-3.5 * dt, Math.min(3.5 * dt, off - p.off)); p.x = x + p.off; G.place(p, free === null, t);
      if (Math.abs(p.d - G.S.d) < 1.9 && Math.abs(p.x - G.S.x) < .72 && state === 'race' && !wait()) G.S.x += Math.sign(G.S.x - p.x || p.i - 2.5) * 1.6 * dt; } // เบียดกันแล้วดันออก ไม่ทะลุ
    tags(); if ((board.t = (board.t || 0) - dt) < 0) { board.t = .2; board(); }
  }
  const tags = () => { const el = $('tags').children; let n = 0; if (racing()) for (const p of P.values()) { if (p.id === me || !p.g || !p.g.visible || n >= el.length) continue; const q = G.project(p); if (!q) continue; const b = el[n++], far = Math.round(p.d - G.S.d); b.textContent = far > 12 ? `${p.n} ${far} ม.` : p.n; b.style.cssText = `opacity:1;border-color:${p.c};transform:translate(${q[0]}px,${q[1]}px) translate(-50%,-100%)`; } for (; n < el.length; n++) el[n].style.opacity = 0; };
  function board() { const el = $('board'), on = racing() && P.size > 1; el.classList.toggle('hide', !on); if (!on) return; const r = rank(); el.replaceChildren(...r.map((p, i) => { const li = document.createElement('li'), g = Math.round(prog(p) - G.S.d); li.style.borderColor = p.c; if (p.id === me) li.className = 'me'; const a = document.createElement('b'), s = document.createElement('span'); a.textContent = `${i + 1}. ${p.id === me ? 'เรา' : p.n}`; s.textContent = p.fin ? 'ถึงแล้ว' : p.id === me ? '' : !g ? '0 ม.' : (g > 0 ? '+' : '−') + (Math.abs(g) > 999 ? (Math.abs(g) / 1000).toFixed(1) + ' กม.' : Math.abs(g) + ' ม.'); li.append(a, s); return li; })); }
  const clock = ms => `${ms / 60000 | 0}:${String((ms / 1000 | 0) % 60).padStart(2, '0')}.${ms / 100 % 10 | 0}`;
  // ---------- หน้าห้อง ----------
  function open() { G.net(); if (state === 'off') note('เปิดห้องเอง หรือใส่รหัสที่เพื่อนส่งมา'); lobby(); }
  function lobby() { const inRoom = ['lobby', 'end'].includes(state); $('nJoin').classList.toggle('hide', state !== 'off'); $('nRoom').classList.toggle('hide', !inRoom); $('nCode').textContent = code; if (G.touch && navigator.share) $('nLink').textContent = 'ส่งลิงก์ให้เพื่อน'; $('nLink').classList.toggle('hide', !/^http/.test(location.protocol)); $('lobby').classList.toggle('join', state === 'off'); G.course(leg, goal); $('nTitle').textContent = state === 'end' ? 'ผลการแข่ง' : inRoom ? 'ห้องแข่ง' : 'เล่นกับเพื่อน'; const end = state === 'end', list = end && results ? results : rows().sort((a, b) => a.i - b.i);
    $('nList').replaceChildren(...list.map((p, i) => { const li = document.createElement('li'), b = document.createElement('b'), s = document.createElement('span'); li.style.borderColor = p.c; b.textContent = (end ? i + 1 + '. ' : '') + p.n + (p.id === me ? ' (เรา)' : ''); s.textContent = end ? p.fin ? clock(p.fin) : `ยังไม่ถึง เหลือ ${((G.STOP[goal] - prog(p)) / 1000).toFixed(1)} กม.` : p.id === 'h' ? 'เจ้าของห้อง' : ''; li.append(b, s); return li; })); $('nGoal').classList.toggle('hide', end); for (const b of $('nGoals').children) { b.disabled = !host; b.setAttribute('aria-pressed', `${leg},${goal}` === b.dataset.g); } $('nGo').classList.toggle('hide', !host); $('nGo').textContent = end ? 'แข่งอีกรอบ' : P.size < 2 ? 'รอเพื่อน...' : `เริ่มแข่ง ${P.size} คน`; $('nGo').disabled = !end && P.size < 2; if (end) note(host ? '' : 'รอเจ้าของห้องเริ่มรอบใหม่'); }
  function panel() { if (state === 'end') { G.net(); lobby(); } else if (state === 'done') { const k = rank().findIndex(p => p.id === me) + 1; G.toast(k === 1 ? 'เข้าที่ 1!' : `เข้าที่ ${k}`, '#ffd23c', 5); } }
  const courses = [[0, 1], [0, 2], [2, 3], [0, G.STOP.length - 1]].filter(c => c[1] < G.STOP.length); leg = courses[0][0]; goal = courses[0][1];
  $('nGoals').replaceChildren(...courses.map(([a, b]) => { const q = document.createElement('button'); q.dataset.g = `${a},${b}`; q.textContent = `${G.stopName(a)} ถึง ${G.stopName(b)} ${((G.STOP[b] - G.STOP[a]) / 1000).toFixed(1)} กม.`; q.onclick = () => { if (!host) return; leg = a; goal = b; tellRoom(); }; return q; }));
  $('nMake').onclick = () => create(); $('nEnter').onclick = () => join($('nIn').value); $('nIn').onkeydown = e => { e.stopPropagation(); if (e.key === 'Enter') join(e.target.value); }; $('nName').onkeydown = e => e.stopPropagation();
  $('nGo').onclick = () => { if (state === 'end') { state = 'lobby'; results = null; note('ส่งรหัสนี้ให้เพื่อน'); tellRoom(); } else start(); }; $('nOut').onclick = () => { close(); G.menu(); }; $('bTaunt').onclick = e => { taunt(); e.currentTarget.blur(); };
  $('nLink').onclick = async () => { const u = location.href.split('#')[0] + '#room=' + code; if (G.touch && navigator.share) { try { await navigator.share({ title: 'วินซิ่งกรุงเทพ', text: 'มาแข่งกัน รหัสห้อง ' + code, url: u }); } catch { } return; } try { await navigator.clipboard.writeText(u); note('คัดลอกลิงก์แล้ว ส่งให้เพื่อนได้เลย'); } catch { note(u); } };
  const hash = /^#room=([A-Za-z0-9]{5})$/.exec(location.hash); if (hash) { $('nIn').value = hash[1].toUpperCase(); setTimeout(open, 0); }
  return { mates, clock: () => Math.max(0, (performance.now() - startAt) / 1000 + 10), open, wait, draw, finish, taunt, racing, close, get on() { return state !== 'off'; }, get goal() { return goal; }, get state() { return state; }, get code() { return code; }, get me() { return me; }, elapsed: () => Math.max(0, performance.now() - startAt), rank, players: () => rows(), leave() { close(); G.menu(); }, map(f) { if (racing()) for (const p of P.values()) if (p.id !== me && p.buf.length) f(p); } };
}

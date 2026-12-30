'use strict';
// ───────── 좀비 모드 그림 ─────────
// 낮은 카메라: 다리가 안개 낀 도시까지 곧게 뻗음
const ZC = { F: 1, W: 0, H: 0, hy: 0, up: 1 };
function zcam(W, H) { const F = Math.min(H * .86, W * .8); Object.assign(ZC, { F, W, H, hy: H * .17, up: .83 * H * 6.8 / F }); ZBG = null; }
function Z3(x, z, y = 0) { const k = ZC.F / (z + 9); return [ZC.W / 2 + x * k, ZC.hy + (ZC.up - y) * k, k]; }
let ZBG = null;
const zquad = (c, col, x1, z1, x2, z2, y = 0) => { const a = Z3(x1, z1, y), b = Z3(x2, z1, y), d = Z3(x2, z2, y), e = Z3(x1, z2, y); poly(c, col, a[0], a[1], b[0], b[1], d[0], d[1], e[0], e[1]); };
const zwall = (c, col, x, z1, z2, y1, y2) => { const a = Z3(x, z1, y1), b = Z3(x, z2, y1), d = Z3(x, z2, y2), e = Z3(x, z1, y2); poly(c, col, a[0], a[1], b[0], b[1], d[0], d[1], e[0], e[1]); };
function zback(W, H) {
  if (ZBG) return ZBG; const [cv, c] = layer(W, H), R = rng(77), hy = ZC.hy; c.fillStyle = grad(c, 0, 0, 0, hy * 1.3, ['#5d8296', '#a9c6cc', '#cfdfdc']); c.fillRect(0, 0, W, H);
  for (const [n, col, hh] of [[26, '#8eaeb8', .8], [22, '#6f929f', .58], [18, '#53788a', .4]]) for (let i = 0; i < n; i++) { const w = W / n * rndR(R, .5, 1.05), x = i * W / n + rndR(R, -8, 8), h = hy * hh * rndR(R, .35, 1), y = hy + 8; poly(c, col, x, y, x, y - h, x + w * rndR(R, .2, .5), y - h - rndR(R, 0, 14), x + w * .6, y - h + rndR(R, 0, 10), x + w, y - h + rndR(R, -8, 8), x + w, y); c.fillStyle = 'rgba(30,50,62,.22)'; for (let q = 0; q < 7; q++) c.fillRect(x + w * rndR(R, .1, .8), y - h * rndR(R, .15, .9), 4, 6); }
  c.fillStyle = grad(c, 0, hy, 0, H, ['#a5c4ca', '#3f7d94', '#1d4f6d', '#123a55']); c.fillRect(0, hy, W, H - hy); for (let i = 0; i < 240; i++) { const q = R() ** 2, y = hy + 6 + q * (H - hy), w = 8 + q * 90 * R(); c.fillStyle = `rgba(255,255,255,${.05 + R() * .11})`; c.fillRect(R() * W, y, w, 1 + q * 3); }
  // 다리 옆면, 바닥, 갈라진 틈, 차선
  for (const s of [-1, 1]) zwall(c, '#4d4a50', s * 5.3, -4, 90, -1.1, 0); zquad(c, '#8c8688', -5.3, -4, 5.3, 90); zquad(c, '#98928f', -5, -4, 5, 90); zquad(c, '#847d80', -5, -4, -.1, 90);
  for (let i = 0; i < 90; i++) { const x = rndR(R, -4.8, 4.8), z = rndR(R, -2, 40), [px, py, k] = Z3(x, z); c.fillStyle = `rgba(50,42,48,${rndR(R, .06, .2)})`; ell(c, px, py, k * rndR(R, .1, .6), k * rndR(R, .03, .13)); c.fill(); }
  for (let z = -3; z < 80; z += 3) zquad(c, '#e8ddb4', -.07, z, .07, z + 1.5);
  for (let i = 0; i < 9; i++) { const x = rndR(R, .6, 4.6), z = rndR(R, 1, 26), [px, py, k] = Z3(x, z); c.fillStyle = 'rgba(110,22,18,.3)'; ell(c, px, py, k * rndR(R, .3, .7), k * rndR(R, .08, .18)); c.fill(); }
  for (const s of [-1, 1]) { for (let z = 78; z > -3; z -= 2) { const a = Z3(s * 5.1, z), b = Z3(s * 5.1, z, 1.15); c.strokeStyle = '#5b4038'; c.lineWidth = Math.max(1, a[2] * .1); c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke(); } for (const y of [.55, 1.1]) zwall(c, y > 1 ? '#8a6152' : '#6b4a40', s * 5.1, -4, 90, y, y + .12); }
  // 왼쪽 차로의 받침대
  zwall(c, '#5f6673', -.35, ITEM_Z[0] - 1.6, 60, 0, .35); { const a = Z3(-4.9, ITEM_Z[0] - 1.6), b = Z3(-.35, ITEM_Z[0] - 1.6), d = Z3(-.35, ITEM_Z[0] - 1.6, .35), e = Z3(-4.9, ITEM_Z[0] - 1.6, .35); poly(c, '#c9b56a', a[0], a[1], b[0], b[1], d[0], d[1], e[0], e[1]); const n = 9, w = (b[0] - a[0]) / n; for (let i = 0; i < n; i++) poly(c, '#38343c', a[0] + i * w, a[1], a[0] + (i + .5) * w, a[1], a[0] + (i + .85) * w, d[1], a[0] + (i + .35) * w, d[1]); }
  zquad(c, '#737c8b', -4.9, ITEM_Z[0] - 1.6, -.35, 60, .35); for (const z of ITEM_Z) zquad(c, '#5d6573', -4.3, z - 1.1, -.95, z + 1.1, .36);
  c.fillStyle = grad(c, 0, hy - 40, 0, hy + H * .13, ['rgba(207,223,220,0)', 'rgba(207,223,220,.92)', 'rgba(207,223,220,0)']); c.fillRect(0, hy - 40, W, H * .13 + 40); return ZBG = cv;
}
// 거대 로봇: 발밑이 (0,0), 키 약 340
const mechArt = (c, k, a = 0) => {
  k.flip(() => { k.ink('#5b6472', k.bx(26, -120, 40, 74, 10)); k.ink('#f0b429', k.bx(20, -64, 54, 44, 10)); k.ink('#3c434f', k.sm(10, -22, 84, -22, 92, 0, 8, 0)); });
  k.ink('#5b6472', k.bx(-42, -150, 84, 40, 12)); k.ink('#3c434f', k.bx(-16, -136, 32, 40, 6));
  k.flip(() => { k.ink('#5b6472', k.bx(104, -232 + a, 34, 74, 12)); k.ink('#e8ecf2', k.bx(98, -172 + a, 48, 54, 10)); for (const x of [108, 122, 136]) k.ink('#2b303a', k.bx(x - 6, -124 + a, 12, 46, 4)); });
  k.ink('#f0b429', k.sm(-92, -290, 92, -290, 100, -210, 62, -146, -62, -146, -100, -210)); k.ink('#e8ecf2', k.sm(-52, -240, 52, -240, 40, -166, -40, -166)); k.ink('#4fd2ff', k.ov(0, -204, 19)); k.flat('#e9fbff', k.ov(-5, -210, 7));
  k.flip(() => { k.ink('#f0b429', k.sm(82, -304, 146, -298, 154, -232, 90, -226)); k.ink('#3c434f', k.bx(104, -330, 14, 34, 4)); k.ink('#3c434f', k.bx(126, -330, 14, 34, 4)); });
  k.ink('#5b6472', k.sm(-38, -350, 38, -350, 46, -292, -46, -292)); k.ink('#ff5a3c', k.bx(-28, -330, 56, 16, 7));
};
const ZPIC = {};
function zPic(kind, lock) {
  const id = kind + (lock ? 1 : 0); if (ZPIC[id]) return ZPIC[id]; const v = ZPIC[id] = document.createElement('canvas'); v.width = v.height = 400; const c = v.getContext('2d'); c.translate(200, 380);
  if (kind === 'mech') { c.scale(1.02, 1.02); mechArt(c, pen(c, 8)); }
  else if (kind === 'men') for (const [x, y, s] of [[-78, -46, 100], [78, -46, 100], [0, 0, 122]]) soldier(c, x, y, s * 1.35, 'gun', 0);
  else if (kind === 'rocket') drawArm(c, 'rocket', 0, 0, 205);
  else {
    c.fillStyle = 'rgba(30,30,50,.22)'; ell(c, 0, -8, 130, 24); c.fill(); const k = pen(c, 8); c.translate(0, -150);
    if (kind === 'drone') { k.flip(() => { k.line(INK, 20, 30, -10, 118, -46); k.line('#7b8594', 9, 30, -10, 118, -46); k.ink('#dfe6ee', k.ov(120, -58, 58, 13)); k.ink('#3c434f', k.bx(111, -60, 18, 26, 5)); }); k.ink('#2f76cf', k.sm(-62, -44, 62, -44, 72, 20, 0, 52, -72, 20)); k.ink('#ff5a3c', k.ov(0, 2, 20)); k.ink('#3c434f', k.bx(-10, 40, 20, 46, 5)); }
    else {
      c.rotate(-.42); if (kind === 'mg') { k.ink('#3c434f', k.bx(20, -30, 160, 14, 5)); k.ink('#5b6472', k.bx(20, -14, 160, 14, 5)); k.ink('#3c434f', k.bx(20, 2, 160, 14, 5)); k.ink('#f0b429', k.bx(150, -36, 18, 58, 5)); k.ink('#f0b429', k.sm(-90, -44, 40, -44, 40, 34, -90, 34)); k.ink('#5b6472', k.bx(-66, 26, 60, 64, 10)); k.ink('#3c434f', k.bx(-140, -22, 58, 30, 8)); }
      if (kind === 'shot') { k.ink('#5b6472', k.bx(-10, -26, 188, 20, 8)); k.ink('#5b6472', k.bx(-10, -6, 188, 20, 8)); k.ink('#b06f35', k.bx(40, 10, 84, 26, 10)); k.ink('#8a4f28', k.sm(-170, -4, -60, -30, 0, -28, 0, 20, -60, 20, -160, 56)); k.ink('#f0b429', k.bx(-30, -30, 26, 48, 6)); }
      if (kind === 'flame') { k.ink('#3c434f', k.bx(0, -20, 150, 26, 8)); k.ink('#5b6472', k.sm(140, -34, 180, -30, 180, 16, 140, 20)); flash(c, 206, -8, 40); k.ink('#d8432f', k.bx(-120, -56, 120, 46, 22)); k.ink('#d8432f', k.bx(-120, -6, 120, 46, 22)); k.ink('#f0b429', k.bx(-76, -60, 18, 104, 5)); }
    }
  }
  if (lock) { c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'source-atop'; c.fillStyle = 'rgba(232,238,246,.78)'; c.fillRect(0, 0, 400, 400); } return v;
}
const ZBOSS = { hue: [70, .75, -.08] };
function zitem(c, r, i) {
  const a = r.items[i], z = ITEM_Z[i] + 6 * r.slide, [x, y, k] = Z3(-2.62, z, .36), s = k * (a.k === 'mech' ? 6.4 : 4), top = y - s * .95, f = i ? 0 : clamp(1 - a.hp / a.hp0, 0, 1), j = a.flash > 0 ? Math.sin(r.t * 90) * k * .04 : 0;
  c.drawImage(zPic(a.k, true), x - s / 2 + j, top, s, s); if (f > 0) { const sy = 400 * (.95 - .92 * f); c.drawImage(zPic(a.k, false), 0, sy, 400, 400 - sy, x - s / 2 + j, top + s * sy / 400, s, s * (1 - sy / 400)); c.fillStyle = 'rgba(150,235,255,.95)'; c.fillRect(x - s * .36, top + s * sy / 400 - 1.5, s * .72, 3); }
  if (i) return; label(c, fmt(Math.ceil(Math.max(0, a.hp))), x, y - k * .35, k * 1.05, '#fff'); badge(c, ITEMS[a.k].name + (r.have[a.k] && a.k !== 'men' ? ' +' + r.have[a.k] : ''), x, y + k * .75, '#7a4bb0', Math.max(13, k * .36));
}
function drawZ(c, r, W, H) {
  if (ZC.W !== W || ZC.H !== H) zcam(W, H); const sh = r.shake * 10, bg = zback(W, H); c.save(); if (sh) c.translate(rnd(-sh, sh), rnd(-sh, sh)); c.drawImage(bg, 0, 0, W, H);
  const L = [], put = (z, f) => L.push([z, f]);
  for (let i = r.items.length - 1; i >= 0; i--) put(ITEM_Z[i] + 6 * r.slide, () => zitem(c, r, i));
  for (const g of r.gates) put(g.z, () => { const a = Z3(.15, g.z), b = Z3(4.85, g.z), t = Z3(0, g.z, 1.9)[1], col = g.v < 0 ? '#d2402f' : '#2b7fd6', w = b[0] - a[0], h = a[1] - t; c.globalAlpha = .86; c.fillStyle = g.flash > 0 ? shade(col, .25) : col; rr(c, a[0], t, w, h * .86, 6); c.fill(); c.globalAlpha = 1; c.strokeStyle = '#fff'; c.lineWidth = 2; c.stroke(); c.fillStyle = shade(col, -.5); c.fillRect(a[0] - 3, t - 4, 6, h + 4); c.fillRect(b[0] - 3, t - 4, 6, h + 4); label(c, (g.v < 0 ? '−' : '+') + Math.abs(g.v), (a[0] + b[0]) / 2, t + h * .43, h * .62, '#fff', shade(col, -.6)); });
  for (const z of r.zs) put(z.z, () => {
    const [x, y0, k] = Z3(z.x, z.z), y = y0 + (z.up > 0 ? k * z.up * 2.6 : 0);
    if (z.k === 4) { const w = k * .92, h = k * 1.25, cc = z.flash > 0 ? '#ff9a7a' : '#d8432f'; shadow(c, x, y, k * .6); c.fillStyle = INK; rr(c, x - w / 2 - k * .05, y - h - k * .1, w + k * .1, h + k * .2, k * .16); c.fill(); c.fillStyle = cc; rr(c, x - w / 2, y - h, w, h + k * .04, k * .12); c.fill(); c.fillStyle = shade('#d8432f', -.35); c.fillRect(x - w / 2, y - h * .72, w, k * .09); c.fillRect(x - w / 2, y - h * .3, w, k * .09); c.fillStyle = shade('#d8432f', .3); ell(c, x, y - h, w / 2, k * .14); c.fill(); poly(c, '#ffd23c', x, y - h * .7, x + k * .24, y - h * .3, x - k * .24, y - h * .3); c.fillStyle = INK; c.fillRect(x - k * .025, y - h * .58, k * .05, k * .2); return; }
    if (z.k === 3) { drawGiant(c, x, y, k * 1.35, r.t, { base: '늪거인 무크', pal: ZBOSS.hue, fx: 'mist', flash: z.flash }); const w = k * 4, yy = y - k * 6.2; c.fillStyle = 'rgba(31,20,30,.85)'; c.fillRect(x - w / 2 - 2, yy - 2, w + 4, Math.max(6, k * .3) + 4); c.fillStyle = '#e2402f'; c.fillRect(x - w / 2, yy, w * z.hp / z.h0, Math.max(6, k * .3)); return; }
    const s = Math.max(6, Math.round(k * [1.55, 1.45, 3][z.k] / 2) * 2), f = Math.floor(r.t * (z.k === 1 ? 9 : 5) + z.s) & 1; c.drawImage(mini(z.k === 1 ? 'zrun' : 'zom', f, s), x - s / 2, y - s * .915, s, s); if (z.k === 2) { c.fillStyle = 'rgba(31,20,30,.8)'; c.fillRect(x - s * .3, y - s * 1.02, s * .6, 6); c.fillStyle = '#e2402f'; c.fillRect(x - s * .3, y - s * 1.02, s * .6 * z.hp / z.h0, 6); }
  });
  const m = Math.min(46, r.n), Rr = r.rad; for (let i = 0; i < m; i++) { const q = Math.sqrt((i + .5) / m) * Rr, a = i * 2.39996, x = r.x + Math.cos(a) * q, z = Math.sin(a) * q * .8; put(z, () => { const [px, py, k] = Z3(x, z), s = Math.round(k * .7) * 2; c.drawImage(mini(r.wp === 'gun' ? 'gun' : 'g' + r.wp, Math.floor(r.t * 6 + i) & 1, s), px - s / 2, py - s * .915, s, s); if (r.kick > .5 && (i + Math.floor(r.t * 20)) % 3 === 0) flash(c, px + s * .13, py - s * .74, s * .1); }); }
  if (r.have.mech && !r.over) put(.6, () => { const [x, y, k] = Z3(r.mx, .6), s = k * 3.9; shadow(c, x, y, k * 1.3); c.drawImage(zPic('mech', false), x - s / 2, y - s * .95 - Math.abs(Math.sin(r.t * 5)) * k * .08, s, s); if (r.kick > .4) for (const d of [-1, 1]) flash(c, x + d * s * .31, y - s * .19, k * .35); });
  L.sort((a, b) => b[0] - a[0]); let bi = 0; const bs = r.bs.slice().sort((a, b) => b.z - a.z);
  const BC = { gun: ['rgba(255,150,40,.5)', '#fff2b0', .17], mg: ['rgba(255,190,40,.55)', '#fff7c0', .13], shot: ['rgba(255,110,50,.6)', '#ffe0b0', .24], rocket: ['rgba(120,150,255,.55)', '#eaf0ff', .26], flame: ['rgba(255,80,20,.7)', '#ffd060', .36] }[r.wp];
  const shots = to => { for (; bi < bs.length && bs[bi].z >= to; bi++) { const b = bs[bi], p = Z3(b.x, b.z, .7), q = Z3(b.x, b.z - (b.big ? 2.2 : 1.6), .7); c.lineCap = 'round'; c.strokeStyle = b.big ? 'rgba(90,220,255,.5)' : r.fever > 0 ? 'rgba(255,70,30,.75)' : BC[0]; c.lineWidth = Math.max(2, p[2] * (b.big ? .3 : BC[2] * (r.fever > 0 ? 1.6 : 1))); c.beginPath(); c.moveTo(q[0], q[1]); c.lineTo(p[0], p[1]); c.stroke(); c.strokeStyle = b.big ? '#eaffff' : BC[1]; c.lineWidth *= .45; c.stroke(); } };
  for (const [z, f] of L) { shots(z); f(); } shots(-99);
  if (r.burning) { const [x, y, k] = Z3(r.x, 1, .6); for (const [w, col, a] of [[1.5, '#ff5a1f', .5], [1, '#ff9a2a', .7], [.45, '#fff0b0', .9]]) { const e = Z3(r.x, 6.5, .5), j = Math.sin(r.t * 38) * .2; c.globalAlpha = a; poly(c, col, x - k * .1, y, x + k * .1, y, e[0] + e[2] * (w + j), e[1], e[0] - e[2] * (w - j), e[1]); } c.globalAlpha = 1; }
  for (let i = 0; i < Math.min(3, r.have.drone || 0); i++) { const [x, y, k] = zdrone(r, i), s = k * 1.5; c.drawImage(zPic('drone', false), x - s / 2, y - s * .62, s, s); }
  for (const q of r.shells) { const m = q.t / .7, at = m => Z3(mix2(q.x0, q.x, m), mix2(1, q.z, m), .8 + Math.sin(m * Math.PI) * 4), a = at(m), b = at(Math.max(0, m - .12)); c.strokeStyle = 'rgba(255,240,210,.8)'; c.lineWidth = a[2] * .2; c.beginPath(); c.moveTo(b[0], b[1]); c.lineTo(a[0], a[1]); c.stroke(); c.fillStyle = '#e2503d'; c.beginPath(); c.arc(a[0], a[1], a[2] * .18, 0, 7); c.fill(); }
  if (r.air) { const q = r.air, z = -6 + q.t * 26, [x, y, k] = Z3(2.5, Math.max(-5, z), 7); if (z < 70) { shadow(c, Z3(2.5, Math.max(-3, z))[0], Z3(2.5, Math.max(-3, z))[1], k * 1.6); poly(c, '#3c434f', x, y - k * 2.2, x + k * .5, y - k * .3, x + k * 3.4, y + k * .8, x + k * .5, y + k * .7, x + k * 1.1, y + k * 1.7, x, y + k * 1.3, x - k * 1.1, y + k * 1.7, x - k * .5, y + k * .7, x - k * 3.4, y + k * .8, x - k * .5, y - k * .3); poly(c, '#6d7786', x, y - k * 2, x + k * .22, y + k * 1, x - k * .22, y + k * 1); for (const d of [-.3, .3]) flash(c, x + d * k, y + k * 1.5, k * .35); } }
  for (const f of r.fx) {
    const [x, y, k] = Z3(f.x, f.z, f.y), m = clamp(f.t / .6, 0, 1); if (f.k === 'p') { c.globalAlpha = 1 - m; c.fillStyle = f.c; c.beginPath(); c.arc(x, y, k * .09 * f.r, 0, 7); c.fill(); }
    else if (f.k === 't') { c.globalAlpha = clamp(3 - f.t * 2.5, 0, 1); const fs = Math.max(16, k * .5) * f.size, hw = Math.min(W / 2, f.s.length * fs * .5 + 8); label(c, f.s, clamp(x, hw, W - hw), y, fs, f.c); }
    else if (f.k === 'x') { c.globalAlpha = 1 - m; c.fillStyle = '#ff7a26'; ell(c, x, y, k * f.r * (.5 + m * .7), k * f.r * (.3 + m * .35)); c.fill(); flash(c, x, y - k * .4, k * f.r * (.55 + m * .4)); }
    else if (f.k === 'l') { const a = zdrone(r, f.i); c.globalAlpha = .9; c.strokeStyle = '#7fe6ff'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(x, y); c.stroke(); }
    else if (f.k === 'w') { const q = ease(m), u = Z3(r.x, 0), s = k * mix2(4.4, 1.4, q); c.globalAlpha = m > .8 ? (1 - m) * 5 : 1; c.drawImage(zPic(f.w, false), mix2(x, u[0], q) - s / 2, mix2(y, u[1], q) - Math.sin(q * Math.PI) * k * 2 - s * .95, s, s); } c.globalAlpha = 1;
  }
  c.restore(); if (r.fever > 0) { const a = Math.min(1, r.fever) * (.5 + Math.sin(r.t * 16) * .12), g = c.createRadialGradient(W / 2, H / 2, H * .42, W / 2, H / 2, Math.max(W, H) * .6); g.addColorStop(0, 'rgba(255,190,40,0)'); g.addColorStop(1, `rgba(255,170,30,${a})`); c.fillStyle = g; c.fillRect(0, 0, W, H); }
  if (r.hurt > 0) { const g = c.createRadialGradient(W / 2, H / 2, H * .35, W / 2, H / 2, Math.max(W, H) * .6); g.addColorStop(0, 'rgba(200,20,10,0)'); g.addColorStop(1, `rgba(200,20,10,${.6 * r.hurt})`); c.fillStyle = g; c.fillRect(0, 0, W, H); }
}
function zdrone(r, i) { return Z3(r.x + [-1.5, 1.5, 0][i] + Math.sin(r.t * 2 + i * 2) * .15, .8, 3 + (i === 2 ? .7 : 0) + Math.sin(r.t * 3 + i) * .12); }
function zhud(c, r, W, H) {
  label(c, `물결 ${Math.max(1, r.wave)}`, W / 2, 30, 26, '#fff'); if (r.wave) label(c, r.name, W / 2, 58, 16, '#ffe27a'); badge(c, `처치 ${fmt(r.kills)}`, W - 64, 84, '#c7741a', 15);
  { const w = 180, x = W / 2 - w / 2, on = r.fever > 0, q = on ? r.fever / 6 : r.heat; c.fillStyle = 'rgba(31,40,66,.8)'; rr(c, x - 3, 75, w + 6, 16, 8); c.fill(); if (q > .02) { c.fillStyle = on && Math.sin(r.t * 18) > 0 ? '#fff0a0' : '#ff9a2a'; rr(c, x, 78, w * Math.min(1, q), 10, 5); c.fill(); } label(c, on ? '피버! 화력 2배' : '피버', W / 2, 83, 13, '#fff'); }
  const [x, y, k] = Z3(r.x, 0, 0); badge(c, r.n + '명', x, y + k * .62, '#1f62b0', Math.max(15, k * .26));
  Object.keys(r.have).filter(k => k !== 'men').forEach((k, i) => { const y = 38 + i * 46; c.fillStyle = 'rgba(251,243,223,.92)'; rr(c, 12, y - 20, 42, 42, 9); c.fill(); c.drawImage(zPic(k, false), 13, y - 20, 40, 40); if (r.have[k] > 1) label(c, '×' + r.have[k], 50, y + 15, 14, '#ffe27a'); });
  const b = r.zs.find(z => z.k === 3); if (b && r.t - r.bossT < 5.5) { const a = clamp((r.t - r.bossT - 2.3) * 4, 0, 1) * clamp((5.5 - r.t + r.bossT) * 3, 0, 1), yy = H * .5, h = H * .13; c.globalAlpha = a; c.fillStyle = 'rgba(60,90,20,.88)'; c.fillRect(0, yy - h / 2, W, h); label(c, '다리의 주인이 온다!', W / 2, yy - h * .08, Math.min(54, H * .066), '#fff', '#1d2b08'); label(c, '닿으면 끝납니다', W / 2, yy + h * .3, 17, '#ffe27a', '#1d2b08'); c.globalAlpha = 1; }
  if (r.t < 8) { label(c, '왼쪽을 쏘면 무기가 풀리고, 오른쪽에서는 좀비가 옵니다', W / 2, H * .93 - 12, 20, '#fff'); label(c, '빨간 드럼통을 쏘면 한꺼번에 날아갑니다. 빨간 숫자 문은 쏠수록 커지니 키워서 맞으세요', W / 2, H * .93 + 16, 15, '#ffd9cf'); }
}

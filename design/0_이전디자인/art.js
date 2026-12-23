'use strict';
// ───────── 그림: 이미지 파일 없이 캔버스로 ─────────
const FONT = '"Apple SD Gothic Neo","Noto Sans KR",sans-serif';
function grad(c, x, y, x2, y2, cs) { const g = c.createLinearGradient(x, y, x2, y2); cs.forEach((v, i) => g.addColorStop(i / (cs.length - 1), v)); return g; }
function ell(c, x, y, rx, ry) { c.beginPath(); c.ellipse(x, y, Math.max(0, rx), Math.max(0, ry), 0, 0, 7); }
function rr(c, x, y, w, h, r) { c.beginPath(); c.roundRect(x, y, w, h, r); }
function poly(c, col, ...p) { c.fillStyle = col; c.beginPath(); for (let i = 0; i < p.length; i += 2) i ? c.lineTo(p[i], p[i + 1]) : c.moveTo(p[0], p[1]); c.closePath(); c.fill(); }
function label(c, s, x, y, size, col, line = 'rgba(24,22,36,.85)') { c.font = `800 ${size}px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.strokeStyle = line; c.lineWidth = Math.max(2, size * .2); c.strokeText(s, x, y); c.fillStyle = col; c.fillText(s, x, y); }
function badge(c, s, x, y, col, size) { c.font = `800 ${size}px ${FONT}`; const w = c.measureText(s).width + size * .9; c.fillStyle = col; rr(c, x - w / 2, y - size * .72, w, size * 1.44, size * .4); c.fill(); c.strokeStyle = '#fff'; c.lineWidth = Math.max(1, size * .09); c.stroke(); c.fillStyle = '#fff'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(s, x, y + size * .06); }
function shade(h, k) { const n = parseInt(h.slice(1), 16), f = v => clamp(Math.round(k > 0 ? v + (255 - v) * k : v * (1 + k)), 0, 255); return `rgb(${f(n >> 16)},${f(n >> 8 & 255)},${f(n & 255)})`; }
const shadow = (c, x, y, rx) => { c.fillStyle = 'rgba(30,30,50,.22)'; ell(c, x, y, rx, rx * .32); c.fill(); };

// 병사는 자주 그리므로 미리 그려 둔 스프라이트 사용
const SPR = {};
function sprite(kind, f) {
  const k = kind + f; if (SPR[k]) return SPR[k]; const v = SPR[k] = document.createElement('canvas'); v.width = v.height = 96; const c = v.getContext('2d'); c.translate(48, 88); c.scale(1.5, 1.5);
  const me = kind !== 'foe', A = me ? '#2f76cf' : '#c93f30', B = me ? '#1d4f94' : '#8e2519', st = f ? 3 : -3;
  c.fillStyle = 'rgba(30,30,50,.25)'; ell(c, 0, 0, 12, 4); c.fill(); c.fillStyle = '#4a3423'; c.fillRect(-6, -9 + Math.max(0, st), 5, 9 - Math.max(0, st)); c.fillRect(1, -9 + Math.max(0, -st), 5, 9 - Math.max(0, -st));
  c.fillStyle = A; rr(c, -9, -28, 18, 21, 5); c.fill(); c.fillStyle = B; c.fillRect(-9, -14, 18, 4);
  if (me) { c.fillStyle = '#6b4a2c'; rr(c, -5, -27, 10, 12, 2); c.fill(); c.fillStyle = '#f2c9a0'; c.beginPath(); c.arc(0, -35, 8, 0, 7); c.fill(); c.fillStyle = '#c3ccd6'; c.beginPath(); c.arc(0, -36, 9, 0, 7); c.fill(); c.fillStyle = '#98a4b1'; c.fillRect(-1.5, -46, 3, 16); if (kind === 'me') { c.strokeStyle = '#7a4a25'; c.lineWidth = 2.6; c.beginPath(); c.moveTo(6, -27); c.quadraticCurveTo(13, -42, 20, -27); c.stroke(); c.strokeStyle = '#f2ead6'; c.lineWidth = 1; c.beginPath(); c.moveTo(6, -27); c.lineTo(20, -27); c.stroke(); poly(c, '#eef3f7', 10.5, -40, 15.500, -40, 13, -46); c.fillStyle = '#5c3b1f'; c.fillRect(12.300, -41, 1.500, 18); }
    else { c.fillStyle = '#5c3b1f'; rr(c, 8, -24, 5.500, 13, 2); c.fill(); c.fillStyle = '#39404c'; c.fillRect(9, -46, 3.500, 24); c.fillStyle = '#707b89'; c.fillRect(9, -46, 1.200, 24); c.fillStyle = '#d7a83e'; c.fillRect(8.500, -30, 4.500, 2); } }
  else { c.fillStyle = '#f0c49a'; c.beginPath(); c.arc(0, -34, 8, 0, 7); c.fill(); c.fillStyle = '#4a4048'; c.beginPath(); c.arc(0, -36, 9, 3.14, 0); c.fill(); c.fillRect(-9, -37, 18, 3); poly(c, '#e9dcc0', -8, -40, -14, -47, -5, -43); poly(c, '#e9dcc0', 8, -40, 14, -47, 5, -43); c.fillStyle = '#241a1a'; c.fillRect(-4, -33, 2.5, 3); c.fillRect(2, -33, 2.5, 3); c.fillStyle = '#7a4a2b'; c.beginPath(); c.arc(-8, -17, 7, 0, 7); c.fill(); c.fillStyle = '#d9c08a'; c.beginPath(); c.arc(-8, -17, 3, 0, 7); c.fill(); }
  return v;
}
function soldier(c, x, y, s, kind, t) { const z = s * 1.75, f = Math.sin(t) > 0 ? 1 : 0; c.drawImage(sprite(kind, f), x - z / 2, y - z * .92 - Math.abs(Math.sin(t)) * s * .08, z, z); }

const THEMES = [
  { name: '푸른 해안', sea: ['#3f9fd6', '#1f6fb4'], foam: 'rgba(255,255,255,.28)', road: '#d9c8a6', line: 'rgba(110,80,45,.16)', wall: '#e6d7b8', wallD: '#b89f75', tower: '#d8c6a0' },
  { name: '노을 사막', sea: ['#e8a85c', '#c97b3c'], foam: 'rgba(255,240,200,.28)', road: '#e6cfa0', line: 'rgba(120,70,30,.16)', wall: '#d9a56c', wallD: '#a56c3c', tower: '#cf9659' },
  { name: '얼음 협곡', sea: ['#9cc9e2', '#5d93bd'], foam: 'rgba(255,255,255,.5)', road: '#dfe8ee', line: 'rgba(60,90,120,.14)', wall: '#f1f7fa', wallD: '#93aabd', tower: '#d5e2ea' },
  { name: '마왕의 성', sea: ['#d9532c', '#7d2418'], foam: 'rgba(255,210,90,.4)', road: '#8d7f86', line: 'rgba(30,15,25,.22)', wall: '#655862', wallD: '#3c3039', tower: '#54474f' },
];
const theme = L => THEMES[Math.min(3, Math.floor((L - 1) / 5))];

function drawGiant(c, x, y, s, t, o) {
  const b = Math.sin(t * 2.2) * s * .05, up = o.zone ? clamp(1 - o.zone.t / o.zone.t0, 0, 1) : 0, g = o.flash > 0 ? shade(o.skin, .45) : o.skin, gd = shade(o.skin, -.22), cloth = o.king ? '#5b2a7a' : '#6c2b22'; shadow(c, x, y, s * 1.5);
  if (o.king) poly(c, '#8e1f2c', x - s * .9, y - s * 2.3 + b, x + s * .9, y - s * 2.3 + b, x + s * 1.45, y - s * .05, x - s * 1.45, y - s * .05);
  for (const d of [-1, 1]) { c.fillStyle = gd; rr(c, x + d * s * .45 - s * .27, y - s * .85, s * .54, s * .85, s * .15); c.fill(); c.fillStyle = '#4b3527'; rr(c, x + d * s * .45 - s * .32, y - s * .28, s * .64, s * .3, s * .1); c.fill(); }
  c.fillStyle = g; rr(c, x - s * 1.02, y - s * 2.5 + b, s * 2.04, s * 1.9, s * .6); c.fill(); c.fillStyle = gd; c.fillRect(x - s * .03, y - s * 2.1 + b, s * .06, s * .7); for (const d of [-1, 1]) { c.strokeStyle = gd; c.lineWidth = s * .06; c.beginPath(); c.arc(x + d * s * .42, y - s * 2.0 + b, s * .3, .3, 2.8); c.stroke(); }
  c.fillStyle = cloth; c.fillRect(x - s, y - s * 1.1 + b, s * 2, s * .42); c.fillStyle = '#d7a83e'; rr(c, x - s * .24, y - s * 1.17 + b, s * .48, s * .54, s * .08); c.fill();
  if (o.wpn === 'sword' || o.king) for (const d of [-1, 1]) { c.fillStyle = '#7d8792'; ell(c, x + d * s * .95, y - s * 2.3 + b, s * .46, s * .34); c.fill(); poly(c, '#b9c4ce', x + d * s * .8, y - s * 2.55 + b, x + d * s * 1.1, y - s * 2.55 + b, x + d * s * 1.15, y - s * 2.95 + b); }
  c.strokeStyle = g; c.lineWidth = s * .44; c.lineCap = 'round'; c.beginPath(); c.moveTo(x - s * .95, y - s * 2.1 + b); c.lineTo(x - s * 1.42, y - s * 1.25 + b); c.stroke();
  const hx = x + s * 1.38, hy = y - s * (1.25 + up * 1.8) + b; c.beginPath(); c.moveTo(x + s * .95, y - s * 2.1 + b); c.lineTo(hx, hy); c.stroke(); giantWeapon(c, o.wpn, hx, hy, s);
  c.fillStyle = g; c.beginPath(); c.arc(x, y - s * 2.82 + b, s * .64, 0, 7); c.fill();
  if (o.king) { poly(c, '#e6b93f', x - s * .6, y - s * 3.15 + b, x + s * .6, y - s * 3.15 + b, x + s * .74, y - s * 3.85 + b, x + s * .34, y - s * 3.5 + b, x, y - s * 4 + b, x - s * .34, y - s * 3.5 + b, x - s * .74, y - s * 3.85 + b); c.fillStyle = '#d8324a'; c.beginPath(); c.arc(x, y - s * 3.36 + b, s * .11, 0, 7); c.fill(); }
  else { c.fillStyle = '#4a4048'; c.beginPath(); c.arc(x, y - s * 2.92 + b, s * .68, 3.14, 0); c.fill(); c.fillRect(x - s * .68, y - s * 2.95 + b, s * 1.36, s * .12); for (const d of [-1, 1]) poly(c, '#efe3c6', x + d * s * .5, y - s * 3.1 + b, x + d * s * 1.15, y - s * 3.7 + b, x + d * s * .67, y - s * 2.85 + b); }
  c.fillStyle = up > 0 ? '#ff5a2a' : '#ffdf5a'; for (const d of [-1, 1]) poly(c, c.fillStyle, x + d * s * .12, y - s * 2.7 + b, x + d * s * .42, y - s * 2.86 + b, x + d * s * .38, y - s * 2.64 + b);
  c.fillStyle = '#3a1c18'; rr(c, x - s * .28, y - s * 2.5 + b, s * .56, s * .15, s * .05); c.fill(); for (const d of [-1, 1]) poly(c, '#fff', x + d * s * .2 - s * .05, y - s * 2.5 + b, x + d * s * .2 + s * .05, y - s * 2.5 + b, x + d * s * .2, y - s * 2.66 + b);
}
function giantWeapon(c, k, x, y, s) {
  c.strokeStyle = '#5c3b1f'; c.lineWidth = s * .15; c.lineCap = 'round'; const top = y - s * 1.2;
  if (k === 'sword') { poly(c, '#dfe6ec', x - s * .2, y - s * .3, x + s * .2, y - s * .3, x + s * .2, top - s * .7, x, top - s * 1.05, x - s * .2, top - s * .7); poly(c, '#aab5bf', x, y - s * .3, x + s * .2, y - s * .3, x + s * .2, top - s * .7, x, top - s * 1.05); c.fillStyle = '#d7a83e'; c.fillRect(x - s * .42, y - s * .38, s * .84, s * .14); c.beginPath(); c.moveTo(x, y - s * .25); c.lineTo(x, y + s * .25); c.stroke(); return; }
  c.beginPath(); c.moveTo(x, y + s * .35); c.lineTo(x, top); c.stroke();
  if (k === 'hammer') { c.fillStyle = '#6f7780'; rr(c, x - s * .55, top - s * .5, s * 1.1, s * .75, s * .12); c.fill(); c.fillStyle = '#a3acb6'; c.fillRect(x - s * .55, top - s * .48, s * 1.1, s * .18); }
  if (k === 'axe') { poly(c, '#dfe6ec', x, top + s * .25, x + s * .75, top + s * .5, x + s * .82, top - s * .5, x, top - s * .2); poly(c, '#aab5bf', x, top + s * .25, x - s * .5, top + s * .35, x - s * .55, top - s * .35, x, top - s * .2); }
  if (k === 'club') { c.strokeStyle = '#7a5230'; c.lineWidth = s * .42; c.beginPath(); c.moveTo(x, y - s * .7); c.lineTo(x, top - s * .2); c.stroke(); for (let i = 0; i < 4; i++) poly(c, '#e9dcc0', x + (i % 2 ? .18 : -.18) * s, top + i * s * .17 - s * .25, x + (i % 2 ? .18 : -.18) * s, top + i * s * .17 - s * .08, x + (i % 2 ? .45 : -.45) * s, top + i * s * .17 - s * .17); }
}

// 부대와 함께 다니는 무기: 뒤에서 본 모습, 발밑이 (x,y)
function drawCannon(c, x, y, s, t, kick = 0) {
  shadow(c, x, y, s * .75); const q = kick * s * .16; c.fillStyle = '#2f3540'; rr(c, x - s * .17, y - s * 1.28 + q, s * .34, s * .85, s * .08); c.fill(); c.fillStyle = '#5d6675'; c.fillRect(x - s * .12, y - s * 1.25 + q, s * .09, s * .75); c.fillStyle = '#c99a35'; rr(c, x - s * .21, y - s * 1.32 + q, s * .42, s * .13, s * .04); c.fill(); c.fillRect(x - s * .2, y - s * .62 + q, s * .4, s * .08);
  c.fillStyle = '#7a4d2a'; rr(c, x - s * .42, y - s * .5, s * .84, s * .2, s * .05); c.fill(); poly(c, '#8f5d34', x - s * .13, y - s * .45, x + s * .13, y - s * .45, x + s * .09, y + s * .04, x - s * .09, y + s * .04); c.fillStyle = '#262b34'; c.beginPath(); c.arc(x, y - s * .46 + q, s * .2, 0, 7); c.fill();
  for (const d of [-1, 1]) { c.fillStyle = '#4b2e18'; ell(c, x + d * s * .48, y - s * .33, s * .14, s * .36); c.fill(); c.fillStyle = '#a9713c'; ell(c, x + d * s * .5, y - s * .33, s * .08, s * .27); c.fill(); c.fillStyle = '#d7a83e'; ell(c, x + d * s * .51, y - s * .33, s * .04, s * .08); c.fill(); }
  if (kick > .55) flash(c, x, y - s * 1.45, s * .42);
}
function drawTank(c, x, y, s, t, kick = 0) {
  shadow(c, x, y, s * 1.15); const q = kick * s * .14, o = (t * 2.4) % 1;
  for (const d of [-1, 1]) { c.fillStyle = '#262b33'; rr(c, x + d * s * .68 - s * .22, y - s * 1.12, s * .44, s * 1.16, s * .12); c.fill(); c.fillStyle = '#565f6c'; for (let i = 0; i < 6; i++) { const k = (i + o) / 6; c.fillRect(x + d * s * .68 - s * .18, y - s * 1.06 + k * s * 1, s * .36, s * .06); } }
  c.fillStyle = '#1d4f94'; rr(c, x - s * .58, y - s * 1.16, s * 1.16, s * 1.08, s * .12); c.fill(); c.fillStyle = '#2f76cf'; rr(c, x - s * .58, y - s * 1.16, s * 1.16, s * .84, s * .12); c.fill(); c.fillStyle = '#1a3f75'; for (const k of [-.36, -.12, .12, .36]) c.fillRect(x + k * s - s * .07, y - s * .25, s * .14, s * .1); for (const d of [-1, 1]) { c.fillStyle = '#e2503d'; c.fillRect(x + d * s * .47 - s * .05, y - s * .25, s * .1, s * .09); }
  c.fillStyle = '#39404c'; rr(c, x - s * .12, y - s * 2 + q, s * .24, s * .95, s * .05); c.fill(); c.fillStyle = '#6d7786'; c.fillRect(x - s * .08, y - s * 1.95 + q, s * .07, s * .85); c.fillStyle = '#262b33'; rr(c, x - s * .18, y - s * 2.05 + q, s * .36, s * .22, s * .05); c.fill();
  c.fillStyle = '#24599f'; ell(c, x, y - s * .86 + q * .4, s * .46, s * .4); c.fill(); c.fillStyle = '#4b92e6'; ell(c, x, y - s * .93 + q * .4, s * .41, s * .34); c.fill(); c.fillStyle = '#ffd86b'; poly(c, '#ffd86b', ...Array.from({ length: 10 }, (_, i) => { const a = -1.571 + i * .6283, r = (i % 2 ? .08 : .18) * s; return [x + Math.cos(a) * r, y - s * .92 + q * .4 + Math.sin(a) * r]; }).flat());
  if (kick > .6) flash(c, x, y - s * 2.2, s * .62);
}
function flash(c, x, y, s) { poly(c, '#ffb13c', ...Array.from({ length: 16 }, (_, i) => { const a = i * .3927, r = (i % 2 ? .45 : 1) * s; return [x + Math.cos(a) * r, y + Math.sin(a) * r]; }).flat()); c.fillStyle = '#fff6cf'; c.beginPath(); c.arc(x, y, s * .4, 0, 7); c.fill(); }
function drawGun(c, x, y, s) { c.save(); c.translate(x, y); c.rotate(-.5); c.fillStyle = '#7a4d2a'; poly(c, '#7a4d2a', -s * .95, s * .02, -s * .3, -s * .1, -s * .2, s * .12, -s * .9, s * .36); c.fillStyle = '#39404c'; c.fillRect(-s * .35, -s * .12, s * 1.3, s * .16); c.fillStyle = '#8c97a6'; c.fillRect(-s * .35, -s * .12, s * 1.3, s * .05); c.fillStyle = '#d7a83e'; c.fillRect(-s * .3, -s * .15, s * .12, s * .24); c.restore(); }

// 돌파 장면. 카메라는 고정 — 좌우로 움직여도 배경이 흔들리지 않음
function drawRun(c, r, W, H) {
  const th = theme(r.level), D = 16, sc = Math.min(H * .094, W * .5 / (ROAD + 1.1)), hor = -H * .1, hg = H * .9;
  const P = (x, z, y = 0) => { const k = D / (z + D), s = sc * k; return [W / 2 + x * s, hor + hg * k - y * s, s]; };
  c.fillStyle = grad(c, 0, 0, 0, H, th.sea); c.fillRect(0, 0, W, H);
  c.strokeStyle = th.foam; c.lineWidth = 3; c.lineCap = 'round'; for (let i = 0; i < 34; i++) { const z = ((i * 2.6 - r.dist) % 88 + 88) % 88 - 6, side = i % 2 ? 1 : -1, [x, y, s] = P(side * (6.6 + (i * 37 % 9) * 1.1 + Math.sin(r.t * .5 + i) * .25), z), w = s * (.6 + i % 3 * .4); c.globalAlpha = clamp((80 - z) / 50, 0, 1); c.beginPath(); c.moveTo(x - w, y); c.quadraticCurveTo(x, y - s * .22, x + w, y); c.stroke(); } c.globalAlpha = 1;
  const quad = (x1, x2, z1, z2, col, y = 0) => { const a = P(x1, z1, y), b = P(x2, z1, y), d = P(x2, z2, y), e = P(x1, z2, y); poly(c, col, a[0], a[1], b[0], b[1], d[0], d[1], e[0], e[1]); };
  const F = 130; for (const d of [-1, 1]) { const a = P(d * (ROAD + .75), F), b = P(d * (ROAD + .75), -5); poly(c, th.wallD, a[0], a[1], b[0], b[1], b[0], b[1] + sc * 2.2, a[0], a[1] + 5); }
  quad(-ROAD - .75, ROAD + .75, F, -5, th.wall); quad(-ROAD, ROAD, F, -5, th.road);
  const off = r.dist % 4; c.strokeStyle = th.line; for (let z = 72; z > -5; z -= 4) { const a = P(-ROAD, z - off), b = P(ROAD, z - off); c.lineWidth = Math.max(1, a[2] * .035); c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke(); for (const x of (Math.round(z / 4) & 1) ? [-2.7, 0, 2.7] : [-1.35, 1.35]) { const p = P(x, z - off), q = P(x, z - off - 4); c.beginPath(); c.moveTo(p[0], p[1]); c.lineTo(q[0], q[1]); c.stroke(); } }
  const L = [], put = (z, f) => L.push([z, f]);
  for (let z = 70; z > -5; z -= 2) { const q = z - r.dist % 2; for (const d of [-1, 1]) put(q, () => { const [x, y, s] = P(d * (ROAD + .4), q); c.fillStyle = th.wallD; c.fillRect(x - s * .36, y - s * .62, s * .72, s * .7); c.fillStyle = th.wall; c.fillRect(x - s * .36, y - s * .82, s * .72, s * .3); }); }
  for (let i = 0; i < 4; i++) { const q = ((i * 24 - r.dist) % 96 + 96) % 96 - 6; if (q < 75) for (const d of [-1, 1]) put(q + .01, () => { const [x, y, s] = P(d * (ROAD + .75), q); c.fillStyle = th.wallD; c.fillRect(x - s * .8, y - s * 2.3, s * 1.6, s * 2.6); c.fillStyle = th.tower; c.fillRect(x - s * .8, y - s * 2.3, s * 1.1, s * 2.6); c.fillStyle = th.wall; for (const k of [-.7, -.15, .4]) c.fillRect(x + k * s, y - s * 2.7, s * .34, s * .45); const f = Math.sin(r.t * 2 + i) * s * .08; c.fillStyle = '#5c3b1f'; c.fillRect(x - s * .04, y - s * 4, s * .08, s * 1.4); poly(c, '#2f78c4', x, y - s * 4, x + s * .8, y - s * 3.75 + f, x, y - s * 3.4); }); }
  for (const f of r.flags) if (f.z < 62) put(f.z, () => drawFlag(c, f, ...P(f.x, f.z)));
  for (const o of r.crates) if (o.z < 62) put(o.z, () => drawCrate(c, o, ...P(o.x, o.z)));
  for (const s of r.saws) if (s.z < 62) put(s.z, () => drawSaw(c, ...P(s.x, s.z), r.t));
  for (const f of r.foes) if (f.z < 58) put(f.z, () => { const p = P(f.x, f.z); soldier(c, p[0], p[1], p[2] * .62, 'foe', r.t * 7 + f.s); if (f.flash > 0) f.flash = 0; });
  const B = r.boss; if (B.z < 62 && B.hp > 0) { put(B.z, () => { const [x, y, s] = P(B.x, B.z); drawGiant(c, x, y, s * (B.king ? 1.5 : 1.25), r.t, B); }); }
  if (B.zone && !r.over) { const q = B.zone, k = clamp(1 - q.t / q.t0, 0, 1); if (q.k === 'half') { quad(q.s > 0 ? 0 : -ROAD, q.s > 0 ? ROAD : 0, B.z - .5, -4, `rgba(222,40,24,${.2 + k * .3})`); const z = B.z - .5 - (B.z + 3) * k; quad(q.s > 0 ? 0 : -ROAD, q.s > 0 ? ROAD : 0, z + .25, z, 'rgba(255,90,60,.85)'); } else { const [x, y, s] = P(q.x, 0); c.fillStyle = 'rgba(222,40,24,.3)'; ell(c, x, y, q.r * s, q.r * s * .72); c.fill(); c.fillStyle = 'rgba(222,40,24,.5)'; ell(c, x, y, q.r * s * k, q.r * s * .72 * k); c.fill(); c.strokeStyle = '#ff5a3c'; c.lineWidth = 3; ell(c, x, y, q.r * s, q.r * s * .72); c.stroke(); } }
  const m = Math.min(r.n, 150), pop = 1 + r.grow * .5; for (let i = 0; i < m; i++) { const a = i * 2.39996, q = .155 * Math.sqrt(i), x = r.x + Math.cos(a) * q, z = Math.sin(a) * q * 1.05; put(z, () => { const p = P(x, z); soldier(c, p[0], p[1], p[2] * .62 * pop, r.gear.gun ? 'gun' : 'me', r.t * 8 + i); }); }
  if (r.gear.cannon) for (const d of [-1, 1]) { const x = clamp(r.x + d * (r.radius * .8 + .45), -ROAD + .4, ROAD - .4), z = r.radius * .5 + .3, g = r.gear.cannon; put(z, () => { const p = P(x, z); drawCannon(c, p[0], p[1], p[2] * .82, r.t, g.shot === d ? g.kick : 0); }); }
  if (r.gear.tank) { const z = r.radius + 1; put(z, () => { const p = P(r.x, z); drawTank(c, p[0], p[1], p[2] * .95, r.over ? 0 : r.t, r.gear.tank.kick); }); }
  for (const s of r.shells) put(s.z, () => { const p = P(s.x, s.z, .75), z = p[2] * (s.w === 'tank' ? .2 : .15), q = P(s.x, s.z - 1.1, .75); c.strokeStyle = 'rgba(90,80,80,.35)'; c.lineWidth = z * 1.3; c.beginPath(); c.moveTo(q[0], q[1]); c.lineTo(p[0], p[1]); c.stroke(); c.fillStyle = '#262b33'; c.beginPath(); c.arc(p[0], p[1], z, 0, 7); c.fill(); c.fillStyle = '#8c97a6'; c.beginPath(); c.arc(p[0] - z * .3, p[1] - z * .3, z * .35, 0, 7); c.fill(); });
  L.sort((a, b) => b[0] - a[0]); for (const l of L) l[1]();
  c.lineCap = 'round'; const fat = Math.sqrt(r.dmg);
  for (const b of r.bul) {
    if (r.gear.gun) { const p = P(b.x, b.z, .4), q = P(b.x, b.z - .75, .4); c.strokeStyle = '#ffd23e'; c.lineWidth = Math.max(1.6, p[2] * .07 * fat); c.beginPath(); c.moveTo(p[0], p[1]); c.lineTo(q[0], q[1]); c.stroke(); }
    else { const p = P(b.x, b.z, .4), q = P(b.x, b.z - .8, .4), w = p[2] * .07 * fat; c.strokeStyle = '#6b4426'; c.lineWidth = Math.max(1.2, p[2] * .035 * fat); c.beginPath(); c.moveTo(p[0], p[1]); c.lineTo(q[0], q[1]); c.stroke(); poly(c, '#f4f8fb', p[0] - w, p[1], p[0] + w, p[1], p[0], p[1] - w * 2.6); poly(c, '#e2503d', q[0] - w, q[1] + w, q[0] + w, q[1] + w, q[0], q[1] - w * 1.2); }
  }
  const [bx, by, bs] = P(r.x, 0, 0); badge(c, String(r.n), bx, Math.min(H - 30, by + bs * (r.radius + .75)), '#1f62b0', Math.max(17, bs * .42) * pop);
  for (const f of r.fx) { const p = P(f.x, Math.max(-4, f.z), f.y); if (f.k === 'b') { const k = f.t / .4, q = f.r * p[2] * (.35 + k * .65); c.globalAlpha = 1 - k; c.fillStyle = '#ff8a2c'; ell(c, p[0], p[1] - q * .25, q, q * .72); c.fill(); c.fillStyle = '#ffe9a0'; ell(c, p[0], p[1] - q * .3, q * .55, q * .42); c.fill(); } else if (f.k === 'p') { c.globalAlpha = 1 - f.t / .5; c.fillStyle = f.c; c.beginPath(); c.arc(p[0], p[1], p[2] * .08, 0, 7); c.fill(); } else { c.globalAlpha = clamp(2.5 - f.t * 2.5, 0, 1); label(c, f.s, p[0], p[1] - bs * .9, Math.max(16, bs * .42) * f.size, f.c); } c.globalAlpha = 1; }
  if (r.hit > 0) { const g = c.createRadialGradient(W / 2, H / 2, H * .35, W / 2, H / 2, H * .8); g.addColorStop(0, 'rgba(200,30,20,0)'); g.addColorStop(1, `rgba(200,30,20,${r.hit * 1.3})`); c.fillStyle = g; c.fillRect(0, 0, W, H); }
}
function drawFlag(c, f, x, y, s) {
  const bad = f.v < 0, col = f.jack ? '#f2b01e' : bad ? '#cf3b2b' : '#2b7fd6', w = s * (f.jack ? 3.2 : 2.3), h = s * (f.jack ? 1.5 : 1);
  c.fillStyle = 'rgba(30,30,50,.2)'; ell(c, x, y, w * .5, s * .16); c.fill(); c.fillStyle = shade(col, -.4); c.fillRect(x - w / 2 - s * .07, y - h - s * .22, s * .14, h + s * .22); c.fillRect(x + w / 2 - s * .07, y - h - s * .22, s * .14, h + s * .22);
  c.fillStyle = col; c.fillRect(x - w / 2, y - h - s * .14, w, h); c.fillStyle = shade(col, .3); c.fillRect(x - w / 2, y - h - s * .14, w, h * .16); label(c, (bad ? '−' : '+') + Math.abs(f.v), x, y - h * .52 - s * .12, s * (f.jack ? 1.1 : .78), '#fff', shade(col, -.55));
}
function drawCrate(c, o, x, y, s) {
  const w = s * 3.3, h = s * 1.5, g = o.flash > 0 ? '#e9bd82' : '#b07a42'; c.fillStyle = 'rgba(30,30,50,.25)'; ell(c, x, y, w * .55, s * .3); c.fill(); c.fillStyle = g; rr(c, x - w / 2, y - h, w, h, s * .1); c.fill(); c.fillStyle = shade('#b07a42', .25); rr(c, x - w / 2, y - h - s * .35, w, s * .5, s * .1); c.fill(); c.fillStyle = shade('#b07a42', -.35); for (const k of [-.5, -.17, .17, .46]) c.fillRect(x + k * w, y - h, s * .13, h); c.fillRect(x - w / 2, y - s * .2, w, s * .16);
  label(c, String(Math.ceil(o.hp)), x, y - h * .5, s * .85, '#fff'); const top = y - h - s * .3;
  if (o.rw === 'gate') badge(c, '+' + o.v, x, y - h - s * .8, '#d99a0c', Math.max(10, s * (o.v === 99 ? .72 : .46)));
  else { if (o.rw === 'gun') drawGun(c, x, top - s * .45, s * .95); if (o.rw === 'cannon') drawCannon(c, x, top, s * .95, 0); if (o.rw === 'tank') drawTank(c, x, top, s * .78, 0); badge(c, WEAPONS[o.rw].name, x, top - s * { gun: 1.3, cannon: 1.65, tank: 1.95, dmg: .5 }[o.rw], '#7a4bb0', Math.max(10, s * .5)); }
}
function drawSaw(c, x, y, s, t) { shadow(c, x, y, s * .8); c.save(); c.translate(x, y - s * .6); c.rotate(t * 4); c.fillStyle = '#8b939c'; c.beginPath(); for (let i = 0; i < 24; i++) { const a = i / 24 * 6.283, r = (i % 2 ? 1 : .76) * s * .85; c.lineTo(Math.cos(a) * r, Math.sin(a) * r); } c.fill(); c.fillStyle = '#d5dce2'; c.beginPath(); c.arc(0, 0, s * .5, 0, 7); c.fill(); c.fillStyle = '#b5301f'; c.beginPath(); c.arc(0, 0, s * .17, 0, 7); c.fill(); c.restore(); }

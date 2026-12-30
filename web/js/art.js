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

const THEMES = [
  { name: '푸른 해안', sea: ['#3f9fd6', '#1f6fb4'], foam: 'rgba(255,255,255,.28)', road: '#d9c8a6', line: 'rgba(110,80,45,.16)', wall: '#e6d7b8', wallD: '#b89f75', tower: '#d8c6a0' },
  { name: '노을 사막', sea: ['#e8a85c', '#c97b3c'], foam: 'rgba(255,240,200,.28)', road: '#e6cfa0', line: 'rgba(120,70,30,.16)', wall: '#d9a56c', wallD: '#a56c3c', tower: '#cf9659' },
  { name: '얼음 협곡', sea: ['#9cc9e2', '#5d93bd'], foam: 'rgba(255,255,255,.5)', road: '#dfe8ee', line: 'rgba(60,90,120,.14)', wall: '#f1f7fa', wallD: '#93aabd', tower: '#d5e2ea' },
  { name: '마왕의 성', sea: ['#d9532c', '#7d2418'], foam: 'rgba(255,210,90,.4)', road: '#8d7f86', line: 'rgba(30,15,25,.22)', wall: '#655862', wallD: '#3c3039', tower: '#54474f' },
  { name: '독안개 늪', sea: ['#5d7a3c', '#2c4524'], foam: 'rgba(190,255,120,.3)', road: '#a7a07a', line: 'rgba(40,50,20,.2)', wall: '#8f9468', wallD: '#5c6240', tower: '#7a8058' },
  { name: '심연의 왕좌', sea: ['#3b2160', '#120a24'], foam: 'rgba(190,120,255,.38)', road: '#6c6280', line: 'rgba(20,10,40,.28)', wall: '#564a6c', wallD: '#2d2540', tower: '#463a5c' },
];
const theme = L => THEMES[Math.min(5, Math.floor((L - 1) / 5))];
// 21~30 보스의 기운: 독안개(초록 거품) / 심연(보랏빛 불꽃)
function aura(c, x, y, s, t, fx) {
  const col = fx === 'mist' ? '120,210,90' : '160,90,255';
  if (c.createRadialGradient) { const g = c.createRadialGradient(x, y - s * 2, s * .4, x, y - s * 2, s * 3.4); g.addColorStop(0, `rgba(${col},.34)`); g.addColorStop(1, `rgba(${col},0)`); c.fillStyle = g; c.fillRect(x - s * 3.5, y - s * 5.5, s * 7, s * 7); }
  for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283, k = (t * .45 + i * .37) % 1; c.fillStyle = `rgba(${col},${(.6 * (1 - k)).toFixed(2)})`; c.beginPath(); c.arc(x + Math.cos(a) * s * (1.3 + k * .6), y - s * .3 - k * s * 3.6, s * (fx === 'mist' ? .16 + .1 * (1 - k) : .1 + .2 * (1 - k)), 0, 7); c.fill(); }
}

function drawGiant(c, x, y, s, t, o) {
  if (o.king) s *= .88; shadow(c, x, y, s * 1.7); if (o.fx) aura(c, x, y, s, t, o.fx);
  if (o.rage) { const a = .35 + Math.sin(t * 9) * .12, g = c.createRadialGradient(x, y - s * 2, s * .3, x, y - s * 2, s * 3.2); g.addColorStop(0, `rgba(255,60,30,${a})`); g.addColorStop(1, 'rgba(255,60,30,0)'); c.fillStyle = g; c.fillRect(x - s * 3.3, y - s * 5.3, s * 6.6, s * 6.6); } c.save(); c.translate(x, y); c.scale(s / 100, s / 100);
  bossArt(c, o.base || o.name, o.flash > 0 ? .12 : o.rage ? .05 : 0, o.pal && hueMap(o.pal), Math.sin(t * 2.2) * 4, o.zone ? clamp(1 - o.zone.t / o.zone.t0, 0, 1) : 0); c.restore();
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

// ── 카메라: 경기장 전체를 위에서 비스듬히 내려다보는 고정 화면 ──
const CAM = { F: 1, cy: 0, W: 0, H: 0 }, CT = 1.02, CH = 34, CD = 12, CC = Math.cos(CT), CS = Math.sin(CT);
function camera(W, H, ax = 0) {
  const d = z => (z + CD) * CC + CH * CS, v = z => (-CH * CC + (z + CD) * CS) / d(z), zb = -1.5;
  const F = Math.min(H / (v(TOP + .8) - v(zb)), (W / 2) * d(ZT) / 10.2, ax ? (W / 2) * d(Z0) / (ax + PAD + .3) : 1e9); Object.assign(CAM, { F, ax, cy: H + v(zb) * F, W, H });   // 전장이 위 끝까지 차고, 가장 바깥 입구까지 보이게
}
// 땅 위 (x, z), 높이 y 인 점의 화면 좌표와 그 자리의 1칸 크기
function P(x, z, y = 0) { const d = (z + CD) * CC + CH * CS - y * CS, k = CAM.F / d; return [CAM.W / 2 + x * k, CAM.cy - (-CH * CC + (z + CD) * CS + y * CC) * k, k]; }
const quad = (c, x1, x2, z1, z2, col, y = 0) => { const a = P(x1, z1, y), b = P(x2, z1, y), d = P(x2, z2, y), e = P(x1, z2, y); poly(c, col, a[0], a[1], b[0], b[1], d[0], d[1], e[0], e[1]); };
const face = (c, x1, z1, x2, z2, y1, y2, col) => { const a = P(x1, z1, y1), b = P(x2, z2, y1), d = P(x2, z2, y2), e = P(x1, z1, y2); poly(c, col, a[0], a[1], b[0], b[1], d[0], d[1], e[0], e[1]); };

// 수천 명을 그리므로 크기별로 줄여 둔 병사 그림을 씀
const MINI = {};
function mini(kind, f, size) {
  const id = kind + f + '_' + size; let v = MINI[id]; if (v) return v;
  v = MINI[id] = document.createElement('canvas'); v.width = v.height = size * 2; const c = v.getContext('2d'); c.imageSmoothingQuality = 'high'; c.drawImage(sprite(kind, f, size < 40), 0, 0, size * 2, size * 2); return v;
}

// 바뀌지 않는 바닥(전장, 구덩이, 길, 광장)은 한 번만 그려 둠. 전장 밖 화면 끝까지는 뒤에서 기다리는 적으로 채움
let BG = null;
function layer(W, H) { const dpr = Math.min(2, devicePixelRatio || 1), v = document.createElement('canvas'); v.width = W * dpr; v.height = H * dpr; const c = v.getContext('2d'); c.setTransform(dpr, 0, 0, dpr, 0, 0); return [v, c]; }
const strip = (c, r, s, j, z0, z1, x0, x1, col, y = 0) => { const L = [], R = []; for (let i = 0; i <= 8; i++) { const z = z0 + (z1 - z0) * i / 8, [l, q] = r.span(s, j, z, true), a = P(l + x0, z, y), b = P(q + x1, z, y); L.push([a[0], a[1]]); R.unshift([b[0], b[1]]); } poly(c, col, ...L.concat(R).flat()); };
function background(r, W, H) {
  const id = r.level + ':' + W + 'x' + H; if (BG && BG.id === id) return BG;
  const [cv, c] = layer(W, H), th = theme(r.level), R = rng(r.level), X = 60, far = TOP + 40, pit = shade(th.sea[1], -.3), pit2 = shade(th.sea[1], -.62);
  c.fillStyle = th.road; c.fillRect(0, 0, W, H);
  c.strokeStyle = th.line; c.lineWidth = 1.5; for (let i = 0; i < 260; i++) { const x = rndR(R, -X / 2, X / 2), z = rndR(R, ZT, TOP + 6), [px, py, k] = P(x, z), w = k * rndR(R, .2, .6); c.beginPath(); c.moveTo(px - w, py); c.lineTo(px + w * .3, py + w * .12); c.lineTo(px + w, py - w * .1); c.stroke(); }
  // 구덩이: 양옆과 길 사이. 뒤쪽 벽은 성벽 아래로 깊게 내려감
  quad(c, -X, X, Z0, ZT, pit); { const a = P(0, ZT)[1], b = P(0, Z0)[1]; c.fillStyle = grad(c, 0, a, 0, b, [pit, pit2, pit2]); c.fillRect(0, a, W, b - a); }
  face(c, -X, ZT, X, ZT, -2.6, 0, shade(th.wallD, -.35)); for (let y = -2.2; y < 0; y += .6) for (let x = -30 + (y * 5 % 1); x < 30; x += 1.6) face(c, x, ZT, x + 1.5, ZT, y, y + .52, shade(th.wallD, -.28 - R() * .1));
  for (let i = 0; i < 46; i++) { const x = rndR(R, -26, 26), z = rndR(R, Z0 + .6, ZT - 3), [px, py, k] = P(x, z), w = k * rndR(R, .15, .45); poly(c, shade(th.wallD, -.5 + R() * .15), px - w, py, px - w * .4, py - w * .8, px + w * .5, py - w * .6, px + w, py + w * .1); }
  // 길: 구덩이 위로 솟은 다리. 가운데를 향한 옆면이 보임
  for (let s = 2; s >= 0; s--) r.lanes[s].forEach((o, j) => {
    const z0 = SEC[s], z1 = SEC[s + 1]; for (let i = 7; i >= 0; i--) { const a = z0 + (z1 - z0) * i / 8, b = z0 + (z1 - z0) * (i + 1) / 8, A = r.span(s, j, a, true), B = r.span(s, j, b, true), q = A[0] + A[1] > 0 ? 0 : 1, e = q ? .25 : -.25; face(c, A[q] + e, a, B[q] + e, b, -1.6, 0, shade(th.wallD, -.45)); }
    strip(c, r, s, j, z0, z1, -.25, .25, th.road);
    c.strokeStyle = th.line; c.lineWidth = 1.5; for (let z = z0 + .5; z < z1; z += .7) { const [l, q] = r.span(s, j, z, true), a = P(l, z), b = P(q, z); c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke(); }
  });
  // 구간이 바뀌는 곳의 이음매 바닥
  for (let s = 1; s < 3; s++) { const lo = r.lanesAt(s - 1, SEC[s]), hi = r.lanesAt(s, SEC[s]), join = (big, small) => big.forEach(([l, q]) => { const o = small.filter(v => Math.min(v[1], q) - Math.max(v[0], l) > .3); if (o.length > 1) quad(c, Math.min(l, o[0][0]) - .25, Math.max(q, o[o.length - 1][1]) + .25, SEC[s] - .3, SEC[s] + .3, th.road); }); if (lo.length !== hi.length) { join(lo, hi); join(hi, lo); } }
  // 무기고 받침: 광장 양옆에서 곧게 뻗은 다리와 울타리
  for (const d of r.depot) { const a = d.x - PAD, b = d.x + PAD, q = d.x > 0 ? a : b, z1 = 11.2; face(c, q, Z0, q, z1, -1.6, 0, shade(th.wallD, -.45)); quad(c, a, b, Z0, z1, shade(th.road, -.1)); for (const z of SLOT) quad(c, a + .2, b - .2, z - .75, z + .75, shade(th.road, -.22)); for (const x of [a, b]) { face(c, x, Z0, x, z1, 0, .4, shade(th.wallD, -.1)); quad(c, x - .1, x + .1, Z0, z1, th.wall, .4); } face(c, a, z1, b, z1, 0, .7, th.wallD); quad(c, a, b, z1, z1 + .25, th.wall, .7); }
  // 광장: 화면 폭 전체
  quad(c, -X, X, -8, Z0, shade(th.road, .12)); c.strokeStyle = th.line; for (let z = Z0 - .9, i = 0; z > -4; z -= .9, i++) { const a = P(-X, z), b = P(X, z); c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke(); for (let x = -24 + (i & 1) * .9; x < 24; x += 1.8) { const p = P(x, z), q = P(x, z + .9); c.beginPath(); c.moveTo(p[0], p[1]); c.lineTo(q[0], q[1]); c.stroke(); } }
  // 전장 밖에서 기다리는 적
  const [bv, b] = layer(W, H), D = r.D; for (let z = far, i = 0; z > ZT + 1.5; z -= D, i++) { if (P(0, z)[1] < -20) continue; for (let x = -X + (i & 1) * D / 2; x < X; x += D) { if (Math.abs(x) < FW && z < TOP) continue; const [px, py, k] = P(x + (R() - .5) * D * .5, z + (R() - .5) * D * .5); if (px < -20 || px > W + 20) continue; const sz = unitPx(k); b.drawImage(mini('foe', i & 1, sz), px - sz / 2, py - sz * .915, sz, sz); } }
  BG = { id, cv, crowd: bv }; return BG;
}
const rndR = (R, a, b) => a + (b - a) * R(), unitPx = k => Math.max(6, Math.round(k * .36) * 2);

function drawRun(c, r, W, H) {
  if (CAM.W !== W || CAM.H !== H || CAM.ax !== r.AX) { camera(W, H, r.AX); BG = null; }
  const sh = r.shake * 10; c.save(); zoomTo(c, r, W, H); if (sh) c.translate(rnd(-sh, sh), rnd(-sh, sh));   // 큰 충돌, 내려치기, 격파 때 화면 흔들림
  const bg = background(r, W, H); c.drawImage(bg.cv, 0, 0, W, H); if (r.over !== 'win') { c.globalAlpha = clamp((r.t - 4) / 2.5, 0, 1); c.drawImage(bg.crowd, 0, 0, W, H); c.globalAlpha = 1; }
  if (r.gauge >= 1 && !r.over) { c.globalAlpha = .2 + Math.sin(r.t * 6) * .06; c.fillStyle = '#ff7a26'; beam(c, r.x, CANNON_Z + .8, TOP, BEAM, 0, 0); c.fill(); c.globalAlpha = 1; }   // 불벼락이 나갈 자리 미리 보기
  const th = theme(r.level), B = r.boss, items = [], put = (z, f) => items.push([z, f]);
  const vis = W / 2 / P(0, ZT + 5)[2];   // 화면에 보이는 전장 반폭
  // 길 벽과 엇갈린 턱: 조금씩 잘라 앞뒤 순서대로
  const WH = .6, inn = shade(th.wallD, -.12);
  r.lanes.forEach((ls, s) => ls.forEach((o, j) => {
    const z0 = SEC[s], z1 = SEC[s + 1], N = 6;
    for (let i = 0; i < N; i++) {
      const a = z0 + (z1 - z0) * i / N, b = z0 + (z1 - z0) * (i + 1) / N, A = r.span(s, j, a, true), Z = r.span(s, j, b, true);
      put(a + .3, () => { for (const q of [0, 1]) { const d = q ? .25 : -.25, x = A[q], x2 = Z[q], sd = x + x2 < 0 ? Math.max(0, d) : Math.min(0, d); if (!i) face(c, Math.min(x, x + d), a, Math.max(x, x + d), a, 0, WH, th.wallD); face(c, x + sd, a, x2 + sd, b, 0, WH, inn); const p = [P(x, a, WH), P(x + d, a, WH), P(x2 + d, b, WH), P(x2, b, WH)]; poly(c, th.wall, ...p.flatMap(v => [v[0], v[1]])); } });
    }
    for (const e of o.ledges) put(e.z - .3, () => {
      const [l, q] = r.span(s, j, e.z, true), w = (q - l) * e.len - .1, x0 = e.side < 0 ? l - .1 : q - w, x1 = e.side < 0 ? l + w : q + .1; face(c, x0, e.z - .3, x1, e.z - .3, 0, WH + .1, th.wallD); face(c, x0, e.z - .3, x1, e.z - .3, WH * .45, WH * .55, inn);
      const sx = e.side < 0 ? x1 : x0; if (sx * e.side > 0) face(c, sx, e.z - .3, sx, e.z + .3, 0, WH + .1, inn); quad(c, x0, x1, e.z - .3, e.z + .3, shade(th.wall, .18), WH + .1);
    });
  }));
  // 성벽: 화면 끝에서 끝까지. 입구마다 바깥으로 벌어진 벽과 탑
  put(ZT + .01, () => {
    const hw = 1.05, X = Math.max(vis + 6, FW), cuts = [-X, ...r.mouths.flatMap(([l, q]) => [l - .1, q + .1]), X];
    for (let i = 0; i < cuts.length; i += 2) { const a = cuts[i], b = cuts[i + 1]; if (b - a < .1) { continue; } face(c, a, ZT - .3, b, ZT - .3, 0, hw, th.wallD); face(c, a, ZT - .3, b, ZT - .3, hw * .5, hw * .58, inn); quad(c, a, b, ZT - .3, ZT + .35, th.wall, hw); const n = Math.max(1, Math.floor((b - a) / 1.1)), st = (b - a) / n; if (b - a > 1) for (let m = 0; m < n; m++) { const x = a + (m + .22) * st; face(c, x, ZT - .3, x + st * .56, ZT - .3, hw, hw + .35, th.wallD); quad(c, x, x + st * .56, ZT - .3, ZT, th.tower, hw + .35); } }
    r.mouths.forEach(([l, q], m) => { for (const x of [l - .2, q + .2]) { face(c, x - .32, ZT - .4, x + .32, ZT - .4, 0, 1.6, th.wallD); quad(c, x - .32, x + .32, ZT - .4, ZT + .25, th.tower, 1.6); } });
  });
  // 광장 앞 난간: 길 입구만 열려 있음
  put(Z0 - .02, () => { const X = vis + 6, cuts = [-X, -r.AX - PAD, -r.AX + PAD, ...r.lanesAt(0, Z0).flatMap(([l, q]) => [l - .15, q + .15]), r.AX - PAD, r.AX + PAD, X]; for (let i = 0; i < cuts.length; i += 2) { const a = cuts[i], b = cuts[i + 1]; if (b - a < .1) continue; face(c, a, Z0 - .15, b, Z0 - .15, 0, .45, th.wallD); quad(c, a, b, Z0 - .15, Z0 + .2, th.wall, .45); } });
  for (const row of r.rows) for (const l of row.lanes) { const s = r.rows.indexOf(row), A = r.span(s, l.i, row.z - .2, true), Z = r.span(s, l.i, row.z + .2, true); put(row.z - .01, () => drawGate(c, l, row.z, clamp((Z[0] + Z[1] - A[0] - A[1]) / .8, -.4, .4))); if (l.crate && l.crate.hp > 0) put(row.z - .7, () => drawCrate(c, l.crate, l, row.z - .7)); }
  const I = B.inv, away = I && I.ph !== 'warn';
  if (B.hp > 0 && B.on) put(away && I.sec >= 0 && I.ph === 'march' ? B.z - .5 : B.z, () => bossIn(c, r));
  if (I && I.ph !== 'fly') put(ZT + .02, () => invasionPath(c, r));
  r.depot.forEach((d, s) => { for (let i = Math.min(4, d.q.length) - 1; i >= 0; i--) { const z = SLOT[Math.min(3, i)] + (i ? 2.1 : 2.1) * d.slide; put(z, () => drawSlot(c, d, i, z, r)); } });
  put(CANNON_Z, () => { const n = r.barrels, tw = Array.from({ length: n }, (_, i) => (i - (n - 1) / 2) * (r.wp ? (n > 2 ? 1.15 : 1.6) : n > 2 ? .62 : .72)); for (const d of tw) { const [x, y, k] = P(r.x + d, CANNON_Z); if (r.wp) drawArm(c, r.wp, x, y, k * (tw.length > 2 ? 1.35 : tw.length > 1 ? 1.6 : 2), r.t, r.kick); else drawCannon(c, x, y, k * (tw.length > 1 ? 1.05 : 1.25), r.t, r.kick); } });
  items.sort((a, b) => b[0] - a[0]);
  const us = r.red.concat(r.blue).sort((a, b) => b.z - a.z), kb = r.gear.gun ? 'gun' : 'me', ft = r.t * 5; let j = 0;
  for (const u of us) {
    while (j < items.length && items[j][0] >= u.z) items[j++][1]();
    let hop = 0; if (u.in && u.sec >= 0) { const l = r.rows[u.sec].lanes[u.j]; if (l.crate && l.crate.hp > 0) hop = clamp(1.6 - Math.abs(u.z - l.z + .7) * 1.6, 0, 1) * .95; }   // 적은 아래쪽 상자를 넘어옴
    const [x, y, k] = P(u.x, u.z, hop); if (x < -20 || x > W + 20) continue; if (u.big) { if (u.k) drawArm(c, u.k, x, y, k * (u.k === 'ram' ? 1.5 : 1), r.t * 2 + u.s); else drawTank(c, x, y, k * .42, r.t); continue; }
    const sz = unitPx(u.raid ? k * 1.4 : u.in ? k * 1.15 : k); c.drawImage(mini(u.foe ? 'foe' : kb, (ft + u.s) & 1, sz), x - sz / 2, y - sz * .915, sz, sz); if (u.ice > 0) { c.fillStyle = 'rgba(150,225,255,.55)'; rr(c, x - sz * .24, y - sz * .62, sz * .48, sz * .64, sz * .1); c.fill(); }
  }
  while (j < items.length) items[j++][1]();
  if (B.zone && !r.over) { const q = B.zone, k = clamp(1 - q.t / q.t0, 0, 1), [x, y, s] = P(q.x, q.z), ry = (P(q.x, q.z - q.r * .8)[1] - P(q.x, q.z + q.r * .8)[1]) / 2; c.fillStyle = 'rgba(200,30,20,.28)'; ell(c, x, y, q.r * s, ry); c.fill(); c.fillStyle = 'rgba(200,30,20,.42)'; ell(c, x, y, q.r * s * k, ry * k); c.fill(); c.strokeStyle = '#ffe27a'; c.lineWidth = 3; ell(c, x, y, q.r * s, ry); c.stroke(); }   // 보스가 내려칠 자리: 병사들 위에 보이게
  for (const d of r.depot) if (d.q.length) slotSign(c, d, r);
  if (r.ult) drawBlaze(c, r, W);
  airWar(c, r);
  // 예고: 돌격이 시작되는 쪽에서 노리는 입구까지 깜빡이는 화살표
  for (const w of r.warn) if (!w.done && Math.sin(r.t * 14) > -.3) {
    const D = DOORS[w.door], [l, q] = r.mouths[w.m], a = D.side ? P(D.side * Math.min(FW - 2, vis - 1.6), ZT + 6) : P((l + q) / 2, TOP - 4), b = P((l + q) / 2, ZT + 1.4), an = Math.atan2(b[1] - a[1], b[0] - a[0]), s = b[2] * .55;
    c.strokeStyle = 'rgba(255,214,60,.9)'; c.lineWidth = b[2] * .24; c.lineCap = 'round'; c.setLineDash([14, 14]); c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke(); c.setLineDash([]);
    c.save(); c.translate(b[0], b[1]); c.rotate(an); poly(c, '#ffd63c', s * 1.2, 0, -s * .4, -s, -s * .4, s); c.restore(); badge(c, D.name + ' 돌격 ' + Math.ceil(w.t) + '초', clamp(a[0], 90, W - 90), a[1] - 22, '#8d1c10', Math.max(14, a[2] * .42));
  }
  for (const f of r.fx) { if (drawFx(c, f, r)) continue; const [x, y, k] = P(f.x, f.z, f.y); if (f.k === 'p') { c.globalAlpha = clamp(1 - f.t / .6, 0, 1); c.fillStyle = f.c; c.beginPath(); c.arc(x, y, k * .1 * (f.r || 1), 0, 7); c.fill(); } else { c.globalAlpha = clamp(3 - f.t * 2.5, 0, 1); const fs = Math.max(16, k * .5) * f.size, hw = Math.min(W / 2, f.s.length * fs * .5 + 8); label(c, f.s, clamp(x, hw, W - hw), y, fs, f.c); } } c.globalAlpha = 1;
  c.restore();
  // 적이 가까이 내려올수록 화면 아래가 붉어짐
  const dg = Math.max(r.hurt, r.over ? 0 : clamp((r.near - .55) / .45, 0, 1) * (.45 + Math.sin(r.t * 9) * .12)); if (dg > 0) { const g = c.createLinearGradient(0, H * .62, 0, H); g.addColorStop(0, 'rgba(210,30,20,0)'); g.addColorStop(1, `rgba(210,30,20,${dg})`); c.fillStyle = g; c.fillRect(0, H * .62, W, H * .38); }
}
// ───────── 보스 침공 연출 ─────────
// 예고 동안 화면이 보스에게 다가갔다 돌아옴
function zoomTo(c, r, W, H) { const I = r.boss.inv; if (!I || I.ph !== 'warn' || r.over) return; const k = ease(clamp(I.t / .35, 0, 1)) * ease(clamp((1.6 - I.t) / .35, 0, 1)), z = 1 + k * .75, [x, y] = P(r.boss.x, r.boss.z, 1.6); c.translate(mix2(0, W / 2 - x * z, k), mix2(0, H * .5 - y * z, k)); c.scale(z, z); }
function bossIn(c, r) {
  const B = r.boss, I = B.inv, [gx, gy, gk] = P(B.x, B.z), [x, y, k] = P(B.x, B.z, B.y), s = k * (I && I.ph !== 'warn' ? 1.22 : .98);
  if (B.y > .5) shadow(c, gx, gy, gk * 1.6); c.save(); if (B.rot) { c.translate(x, y - s * 1.6); c.rotate(B.rot); c.translate(-x, -(y - s * 1.6)); } drawGiant(c, x, y, s, r.t, B); c.restore();
  if (B.stun > 0) for (let i = 0; i < 5; i++) { const a = r.t * 4 + i * 1.257; poly(c, '#ffe27a', ...star(x + Math.cos(a) * s * 1.3, y - s * 3.9 + Math.sin(a) * s * .35, s * .24).flat()); }
  if (I && I.ph === 'march') { const w = s * 3.4, h = Math.max(9, s * .32), yy = y - s * 4.7; c.fillStyle = 'rgba(31,20,30,.88)'; rr(c, x - w / 2 - 3, yy - 3, w + 6, h + 6, 5); c.fill(); c.fillStyle = '#ffd23c'; rr(c, x - w / 2, yy, w * clamp(I.need / I.need0, 0, 1), h, 3); c.fill(); label(c, fmt(Math.ceil(I.need)), x, yy - h * 1.3, Math.max(20, s * .8), '#fff', '#8d1c10'); }
}
// 보스가 내려올 길: 붉은 바닥 위로 흐르는 화살
function invasionPath(c, r) {
  const I = r.boss.inv, zt = I.ph === 'march' ? r.boss.z : ZT, a = .3 + Math.sin(r.t * 10) * .12;
  for (let s = 0; s < 3; s++) { if (SEC[s] >= zt) continue; const j = I.js[s], z1 = Math.min(SEC[s + 1], zt); c.globalAlpha = a; strip(c, r, s, j, SEC[s], z1, 0, 0, '#ff2a1a', .02); c.globalAlpha = .85; for (let i = 0; i < 4; i++) { const z = SEC[s] + ((i + 1 - (r.t * 1.6 % 1)) / 4) * 3.5; if (z > z1) continue; const [l, q] = r.span(s, j, z, true), m = (l + q) / 2, w = .75, p = [P(m - w, z + .35), P(m, z - .2), P(m + w, z + .35), P(m + w, z), P(m, z - .55), P(m - w, z)]; poly(c, '#ffd23c', ...p.flatMap(v => [v[0], v[1]])); } }
  c.globalAlpha = 1;
}
function drawFx(c, f, r) {
  if (f.k === 'p' || f.k === 't') return false; const [x, y, k] = P(f.x, f.z, .2), m = clamp(f.t / .6, 0, 1);
  if (f.k === 'x') { c.globalAlpha = 1 - m; c.fillStyle = '#ff7a26'; ell(c, x, y, k * f.r * (.5 + m * .7), k * f.r * (.35 + m * .5)); c.fill(); flash(c, x, y - k * .3, k * f.r * (.6 + m * .3)); }
  if (f.k === 'r') { c.globalAlpha = 1 - m; c.strokeStyle = '#fff0c0'; c.lineWidth = k * .5 * (1 - m) + 1; ell(c, x, y, k * f.r * m, k * f.r * m * .5); c.stroke(); }
  if (f.k === 'i') { c.globalAlpha = 1 - m; c.fillStyle = '#bfeaff'; ell(c, x, y, k * f.r * (.5 + m * .7), k * f.r * (.35 + m * .5)); c.fill(); for (let i = 0; i < 8; i++) { const a = i * .785 + .3, d = k * f.r * (.3 + m * .8); poly(c, '#eafaff', x + Math.cos(a) * d - k * .1, y + Math.sin(a) * d * .6, x + Math.cos(a) * d + k * .1, y + Math.sin(a) * d * .6, x + Math.cos(a) * d * 1.15, y + Math.sin(a) * d * .7 - k * .7); } }
  if (f.k === 'w') { const q = ease(m), u = P(r.x, CANNON_Z, 0); c.globalAlpha = m > .8 ? (1 - m) * 5 : 1; drawArm(c, f.w, mix2(x, u[0], q), mix2(y, u[1], q) - Math.sin(q * Math.PI) * k * 3, k * mix2(1.9, .9, q), r.t); }
  c.globalAlpha = 1; return true;
}
// 하늘을 나는 것: 로켓과 화룡
function airWar(c, r) {
  for (const q of r.shells) { if (q.t < 0) continue; const m = q.t / .9, at = m => P(mix2(q.x0, q.x, m), mix2(CANNON_Z, q.z, m), 1.2 + Math.sin(m * Math.PI) * 6 - m * 1.2), a = at(m), b = at(Math.max(0, m - .09)); c.strokeStyle = 'rgba(255,240,210,.75)'; c.lineWidth = a[2] * .22; c.lineCap = 'round'; c.beginPath(); c.moveTo(...at(Math.max(0, m - .22)).slice(0, 2)); c.lineTo(b[0], b[1]); c.stroke(); c.strokeStyle = '#e2503d'; c.lineWidth = a[2] * .26; c.beginPath(); c.moveTo(b[0], b[1]); c.lineTo(a[0], a[1]); c.stroke(); }
  for (const q of r.shots) {
    const [x, y, k0] = P(q.x, q.z, .7), k = k0 * 1.6;
    if (q.k === 'bolt') { const [bx, by] = P(q.x, q.z - 2.2, .7); c.lineCap = 'round'; c.strokeStyle = 'rgba(255,240,180,.45)'; c.lineWidth = k * .34; c.beginPath(); c.moveTo(bx, by); c.lineTo(x, y); c.stroke(); c.strokeStyle = '#7a4d2a'; c.lineWidth = k * .13; c.stroke(); poly(c, '#eef3f8', x - k * .2, y, x + k * .2, y, x, y - k * .55); poly(c, '#e2503d', bx - k * .18, by + k * .2, bx, by - k * .1, bx + k * .18, by + k * .2); }
    else { for (let i = 3; i > 0; i--) { const [bx, by] = P(q.x, q.z - i * .45, .7); c.fillStyle = `rgba(170,230,255,${.5 - i * .12})`; c.beginPath(); c.arc(bx, by, k * (.42 - i * .07), 0, 7); c.fill(); } poly(c, '#dff6ff', ...Array.from({ length: 12 }, (_, i) => { const a = i * .5236 + r.t * 6, d = k * (i % 2 ? .34 : .58); return [x + Math.cos(a) * d, y + Math.sin(a) * d]; }).flat()); c.fillStyle = '#7fd0f5'; c.beginPath(); c.arc(x, y, k * .27, 0, 7); c.fill(); }
  }
  const d = r.drg; if (d) { const [x, y, k] = P(d.x, d.z, 4.5), g = P(d.x + .5, d.z); shadow(c, g[0], g[1], g[2] * 2.2); c.globalAlpha = .85; for (const [w, col] of [[1.1, '#ff5a1f'], [.7, '#ff9a2a'], [.32, '#fff0b0']]) { const j = Math.sin(r.t * 40) * .15; poly(c, col, x + k * 1.9, y - k * .5, g[0] + k * (w + j), g[1], g[0] - k * (w - j), g[1]); } c.globalAlpha = 1; dragonFly(c, x, y, k * 1.6, r.t); }
}

// ───────── 무기고 ─────────
// 바퀴 두 개 (뒤에서 본 모습)
const wheels = (c, x, y, s, w, r = .3) => { for (const d of [-1, 1]) { c.fillStyle = '#4b2e18'; ell(c, x + d * s * w, y - s * r, s * .12, s * r); c.fill(); c.fillStyle = '#a9713c'; ell(c, x + d * s * (w + .02), y - s * r, s * .07, s * r * .74); c.fill(); } };
function drawArm(c, kind, x, y, s, t = 0, kick = 0) {
  const box = (col, a, b, w, h, r = .05) => { c.fillStyle = col; rr(c, x + a * s, y + b * s, w * s, h * s, r * s); c.fill(); }, oval = (col, a, b, w, h) => { c.fillStyle = col; ell(c, x + a * s, y + b * s, w * s, h * s); c.fill(); }, tri = (col, ...p) => poly(c, col, ...p.map((v, i) => i & 1 ? y + v * s : x + v * s));
  if (kind === 'barrel') return drawCannon(c, x, y, s, t, kick);
  if (kind === 'dragon') return dragonFly(c, x, y - s * .7, s * .8, t);
  shadow(c, x, y, s * .7);
  if (kind === 'horse') {
    const b = Math.abs(Math.sin(t * 6)) * .07, g = Math.sin(t * 6) * .07; y -= b * s;
    for (const [d, q] of [[-1, g], [1, -g]]) { box('#5a3519', d * .2 - .07, -.42, .14, .4 + q); box('#2a1b14', d * .2 - .08, -.08 + q, .16, .1, .02); }
    oval('#8a5428', 0, -.58, .34, .3); oval('#a96a36', 0, -.64, .3, .22); tri('#3a2214', -.07, -.72, .07, -.72, .1, -.25, 0, -.14, -.1, -.25);
    tri('#1d4f94', -.26, -1.25, .26, -1.25, .36, -.6, -.36, -.6); tri('#2f76cf', -.22, -1.25, .22, -1.25, .24, -.68, -.24, -.68); oval('#c3ccd8', 0, -1.38, .19, .2); oval('#eef3f8', -.05, -1.43, .09, .1); tri('#e2503d', -.05, -1.55, .05, -1.55, .16, -1.86, -.02, -1.76);
    box('#8f5d34', .32, -2.05, .06, 1.5, .02); tri('#dfe6ee', .27, -2, .43, -2, .35, -2.32); tri('#ffd23c', .38, -1.95, .74, -1.82, .38, -1.66); return;
  }
  if (kind === 'ram') {
    wheels(c, x, y, s, .52, .26); box('#6d4322', -.46, -.5, .92, .32); box('#8f5d34', -.42, -.5, .84, .1); oval('#4a4f5a', 0, -.72, .25, .25); oval('#6f7787', 0, -.72, .17, .17); oval('#3a2214', 0, -.72, .08, .08);
    for (const d of [-1, 1]) box('#7a4d2a', d * .4 - .05, -1.2, .1, .75, .02); tri('#1d4f94', -.62, -1.05, 0, -1.62, .62, -1.05); tri('#2f76cf', -.52, -1.1, 0, -1.56, 0, -1.1); tri('#d7a83e', -.62, -1.05, .62, -1.05, .62, -.97, -.62, -.97); return;
  }
  if (kind === 'bolt') {
    tri('#6d4322', -.3, 0, -.1, -.75, .1, -.75, .3, 0); tri('#8f5d34', -.16, 0, -.06, -.75, .06, -.75, .16, 0); c.strokeStyle = '#a9713c'; c.lineWidth = s * .13; c.lineCap = 'round'; c.beginPath(); c.moveTo(x - s * .7, y - s * .72); c.quadraticCurveTo(x, y - s * 1.35, x + s * .7, y - s * .72); c.stroke(); c.strokeStyle = '#f0ead8'; c.lineWidth = s * .035; c.beginPath(); c.moveTo(x - s * .7, y - s * .72); c.lineTo(x, y - s * (.5 + kick * .35)); c.lineTo(x + s * .7, y - s * .72); c.stroke(); box('#4b2e18', -.08, -1.2, .16, .8, .03); tri('#dfe6ee', -.1, -1.2, .1, -1.2, 0, -1.55); return;
  }
  wheels(c, x, y, s, .5, .28);
  if (kind === 'frost') { const q = kick * .12; box('#2e6a94', -.4, -.52, .8, .22); box('#4aa3d6', -.24, -1.2 + q, .48, .8, .14); box('#a5e0ff', -.18, -1.15 + q, .13, .66, .06); oval('#1c4a6c', 0, -1.18 + q, .24, .12); for (const [a, b, h] of [[-.3, -.6, .5], [.3, -.6, .6], [-.16, -1.2 + q, .35], [.14, -1.2 + q, .45]]) { tri('#dff6ff', a - .1, b, a + .1, b, a + .02, b - h); tri('#8fd4f5', a, b, a + .1, b, a + .02, b - h); } return; }
  // 다연장포: 벌집처럼 뚫린 포구
  box('#1a3f75', -.36, -.5, .72, .26); const cy = -.92 + kick * .1; oval('#1d4f94', 0, cy + .06, .6, .56); oval('#2f76cf', 0, cy, .6, .56); for (const [a, b] of [[0, 0], ...Array.from({ length: 6 }, (_, i) => [Math.cos(i * 1.047) * .24, Math.sin(i * 1.047) * .24]), ...Array.from({ length: 12 }, (_, i) => [Math.cos(i * .5236 + .26) * .45, Math.sin(i * .5236 + .26) * .42])]) { oval('#7cc0ff', a, cy + b, .1, .1); oval('#0e2444', a, cy + b + .01, .07, .07); }
}
// 화룡: 옆모습. 가운데가 (x, y)
function dragonFly(c, x, y, s, t) {
  const f = Math.sin(t * 9), q = (col, ...p) => poly(c, col, ...p.map((v, i) => i & 1 ? y + v * s : x + v * s)), o = (col, a, b, w, h) => { c.fillStyle = col; ell(c, x + a * s, y + b * s, w * s, h * s); c.fill(); };
  q('#7d1f16', -.1, -.1, -.75, -.6 - f * .9, -1.25, -.15 - f * .7, -.7, .05); q('#b5342a', -.4, 0, -1.3, -.05, -1.9, -.3 - f * .1, -1.35, .25, -.4, .4); q('#ffb13c', -1.8, -.42 - f * .1, -2.2, -.3 - f * .1, -1.8, -.12 - f * .1);
  o('#d8432f', 0, .12, .72, .36); o('#ffcf7a', .08, .28, .5, .2); q('#d8432f', .4, -.1, .95, -.55, 1.15, -.25, .6, .3); o('#d8432f', 1.12, -.42, .34, .24); q('#d8432f', 1.2, -.58, 1.72, -.38, 1.2, -.2); q('#fff6dc', 1.4, -.32, 1.5, -.33, 1.45, -.2); q('#ffb13c', .95, -.6, .7, -.98, 1.12, -.64); o('#ffe27a', 1.18, -.5, .07, .07); o('#2a1b30', 1.2, -.5, .035, .05);
  q('#9c2a1e', .25, -.1, .05, -1 - f * .9, -.75, -.75 - f * .8, -.45, 0); q('#ff8a4a', .15, -.12, .02, -.85 - f * .8, -.45, -.6 - f * .6, -.3, -.02); for (const a of [-.4, -.1, .2]) q('#ffb13c', a - .1, -.18, a + .1, -.18, a - .05, -.42);
}
// 무기 그림을 한 번만 그려 둠. lock 이면 잿빛 그림자
const WPIC = {};
function armPic(k, lock) { const id = k + (lock ? 1 : 0); if (WPIC[id]) return WPIC[id]; const v = WPIC[id] = document.createElement('canvas'); v.width = v.height = 320; const c = v.getContext('2d'); if (k === 'gun') drawGun(c, 160, 190, 120); else if (k === 'tank') drawTank(c, 160, 270, 100, 0); else drawArm(c, k === 'cannon' ? 'barrel' : k, k === 'dragon' ? 170 : 160, 280, k === 'dragon' ? 95 : k === 'horse' ? 105 : 130, 0); if (lock) { c.globalCompositeOperation = 'source-atop'; c.fillStyle = 'rgba(78,82,96,.86)'; c.fillRect(0, 0, 320, 320); } return v; }
// 줄 선 무기. 맨 앞은 병사를 받은 만큼 아래부터 색이 차오름
function drawSlot(c, d, i, z, r) {
  const a = d.q[i], [x, y, k] = P(d.x, z), s = k * 2.7, f = i ? 0 : clamp(1 - a.n / a.n0, 0, 1), top = y - s * .875; if (z > 11) return; const j = d.flash > 0 && !i ? Math.sin(r.t * 90) * k * .05 : 0;
  c.drawImage(armPic(a.k, true), x - s / 2 + j, top, s, s); if (f > 0) { const h = .1 + f * .8, sy = 320 * (.95 - h); c.drawImage(armPic(a.k, false), 0, sy, 320, 320 - sy, x - s / 2 + j, top + s * sy / 320, s, s * (1 - sy / 320)); c.fillStyle = 'rgba(180,235,255,.9)'; c.fillRect(x - s * .3, top + s * sy / 320 - 1, s * .6, 2); }
}
function slotSign(c, d, r) { const a = d.q[0], [x, y, k] = P(d.x, SLOT[0] - .1), n = fmt(Math.ceil(a.n)), lv = r.arm[a.k] || 0, on = r.armAt(r.x) !== undefined && r.depot[r.armAt(r.x)] === d; label(c, n, x, y, k * (on ? 1.05 : .85), on ? '#ffe27a' : '#fff'); badge(c, ARMS[a.k].name + (lv ? ' +' + lv : ''), x, y + k * .85, lv ? '#1f62b0' : '#7a4bb0', Math.max(12, k * .4)); }

// 불벼락이 지나갈 줄 (z0 ~ z1, 반폭 hw). 가장자리는 불꽃처럼 일렁임
function beam(c, x, z0, z1, hw, wob, t) { const L = [], R = [], n = 16; for (let i = 0; i <= n; i++) { const z = z0 + (z1 - z0) * i / n, f = i === n ? 0 : 1 + wob * Math.sin(i * 2.3 + t * 21), a = P(x - hw * f, z), b = P(x + hw * (i === n ? 0 : 1 + wob * Math.sin(i * 1.9 - t * 19)), z); L.push(a[0], a[1]); R.unshift(b[0], b[1]); } c.beginPath(); for (let i = 0; i < L.length; i += 2) i ? c.lineTo(L[i], L[i + 1]) : c.moveTo(L[0], L[1]); for (let i = 0; i < R.length; i += 2) c.lineTo(R[i], R[i + 1]); c.closePath(); }
// 불벼락: 대포 앞으로 뻗는 불기둥과 떨어지는 불덩이
function drawBlaze(c, r, W) {
  const q = r.ult, fade = clamp((1.9 - q.t) / .5, 0, 1); c.save();
  for (const [h, col, al] of [[1.12, '#ff5a1f', .55], [.86, '#ff8a2a', .75], [.56, '#ffc44a', .9], [.26, '#fff6cf', .95]]) { c.globalAlpha = al * fade; c.fillStyle = col; beam(c, q.x, CANNON_Z + .8, Math.max(CANNON_Z + 1, q.z), BEAM * h, .13, q.t); c.fill(); }
  for (const b of q.booms) { const [x, by, bk] = P(b.x, b.z), m = b.t / .55; if (m > 1) continue; if (m < .3) { const f = 1 - m / .3; c.globalAlpha = 1; poly(c, '#ffb13c', x - bk * .3, by - f * bk * 7, x + bk * .3, by - f * bk * 7, x + bk * 1.6, by - f * bk * 7 - bk * 5); c.fillStyle = '#fff0b0'; c.beginPath(); c.arc(x, by - f * bk * 7, bk * .42, 0, 7); c.fill(); } else { const e = (m - .3) / .7; c.globalAlpha = 1 - e; flash(c, x, by, bk * b.r * (.5 + e)); c.strokeStyle = '#fff0b0'; c.lineWidth = 3; ell(c, x, by, bk * b.r * (1 + e), bk * b.r * (1 + e) * .6); c.stroke(); } }
  if (q.t < .18) { c.globalAlpha = .5 - q.t / .36; c.fillStyle = '#fff6cf'; c.fillRect(0, 0, W, CAM.H); } c.restore();
}
// 통로 위의 문 현판. 큰 곱하기는 노랑, 줄어드는 문은 빨강
function drawGate(c, l, z, m = 0) {
  const g = l.gate, bad = g.op === '−' || g.op === '÷', big = g.op === '×' && g.v >= 20, col = bad ? '#d2402f' : big ? '#f2b01e' : '#2b7fd6';
  const a = P(l.c - l.w / 2, z, .55), b = P(l.c + l.w / 2, z, .55), t = P(l.c, z, 2.05), h = a[1] - t[1], w = b[0] - a[0], cx = (a[0] + b[0]) / 2; c.save(); c.transform(1, m * .8, 0, 1, 0, -cx * m * .8);   // 길이 꺾인 만큼 비스듬히
  c.fillStyle = shade(col, -.45); c.fillRect(a[0] - 2, t[1], 4, h); c.fillRect(b[0] - 2, t[1], 4, h);
  c.fillStyle = 'rgba(30,30,50,.25)'; c.fillRect(a[0], t[1] + h * .7, w, h * .12); c.fillStyle = col; rr(c, a[0], t[1], w, h * .72, Math.min(6, h * .15)); c.fill(); c.fillStyle = shade(col, .3); rr(c, a[0], t[1], w, h * .16, Math.min(6, h * .15)); c.fill();
  c.strokeStyle = shade(col, -.5); c.lineWidth = 2; rr(c, a[0], t[1], w, h * .72, Math.min(6, h * .15)); c.stroke();
  label(c, g.op + g.v, (a[0] + b[0]) / 2, t[1] + h * .37, Math.min(h * .6, w / (String(g.v).length * .6 + .8)), '#fff', shade(col, -.6)); c.restore();
}
// 통로를 막은 나무 상자. 숫자만큼 병력을 받아야 부서짐
function drawCrate(c, o, l, z) {
  const [x, y, k] = P(l.c, z), w = (l.w - .35) * k, h = .8 * k, g = o.flash > 0 ? '#e9bd82' : '#b07a42'; c.fillStyle = 'rgba(30,30,50,.25)'; ell(c, x, y, w * .55, k * .2); c.fill();
  c.fillStyle = g; rr(c, x - w / 2, y - h, w, h, k * .08); c.fill(); c.fillStyle = shade('#b07a42', .25); rr(c, x - w / 2, y - h - k * .28, w, k * .4, k * .08); c.fill(); c.fillStyle = shade('#b07a42', -.35); for (const q of [-.5, -.17, .17, .45]) c.fillRect(x + q * w, y - h, k * .1, h); c.fillRect(x - w / 2, y - k * .16, w, k * .12);
  label(c, fmt(o.hp), x, y - h * .5, Math.min(k * .6, w / (fmt(o.hp).length * .62 + .4)), '#fff');
  if (o.rw) { const top = y - h - k * .25; if (o.rw === 'gun') drawGun(c, x, top - k * .4, k * .8); if (o.rw === 'cannon') drawCannon(c, x, top, k * .8, 0); if (o.rw === 'tank') drawTank(c, x, top, k * .62, 0); badge(c, WEAPONS[o.rw].name, x, top - k * { gun: 1.1, cannon: 1.35, tank: 1.6 }[o.rw], '#7a4bb0', Math.max(11, k * .42)); }
}

// ───────── 로고: 황금 곱하기 ─────────
// 가운데가 (x, y) 이고 크기가 s 인 황금 ×. 두께를 가진 입체
function drawMul(c, x, y, s, rot = -.1) {
  const w = s * .17, a = s * .5, path = () => { c.beginPath(); [[-w, -a], [w, -a], [w, -w], [a, -w], [a, w], [w, w], [w, a], [-w, a], [-w, w], [-a, w], [-a, -w], [-w, -w]].forEach(([p, q], i) => i ? c.lineTo(p, q) : c.moveTo(p, q)); c.closePath(); };
  const at = (dy, f) => { c.save(); c.translate(x, y + dy); c.rotate(.7854 + rot); path(); f(); c.restore(); }; c.lineJoin = 'round';
  const ex = s * .11; for (let i = 6; i >= 0; i--) at(ex * i / 6, () => { c.strokeStyle = INK; c.lineWidth = s * .16; c.stroke(); });
  for (let i = 8; i >= 1; i--) at(ex * i / 8, () => { c.fillStyle = c.strokeStyle = '#b8650c'; c.lineWidth = s * .05; c.stroke(); c.fill(); });
  c.save(); c.translate(x, y); c.rotate(.7854 + rot); path(); c.restore(); const g = grad(c, 0, y - s * .5, 0, y + s * .5, ['#fff3a8', '#ffd23c', '#f79a1c']); c.fillStyle = c.strokeStyle = g; c.lineWidth = s * .05; c.stroke(); c.fill();
  at(0, () => { c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = s * .03; c.lineCap = 'round'; c.beginPath(); c.moveTo(-w * .55, -a * .88); c.lineTo(-w * .55, -w * .8); c.moveTo(-a * .88, -w * .5); c.lineTo(-w * 1.3, -w * .5); c.stroke(); });
}
// 가운데가 (x, y) 이고 폭이 w 인 '로드 × 러시' 로고. 높이는 폭의 0.42배
function drawLogo(c, x, y, w) {
  const u = w / 100; c.save(); c.translate(x, y); c.lineJoin = 'round'; c.textAlign = 'center'; c.textBaseline = 'middle';
  poly(c, '#ff7a26', ...Array.from({ length: 36 }, (_, i) => { const a = i / 36 * 6.283, r = (i % 2 ? 13 : 20.5) * u; return [Math.cos(a) * r, -3 * u + Math.sin(a) * r * .95]; }).flat());
  poly(c, '#ffc44a', ...Array.from({ length: 28 }, (_, i) => { const a = i / 28 * 6.283 + .1, r = (i % 2 ? 10 : 15.5) * u; return [Math.cos(a) * r, -3 * u + Math.sin(a) * r * .95]; }).flat());
  const L = [['로', -38.5, 0, -.09], ['드', -20, -3, -.04], ['러', 20, -3, .04], ['시', 38.5, 0, .09]], size = 22 * u; c.font = `900 ${size}px ${FONT}`;
  const each = f => L.forEach(([s, lx, ly, r]) => { c.save(); c.translate(lx * u, ly * u); c.rotate(r); f(s); c.restore(); });
  const tx = (s, dy, lw, col) => { c.strokeStyle = c.fillStyle = col; c.lineWidth = lw; c.strokeText(s, 0, dy); c.fillText(s, 0, dy); };
  each(s => { tx(s, 3.2 * u, 7.4 * u, INK); tx(s, 0, 7.4 * u, INK); }); each(s => { for (let i = 6; i >= 1; i--) tx(s, 2.6 * u * i / 6, 2.6 * u, '#1c56a8'); });
  each(s => { tx(s, 0, 2.6 * u, '#4aa3f5'); const g = grad(c, 0, -size * .45, 0, size * .45, ['#ffffff', '#ffffff', '#cfe6ff']); tx(s, 0, 1 * u, g); });
  drawMul(c, 0, -3.5 * u, 16.5 * u);
  c.fillStyle = INK; rr(c, -17.5 * u, 11.6 * u, 35 * u, 7.6 * u, 2.6 * u); c.fill(); c.fillStyle = '#e2402f'; rr(c, -16.3 * u, 12.6 * u, 32.6 * u, 5.4 * u, 1.7 * u); c.fill(); c.fillStyle = '#fff'; c.font = `800 ${3.7 * u}px ${FONT}`; try { c.letterSpacing = .9 * u + 'px'; } catch (e) { /* 자간 없이 */ } c.fillText('LORD RUSH', .4 * u, 15.4 * u); c.restore();
}

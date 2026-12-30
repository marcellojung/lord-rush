'use strict';
// ───────── 캐릭터: 왁자지껄 카툰. 두꺼운 바깥 윤곽 + 얇은 안쪽 선 + 한 톤 그림자 ─────────
const INK = '#2a1536';
// c 에 그리는 붓. lw = 외곽선 굵기, fl = 맞았을 때 밝아지는 정도
// 색 바꾸기 [색상 회전(도), 채도 배수, 밝기 더하기]: 21~30 보스가 앞선 보스의 몸을 새 색으로 입을 때
const HUES = {};
function hueMap([dh, ks, dl]) {
  const id = dh + ',' + ks + ',' + dl; if (HUES[id]) return HUES[id]; const memo = {};
  return HUES[id] = hex => memo[hex] || (memo[hex] = (() => {
    const n = parseInt(hex.slice(1), 16), r = (n >> 16) / 255, g = (n >> 8 & 255) / 255, b = (n & 255) / 255, mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn;
    let h = 0, l = (mx + mn) / 2, s = d ? d / (1 - Math.abs(2 * l - 1)) : 0; if (d) h = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
    h = ((h * 60 + dh) % 360 + 360) % 360; s = clamp(s * ks, 0, 1); l = clamp(l + dl, 0, 1);
    const C = (1 - Math.abs(2 * l - 1)) * s, X = C * (1 - Math.abs((h / 60) % 2 - 1)), m = l - C / 2, [R, G, B] = h < 60 ? [C, X, 0] : h < 120 ? [X, C, 0] : h < 180 ? [0, C, X] : h < 240 ? [0, X, C] : h < 300 ? [X, 0, C] : [C, 0, X];
    return '#' + [R, G, B].map(v => Math.round((v + m) * 255).toString(16).padStart(2, '0')).join('');
  })());
}
const full = h => h.length === 4 ? '#' + [...h.slice(1)].map(v => v + v).join('') : h;
function pen(c, lw, fl = 0, map = null) {
  const M = h => map ? map(full(h)) : full(h), tint = (h, k) => h[0] !== '#' ? h : shade(M(h), k + fl), run = (p, closed) => {
    const n = p.length / 2, X = i => p[(i % n) * 2], Y = i => p[(i % n) * 2 + 1];
    if (closed) { c.moveTo((X(n - 1) + X(0)) / 2, (Y(n - 1) + Y(0)) / 2); for (let i = 0; i < n; i++) c.quadraticCurveTo(X(i), Y(i), (X(i) + X(i + 1)) / 2, (Y(i) + Y(i + 1)) / 2); c.closePath(); }
    else { c.moveTo(X(0), Y(0)); for (let i = 1; i < n - 1; i++) { const e = i === n - 2; c.quadraticCurveTo(X(i), Y(i), e ? X(i + 1) : (X(i) + X(i + 1)) / 2, e ? Y(i + 1) : (Y(i) + Y(i + 1)) / 2); } if (n === 2) c.lineTo(X(1), Y(1)); }
  };
  const k = {
    sm: (...p) => () => run(p, 1),
    pg: (...p) => () => { c.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.closePath(); },
    ov: (x, y, rx, ry = rx) => () => { c.ellipse(x, y, rx, ry, 0, 0, 6.2832); c.closePath(); },
    bx: (x, y, w, h, r) => () => c.roundRect(x, y, w, h, r),
    flat(col, path) { c.beginPath(); path(); c.fillStyle = tint(col, 0); c.fill(); },
    // 어두운 면 → 바탕 → 밝은 면 순서로 조금씩 밀어 칠하고 외곽선
    ink(col, path, d = lw * 1.6, w = lw) {
      c.save(); c.beginPath(); path(); c.fillStyle = tint(col, -.3); c.fill(); c.clip();
      c.translate(-d, -d); c.beginPath(); path(); c.fillStyle = tint(col, 0); c.fill();
      c.translate(-d * 1.9, -d * 1.9); c.beginPath(); path(); c.fillStyle = tint(col, .2); c.fill(); c.restore();
      if (w) { c.beginPath(); path(); c.strokeStyle = INK; c.lineWidth = w; c.lineJoin = 'round'; c.stroke(); }
    },
    line(col, w, ...p) { c.strokeStyle = col[0] === '#' ? tint(col, 0) : col; c.lineWidth = w; c.lineCap = c.lineJoin = 'round'; c.beginPath(); run(p, 0); c.stroke(); },
    limb(col, w, ...p) { const m = M(col); k.line(INK, w + lw * 2, ...p); k.line(shade(m, -.3), w, ...p); c.save(); c.translate(-w * .1, -w * .08); k.line(shade(m, fl), w * .76, ...p); c.translate(-w * .13, -w * .1); k.line(shade(m, .2), w * .24, ...p); c.restore(); },
    at(x, y, a, f) { c.save(); c.translate(x, y); c.rotate(a); f(); c.restore(); },
    mir(f) { c.save(); c.scale(-1, 1); f(); c.restore(); },
    flip(f) { for (const d of [-1, 1]) { c.save(); c.scale(d, 1); f(d); c.restore(); } },
  };
  return k;
}

// ── 카툰 붓 ──
// 그림은 폭 200, 가운데 x = 100, 발밑 y = 205 인 종이에 그림. 같은 그림을 두 번 돌림: 먼저 out(두꺼운 바깥 윤곽), 그다음 색
const TOK = {};
const trace = (c, d) => {   // M L H V C S Q Z (절대 좌표) 길
  if (typeof d === 'function') return d(c); const t = TOK[d] || (TOK[d] = d.match(/[A-Z]|-?\d*\.?\d+/g).map(v => isNaN(v) ? v : +v)); let i = 0, op, x = 0, y = 0, cx = 0, cy = 0;
  while (i < t.length) {
    if (typeof t[i] === 'string') op = t[i++]; const n = () => t[i++];
    if (op === 'Z') { c.closePath(); continue; }
    if (op === 'M') { x = n(); y = n(); c.moveTo(x, y); op = 'L'; } else if (op === 'L') { x = n(); y = n(); c.lineTo(x, y); } else if (op === 'H') { x = n(); c.lineTo(x, y); } else if (op === 'V') { y = n(); c.lineTo(x, y); }
    else if (op === 'Q') { const a = n(), b = n(); x = n(); y = n(); c.quadraticCurveTo(a, b, x, y); } else { const a = op === 'S' ? 2 * x - cx : n(), b = op === 'S' ? 2 * y - cy : n(); cx = n(); cy = n(); x = n(); y = n(); c.bezierCurveTo(a, b, cx, cy, x, y); continue; }
    cx = x; cy = y;
  }
};
const E = (x, y, a, b = a) => c => { c.moveTo(x + a, y); c.ellipse(x, y, a, b, 0, 0, 6.2832); c.closePath(); }, R = (x, y, w, h, r) => c => c.roundRect(x, y, w, h, r);
function toon(c, out, fl = 0, map = null, thin = 1) {   // thin: 안쪽 선 굵기 배수
  const M = (h, q = 0) => h === INK ? h : shade(map ? map(full(h)) : full(h), q + fl), base = pen(c, 3, fl, map), D = h => { h = map ? map(full(h)) : full(h); return shade('#' + [1, 3, 5].map((i, j) => Math.round(parseInt(h.slice(i, i + 2), 16) * .82 + [74, 52, 140][j] * .18).toString(16).padStart(2, '0')).join(''), -.17 + fl); }; let sx = 1, sc = 1;
  const k = {
    ...base,
    // 면: 그림자 → 바탕(왼쪽 위로 밀어 칠함) → 선
    B(d, col, s = 6, w = 3.4) {
      c.beginPath(); trace(c, d); c.lineJoin = 'round'; if (out) { c.fillStyle = c.strokeStyle = INK; c.lineWidth = out / sc; c.fill(); c.stroke(); return; }
      c.fillStyle = s ? D(col) : M(col); c.fill(); if (s) { c.save(); c.clip(); c.translate(-s * sx, -s); c.beginPath(); trace(c, d); c.fillStyle = M(col); c.fill(); c.restore(); }
      if (w) { c.beginPath(); trace(c, d); c.strokeStyle = INK; c.lineWidth = w * thin; c.stroke(); }
    },
    F(d, col) { if (out) return; c.beginPath(); trace(c, d); c.fillStyle = M(col); c.fill(); },
    L(d, col, w) { if (out) return; c.beginPath(); trace(c, d); c.strokeStyle = M(col); c.lineWidth = w; c.lineCap = c.lineJoin = 'round'; c.stroke(); },
    // 팔다리: 세 점을 잇는 굵은 선
    limb(col, w, ...p) { const go = (s, ww, dx = 0) => { c.strokeStyle = s; c.lineWidth = ww; c.beginPath(); c.moveTo(p[0] + dx, p[1] + dx * sx); c.quadraticCurveTo(p[2] + dx, p[3] + dx * sx, p[4] + dx, p[5] + dx * sx); c.stroke(); }; c.lineCap = 'round'; if (out) return go(INK, w + out / sc); go(INK, w + 6.8); go(D(col), w); go(M(col), w * .78, -w * .1 * sx); },
    both(f) { f(1); c.save(); c.translate(200, 0); c.scale(-1, 1); sx = -sx; f(-1); sx = -sx; c.restore(); },
    at(x, y, a, f, z = 1) { c.save(); c.translate(x, y); c.rotate(a); c.scale(z, z); sc *= z; f(); sc /= z; c.restore(); },
    mirror(f) { c.save(); c.scale(-1, 1); sx = -sx; f(); sx = -sx; c.restore(); },
    // 예전 붓으로 그린 총과 무기도 같은 느낌으로
    ink(col, path, d = 2, w = 1.4) { k.B(() => path(), col, Math.min(d, 1.6), w); }, flat(col, path) { k.F(() => path(), col); }, line(col, w, ...p) { if (!out) base.line(col, w, ...p); },
  };
  return k;
}

// ── 병사: 자주 그리므로 미리 그려 둔 그림을 사용 ──
const SPR = {}, SPR_SIZE = 320;
// far = 멀리 작게 보일 때: 선을 가늘고 색을 밝게 해 떼로 모여도 검게 뭉치지 않음
function sprite(kind, f, far = false) {
  const id = kind + f + (far ? 'far' : ''); if (SPR[id]) return SPR[id]; const v = SPR[id] = document.createElement('canvas'); v.width = v.height = SPR_SIZE; const c = v.getContext('2d'); c.translate(160, 292); c.scale(1.2, 1.2);
  c.fillStyle = 'rgba(30,20,50,.28)'; ell(c, 0, 0, 52, 14); c.fill(); c.rotate(f ? .05 : -.05); c.translate(-100, -205); for (const o of [far ? 4 : 11, 0]) SOLDIERS[kind](toon(c, o, far ? .1 : 0, null, far ? .45 : 1), f ? 11 : 0, f ? 0 : 11); return v;
}
function soldier(c, x, y, s, kind, t) { const z = s * 1.75, f = Math.sin(t) > 0 ? 1 : 0; c.drawImage(sprite(kind, f), x - z / 2, y - z * .915 - Math.abs(Math.sin(t)) * s * .08, z, z); }
const feet = (k, a, b, l, r = l) => { k.B(R(70, 172 - a, 25, 33, 9), l); k.B(R(105, 172 - b, 25, 33, 9), r); };
const GOLD = '#ffb91f', BLUE = '#2878f0';
// 총병이 손에 드는 것. (0, 0) 이 손, 위쪽이 총구
const HELD = {
  gun(k) { k.ink('#8a4f28', k.sm(-2.6, -8, 2.6, -8, 3.6, 8, 3.2, 10, -3.2, 10, -3.6, 8), 1); k.ink('#5a6474', k.bx(-1.6, -35, 3.2, 28, 1), .9, 1.3); k.ink('#ffc93c', k.bx(-2.3, -20, 4.6, 3, .8), .6, 1); },
  mg(k) { k.ink('#ffc93c', k.bx(-5.5, -10, 11, 17, 3), 1.2); for (const x of [-4.6, -1.4, 1.8]) k.ink('#5a6474', k.bx(x, -33, 2.8, 24, 1), .6, 1.1); k.ink('#ffc93c', k.bx(-5.4, -31, 10.8, 3.4, 1), .6, 1.1); k.ink('#3c434f', k.bx(-9, -5, 5, 9, 1.5), .8, 1.1); },
  shot(k) { k.ink('#8a4f28', k.sm(-3, -6, 3, -6, 4, 9, 3.4, 11, -3.4, 11, -4, 9), 1); for (const x of [-3.9, .1]) k.ink('#5a6474', k.bx(x, -32, 3.8, 26, 1.2), .8, 1.2); k.ink('#c98a4e', k.bx(-4.6, -18, 9.2, 8, 2), .8, 1.1); },
  rocket(k) { k.ink('#2f76cf', k.bx(-5, -30, 10, 38, 3), 1.4); k.ink('#1d4f94', k.bx(-6.2, -33, 12.4, 6, 2), .8, 1.2); k.ink('#e2503d', k.pg(-4, -33, 4, -33, 0, -42), .8, 1.2); k.ink('#ffc93c', k.bx(-5.6, -12, 11.2, 3, 1), .5, 1); },
  flame(k) { k.ink('#d8432f', k.bx(-5, -8, 10, 18, 4), 1.3); k.ink('#5a6474', k.bx(-1.8, -30, 3.6, 23, 1), .8, 1.2); k.ink('#3c434f', k.bx(-3.4, -34, 6.8, 6, 1.5), .7, 1.1); k.ink('#ff9a2a', k.sm(-4, -35, 4, -35, 3, -42, 0, -48, -3, -42), .6, 1); },
};
const cape = k => { k.B('M72 108C48 128 34 164 32 190L52 182L66 197L84 184L100 199L116 184L134 197L148 182L168 190C166 164 152 128 128 108Z', '#1c4fc4', 8); k.B('M100 134L107 149L123 151L111 162L114 178L100 170L86 178L89 162L77 151L93 149Z', GOLD, 3); };
const SOLDIERS = {
  // 아군(뒷모습): 날개 투구, 별 망토, 칼. 날개를 위로 세워 옆 사람과 덜 겹침
  me(k, a, b) {
    feet(k, a, b, '#5c3420'); k.at(158, 150, .2, () => { k.B('M-10 -6L-9 -78L0 -94L9 -78L10 -6Z', '#eaf2ff'); k.B(R(-20, -10, 40, 11, 5), GOLD); }); k.B(E(156, 158, 13), '#ffffff'); cape(k);
    k.both(() => k.B('M58 44C38 38 30 16 38 -12C48 0 54 -2 60 8C68 18 70 32 66 44Z', '#ffffff'));
    k.B('M48 78C46 32 68 14 100 14S154 32 152 78L146 104C126 118 74 118 54 104Z', BLUE, 9); k.B('M92 14H108L107 110H93Z', GOLD); k.B('M50 92C70 107 130 107 150 92L148 107C126 121 74 121 52 107Z', GOLD);
  },
  // 총병(뒷모습): 챙 넓은 모자와 깃털, 배낭. w = 손에 든 총
  gun(k, a, b, w = 'gun') {
    feet(k, a, b, '#3a2c4a'); k.B('M66 116C80 104 120 104 134 116L146 176C128 190 72 190 54 176Z', '#1c4fc4', 8); k.L('M58 172C76 182 124 182 142 172', '#ffffff', 5);
    k.at(156, 138, .12, () => HELD[w](k), 3.3); k.limb(BLUE, 17, 134, 118, 154, 122, 156, 142); k.B(E(156, 146, 13), '#ffffff');
    k.B(R(68, 116, 64, 50, 11), '#a8693a', 7); k.B(R(60, 104, 80, 22, 11), '#f0e2c0', 5); k.B(R(92, 138, 16, 16, 4), GOLD, 3);
    k.B('M66 78C48 70 24 60 26 34C28 12 46 4 58 6C56 20 62 26 66 40Z', '#ffffff');
    k.B('M22 78C40 60 160 60 178 78C174 104 140 110 100 110S26 104 22 78Z', '#1c5fd8', 8); k.B('M56 82C52 40 66 18 100 14S148 40 144 82C126 94 74 94 56 82Z', BLUE, 9); k.B('M55 66C74 80 126 80 145 66L145 82C126 95 74 95 55 82Z', GOLD, 5);
  },
  // 적: 톱니 이빨 고블린과 망치
  foe(k, a, b) {
    const g = '#7cc832'; feet(k, a, b, '#4a2438'); k.B('M66 124C80 114 120 114 134 124L144 176L122 170L100 186L78 170L56 176Z', '#d8322f'); k.L('M72 128L128 164', INK, 11); k.L('M72 128L128 164', '#8a4d28', 6);
    k.B('M144 152L176 110L167 100L184 92L188 78L200 86L209 98L201 110L197 124L188 118L160 166Z', '#9aa5ba'); k.B(E(154, 160, 14), g); k.B(E(44, 160, 14), g);
    k.both(() => { k.B('M58 66C40 46 20 40 2 48L14 64L8 72C22 92 42 98 60 94Z', g); k.F('M50 72C38 62 28 58 20 60C28 76 40 82 52 82Z', '#e8748a'); });
    k.B('M42 64C46 36 72 26 100 26S154 36 158 64C160 92 136 126 100 126S40 92 42 64Z', g, 9); k.F('M52 88C70 96 130 96 148 88C146 112 126 122 100 122S54 112 52 88Z', '#4a1028'); k.L('M52 88C70 96 130 96 148 88', INK, 4);
    for (const [x, y, h] of [[62, 91, 13], [78, 93, 10], [93, 93, 9], [108, 93, 9], [123, 91, 13]]) k.F(c => { c.moveTo(x, y); c.lineTo(x + 13, y); c.lineTo(x + 6.5, y + h); c.closePath(); }, '#fff7dc'); k.F(E(104, 114, 18, 6), '#ff5f78');
    k.both(() => { k.B('M52 62L92 74C90 86 80 90 70 86C60 82 54 74 52 62Z', '#ffe436', 0); k.F(E(77, 78, 4.8), INK); });
    k.B('M46 56C46 22 70 8 100 8S154 22 154 56C130 44 70 44 46 56Z', '#d8322f', 8); k.B('M88 14L80 -8L98 -24L112 14Z', '#fff0cc'); k.B('M44 58C68 40 132 40 156 58L152 68C130 54 70 54 48 68Z', '#6c778e');
  },
  zom(k, a, b) { zombieArt(k, a, b, '#8fc98f', '#7a4fc0', '#4d3b52'); },
  // 좀비 모드 분대원: 손에 든 총만 다름
  gmg(k, a, b) { SOLDIERS.gun(k, a, b, 'mg'); }, gshot(k, a, b) { SOLDIERS.gun(k, a, b, 'shot'); }, grocket(k, a, b) { SOLDIERS.gun(k, a, b, 'rocket'); }, gflame(k, a, b) { SOLDIERS.gun(k, a, b, 'flame'); },
  // 뛰는 좀비: 누런 살갗에 붉은 셔츠, 머리에 두건
  zrun(k, a, b) { zombieArt(k, a * 1.5, b * 1.5, '#d3c45e', '#c8402f', '#2e2440', 1); },
};
// 턱이 빠진 좀비. 두 팔을 앞으로 뻗어 번갈아 휘적임
function zombieArt(k, a, b, g, shirt, hair, run) {
  feet(k, a, b, '#4b3d63', g); k.B('M64 122C80 112 120 112 136 122L142 170L128 184L118 172L104 188L90 174L74 186L58 170Z', shirt, 8); k.B('M108 138L132 134L130 160L110 164Z', '#8d1f3a', 0); k.L('M112 143H128M112 151H128M113 158H126', '#fff3dc', 4);
  const q = (a - b) * .5; k.both(d => { const y = d * q; k.limb(g, 21, 62, 130, 36, 118 + y, 18, 126 + y); for (const [x, z] of [[8, 118], [4, 130], [11, 141]]) k.B(E(x, z + y, 7), g, 3); });
  k.B('M66 98L70 134C84 144 118 144 132 132L136 98Z', g); k.F('M72 92L76 126C90 134 114 134 126 124L130 92Z', '#4a1028'); k.F('M92 116C98 110 112 112 114 120L116 142C110 150 98 148 96 140Z', '#ff5f78'); for (const x of [78, 115]) k.F(c => { c.moveTo(x, 128); c.lineTo(x + 5, 115); c.lineTo(x + 11, 127); c.closePath(); }, '#fff3dc');
  k.B('M42 62C40 26 66 8 100 8S162 26 158 64C158 88 146 98 132 100H68C52 98 43 86 42 62Z', g, 9); for (const x of [78, 92, 106]) k.F(c => { c.moveTo(x, 98); c.lineTo(x + 12, 98); c.lineTo(x + 9, 111); c.lineTo(x + 2, 111); c.closePath(); }, '#fff3dc');
  k.B(E(74, 66, 20), '#fff9d8', 0); k.B(E(128, 68, 13), '#fff9d8', 0); k.F(E(77, 68, 6.5), '#d11f2d'); k.F(E(126, 69, 5), '#d11f2d'); k.L('M52 48L88 44', INK, 5); k.L('M142 50L116 54', INK, 5);
  if (run) { k.B('M152 30L186 16L180 34L194 44L156 46Z', '#e2503d'); k.B('M46 46C46 14 70 0 100 0S154 14 154 46C130 32 70 32 46 46Z', hair, 7); k.B('M42 50C66 28 134 28 158 50L156 36C134 14 66 14 44 36Z', '#e2503d', 5); }
  else { k.B('M48 38C40 14 56 2 66 4C72 -10 88 -8 94 0C108 -14 126 -6 126 4C146 0 158 20 152 40C140 26 134 34 124 24C114 34 106 20 96 28C84 18 78 32 68 26C60 26 52 30 48 38Z', hair); k.L('M96 48L108 40M100 38L106 50', INK, 3); }
}
function star(x, y, r) { return Array.from({ length: 10 }, (_, i) => { const a = -1.5708 + i * .62832, q = i % 2 ? r * .45 : r; return [x + Math.cos(a) * q, y + Math.sin(a) * q]; }).flat(); }
const mix = (a, b, u) => a + (b - a) * u;

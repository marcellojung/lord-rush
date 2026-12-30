'use strict';
// ───────── 입력, 화면 전환, 저장 ─────────
const $ = s => document.querySelector(s), cv = $('#cv'), cx = cv.getContext('2d'), ui = $('#ui');
const KEY = 'lordrush.stages.v2', PACE = { slow: .45, mid: .65, fast: .9 };
let W = 0, HH = 0, run = null, paused = false, ended = 0, keys = {}, ac = null, demo = null;
let S = { open: 1, stars: {}, mute: false, pace: 'mid', zw: 0, zk: 0, spd: 1 };
try { const j = window.__SAVE__ || localStorage.getItem(KEY); if (j) S = { ...S, ...JSON.parse(j) }; } catch (e) { /* 새로 시작 */ }
S.open = clamp(Math.floor(+S.open) || 1, 1, LEVELS); if (!PACE[S.pace]) S.pace = 'mid'; if (![1, 2, 3].includes(S.spd)) S.spd = 1;
function save() { const j = JSON.stringify(S); try { localStorage.setItem(KEY, j); } catch (e) { /* noop */ } try { window.webkit.messageHandlers.save.postMessage(j); } catch (e) { /* 브라우저 */ } }

const lastS = {}, SND = { shot: [[760, .03, 'triangle', .02]], cannon: [[120, .16, 'triangle', .13]], plus: [[880, .07, 'sine', .07]], jack: [[523, .1, 'triangle', .14], [784, .1, 'triangle', .14, .09], [1047, .25, 'triangle', .14, .18]], bad: [[240, .14, 'triangle', .1]], ult: [[70, .9, 'sawtooth', .16], [140, .7, 'triangle', .2], [523, .5, 'triangle', .12, .1]], roar: [[62, 1.1, 'sawtooth', .2], [93, .9, 'sawtooth', .12], [47, 1.3, 'triangle', .22]], step: [[58, .22, 'triangle', .3]], hit: [[150, .09, 'triangle', .12]], boom: [[95, .3, 'triangle', .24]], horn: [[220, .4, 'triangle', .13]], win: [[523, .14, 'triangle', .15], [659, .14, 'triangle', .15, .14], [784, .14, 'triangle', .15, .28], [1047, .4, 'triangle', .15, .42]], lose: [[392, .2, 'triangle', .13], [330, .2, 'triangle', .13, .2], [262, .4, 'triangle', .13, .4]] };
Hook.sfx = k => { if (S.mute || !ac || ac.state !== 'running' || !run) return; const t = ac.currentTime; if (t - (lastS[k] || 0) < .07) return; lastS[k] = t; for (const [f, d, w, v, o = 0] of SND[k]) { const a = ac.createOscillator(), g = ac.createGain(); a.type = w; a.frequency.setValueAtTime(f, t + o); if (k === 'boom' || k === 'roar' || k === 'step' || k === 'ult' || k === 'hit' || k === 'cannon') a.frequency.exponentialRampToValueAtTime(f * .5, t + o + d); g.gain.setValueAtTime(v, t + o); g.gain.exponentialRampToValueAtTime(.0001, t + o + d); a.connect(g).connect(ac.destination); a.start(t + o); a.stop(t + o + d); } };
const wake = () => { try { ac = ac || new AudioContext(); if (ac.state !== 'running') ac.resume(); } catch (e) { /* 소리 없이 */ } };

const btn = (a, t, c = '') => `<button class="btn ${c}" data-a="${a}">${t}</button>`;
function show(h) { ui.innerHTML = h; $('#pause').hidden = $('#spd').hidden = $('#ult').hidden = !!h || !run; $('#wps').hidden = true; const b = ui.querySelector('[data-f]') || ui.querySelector('.btn:last-child'); if (b) b.focus({ preventScroll: true }); }
// 무기 전체: [이름, 처음 나오는 스테이지, 효과]
const ALL_ARMS = { gun: ['총', 1, WEAPONS.gun.tip], cannon: ['대포', 2, WEAPONS.cannon.tip], tank: ['탱크', 3, WEAPONS.tank.tip], ...Object.fromEntries(Object.entries(ARMS).sort((a, b) => a[1].from - b[1].from).map(([k, a]) => [k, [a.name, a.from, a.tip]])) };
function home() {
  $('#ult b').textContent = '불벼락';
  run = null; paused = false; demo = new Run(S.open);
  show(`<div class="box"><canvas id="logo" width="880" height="376" role="img" aria-label="로드 러시"></canvas><p class="mut">대포로 병사를 쏘아 곱하기 문을 지나게 하고, 빨간 군대 뒤의 보스를 쓰러뜨리세요</p><div class="lv">${Array.from({ length: LEVELS }, (_, i) => { const L = i + 1, st = S.stars[L] || 0, now = L === S.open && !st; return `<button data-a="play:${L}" class="${now ? 'now' : BOSSES[i].king ? 'k' : ''}" ${L > S.open ? 'disabled' : ''} ${L === S.open ? 'data-f' : ''} aria-label="${L}스테이지">${L}<small>${now ? '도전' : st ? '★'.repeat(st) : ''}</small></button>`; }).join('')}</div>
  <button class="zb" data-a="zombie"><canvas id="zic" width="160" height="120" aria-hidden="true"></canvas><span><b>좀비 모드</b><small>${S.zw ? `최고 기록 물결 ${S.zw}, 처치 ${fmt(S.zk)}` : '다리 위에서 끝없이 버티기'}</small></span></button>
  <div class="arms" aria-label="무기">${Object.entries(ALL_ARMS).map(([k, [n, L, tip]]) => `<span class="${S.open >= L ? '' : 'no'}" title="${S.open >= L ? tip : L + '스테이지에서 해금'}"><canvas width="96" height="96" data-w="${k}"></canvas><small>${S.open >= L ? n : L + '단계'}</small></span>`).join('')}</div>
  <div class="set"><span>속도</span><span class="seg">${[['slow', '느긋하게'], ['mid', '보통'], ['fast', '빠르게']].map(([k, n]) => `<button data-a="pace:${k}" class="${S.pace === k ? 'on' : ''}">${n}</button>`).join('')}</span><span class="seg"><button data-a="mute" class="${S.mute ? '' : 'on'}">소리 ${S.mute ? '꺼짐' : '켜짐'}</button></span></div></div>`);
  drawLogo($('#logo').getContext('2d'), 440, 176, 836);
  for (const v of ui.querySelectorAll('[data-w]')) v.getContext('2d').drawImage(armPic(v.dataset.w, S.open < ALL_ARMS[v.dataset.w][1]), 0, 0, 96, 96);
  { const c = $('#zic').getContext('2d'); [[-1, 34, 96], [1, 126, 96], [0, 80, 112]].forEach(([i, x, y]) => c.drawImage(sprite(i ? 'zom' : 'zrun', i & 1), x - 52, y - 95, 104, 104)); }
}
const A = {
  play(L) { $('#ult b').textContent = '불벼락'; run = new Run(+L); demo = null; paused = false; ended = 0; show(''); Hook.sfx('horn'); },
  zombie() { run = new ZRun(); demo = null; paused = false; ended = 0; $('#ult b').textContent = '공습'; show(''); Hook.sfx('horn'); },
  home, pace(k) { S.pace = k; save(); home(); }, mute() { S.mute = !S.mute; save(); home(); }, resume() { paused = false; show(''); },
  pause() { if (!run || run.over || paused) return; paused = true; show(`<div class="box s"><h2>일시정지</h2><p class="mut">${run.zombie ? '좀비 모드 물결 ' + run.wave : '스테이지 ' + run.level}</p><div class="row">${btn('home', '스테이지 선택', 'g')}${btn('resume', '계속하기')}</div></div>`); },
};
function zfinish() {
  const w = run.wave, k = run.kills, rec = w > S.zw || (w === S.zw && k > S.zk); if (rec) { S.zw = w; S.zk = k; save(); } Hook.sfx(rec ? 'win' : 'lose');
  show(`<div class="box s"><h2>${rec ? '새 기록!' : '분대가 쓰러졌습니다'}</h2><p style="margin-top:6px">물결 <b>${w}</b>까지 버티고 좀비 <b>${fmt(k)}</b>마리 처치</p><p class="mut">${rec ? `분대는 가장 많을 때 ${run.best}명이었습니다` : `최고 기록은 물결 ${S.zw}, 처치 ${fmt(S.zk)}`}</p><div class="row">${btn('home', '처음으로', 'g')}${btn('zombie', '다시 도전')}</div></div>`);
}
function finish() {
  if (run.zombie) return zfinish();
  const L = run.level, B = run.boss, held = run.stars > 2 ? '적이 길 끝까지 내려오지 못했습니다' : run.stars > 1 ? '적을 광장 앞에서 막았습니다' : '적이 대포 바로 앞까지 왔습니다';
  if (run.over === 'win') { const st = run.stars; S.stars[L] = Math.max(S.stars[L] || 0, st); const nw = S.open === L && Object.entries(ALL_ARMS).find(([k, a]) => a[1] === L + 1), fresh = nw ? `<p class="new"><canvas width="96" height="96" data-w="${nw[0]}"></canvas><span>새 무기 <b>${nw[1][0]}</b><br><small>${nw[1][2]}</small></span></p>` : ''; S.open = Math.max(S.open, Math.min(LEVELS, L + 1)); save(); Hook.sfx('win'); show(`<div class="box s"><h2>${L === LEVELS ? '왕국을 되찾았습니다' : B.name + ' 격파'}</h2><div class="star" aria-label="별 ${st}개">${'★'.repeat(st)}<i>${'★'.repeat(3 - st)}</i></div><p>처치 <b>${fmt(run.kills)}명</b></p><p class="mut">${held}</p>${fresh}<div class="row">${btn('home', '스테이지 선택', 'g')}${L < LEVELS ? btn('play:' + (L + 1), '다음 스테이지') : btn('play:' + L, '다시 하기')}</div></div>`); for (const v of ui.querySelectorAll('[data-w]')) v.getContext('2d').drawImage(armPic(v.dataset.w, false), 0, 0, 96, 96); }
  else { Hook.sfx('lose'); const shut = run.best.js.some((j, s) => run.shut(s, j)), tip = shut ? '가장 좋은 길은 나무 상자로 막혀 있습니다. 상자를 부숴야 큰 곱하기 문이 열립니다.' : '적이 길로 내려오면 그 길로 대포를 옮겨 막고, 막은 뒤에는 다시 큰 곱하기 길로 돌아가세요.'; show(`<div class="box s"><h2>적이 대포까지 왔습니다</h2><p style="margin-top:6px">${B.name} 남은 체력 ${Math.ceil(B.hp / B.hp0 * 100)}%</p><p class="mut">${tip}</p><div class="row">${btn('home', '스테이지 선택', 'g')}${btn('play:' + L, '다시 도전')}</div></div>`); }
}
document.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (!b || b.disabled) return; const [k, v] = b.dataset.a.split(':'); A[k](v); });
$('#pause').addEventListener('click', A.pause);
// 배속: 1 → 2 → 3 → 1 (버튼 또는 F)
const spd = d => { S.spd = (S.spd + d - 1) % 3 + 1; const b = $('#spd'); b.textContent = S.spd + '배속'; b.classList.toggle('on', S.spd > 1); if (d) save(); }; $('#spd').addEventListener('click', () => { spd(1); $('#spd').blur(); });
const ult = () => { if (run && !paused && !run.over) run.fire(); }; $('#ult').addEventListener('click', () => { ult(); $('#ult').blur(); });

// 조작: 마우스 위치를 부드럽게 따라감 / 트랙패드 두 손가락 쓸기 / 화살표
const aim = e => { if (run) run.tx = (e.clientX - W / 2) / (run.zombie ? Z3(0, 0) : P(0, CANNON_Z))[2]; };
addEventListener('pointerdown', e => { wake(); if (e.target === cv) aim(e); }); cv.addEventListener('pointermove', aim);
addEventListener('wheel', e => { if (run && !paused) { run.tx = clamp(run.tx + e.deltaX * .016, -(run.AX || 4), run.AX || 4); e.preventDefault(); } }, { passive: false });
addEventListener('keydown', e => { wake(); if (e.metaKey || e.ctrlKey) return; keys[e.key] = 1; if (e.key === ' ' && !ui.innerHTML) { e.preventDefault(); if (!e.repeat) ult(); } if ((e.key === 'f' || e.key === 'F' || e.key === 'ㄹ') && !ui.innerHTML && !e.repeat) spd(1); if (/^[1-4]$/.test(e.key) && !ui.innerHTML) pick(e.key - 1); if (e.key === 'Escape') { e.preventDefault(); if (paused) A.resume(); else A.pause(); } });
addEventListener('keyup', e => { delete keys[e.key]; }); addEventListener('blur', () => { keys = {}; A.pause(); });
function resize() { const d = Math.min(2, devicePixelRatio || 1); W = innerWidth; HH = innerHeight; cv.width = W * d; cv.height = HH * d; cx.setTransform(d, 0, 0, d, 0, 0); } addEventListener('resize', resize);

// 왼쪽 아래: 지금 들 수 있는 무기. 누르거나 숫자 키로 바꿔 듦
function gunUi(r) {
  const el = $('#wps'), g = r.zombie ? [null] : r.guns, id = g.join() + '|' + r.wp + '|' + g.map(k => r.arm && r.arm[k]); el.hidden = g.length < 2 || !!ui.innerHTML; if (el.dataset.id === id) return; el.dataset.id = id;
  el.innerHTML = g.map((k, i) => `<button data-g="${i}" class="${k === r.wp ? 'on' : ''}" aria-label="${k ? ARMS[k].name : '대포'}"><canvas width="104" height="104"></canvas><b>${i + 1}</b></button>`).join(''); el.querySelectorAll('canvas').forEach((v, i) => v.getContext('2d').drawImage(armPic(g[i] || 'cannon', false), 0, 0, 104, 104));
}
const pick = i => { if (run && !run.zombie && !run.over && !paused && i < run.guns.length) { run.use(run.guns[i]); Hook.sfx('plus'); } };
$('#wps').addEventListener('click', e => { const b = e.target.closest('[data-g]'); if (b) pick(+b.dataset.g); });
function gaugeUi(r) { const ub = $('#ult'), full = r.gauge >= 1, pc = Math.floor(r.gauge * 100); if (ub.dataset.p !== pc + '') { ub.dataset.p = pc; ub.style.setProperty('--p', pc + '%'); ub.classList.toggle('on', full); ub.querySelector('small').textContent = full ? 'Space' : pc + '%'; } }
function hud(c) {
  gaugeUi(run); if (run.zombie) gunUi(run); if (run.zombie) return zhud(c, run, W, HH);
  const r = run, B = r.boss, w = Math.min(340, W - 170), x = W / 2 - w / 2; c.fillStyle = 'rgba(31,40,66,.85)'; rr(c, x - 6, 15, w + 12, 24, 10); c.fill();
  if (!B.on) { const q = clamp(r.t / r.bossAt, 0, 1); c.fillStyle = '#7a6cb0'; rr(c, x, 20, Math.max(0, w * q), 14, 5); c.fill(); label(c, `${B.name} 도착까지 ${Math.max(1, Math.ceil(r.bossAt - r.t))}초`, W / 2, 56, 17, '#e6dcff'); }
  else { c.fillStyle = B.rage ? (Math.sin(r.t * 10) > 0 ? '#ff2a1a' : '#b3180c') : '#e2402f'; rr(c, x, 20, Math.max(0, w * B.hp / B.hp0), 14, 5); c.fill(); label(c, `${B.name}  ${fmt(B.hp)}${B.rage ? '  분노' : ''}`, W / 2, 56, 17, B.rage ? '#ffb0a0' : '#fff'); }
  badge(c, `적 ${fmt(r.redN)}`, W - 64, 84, '#b5362a', 15); badge(c, `처치 ${fmt(r.kills)}`, W - 64, 114, '#c7741a', 15);
  const up = [...Object.keys(r.gear), ...Object.keys(r.arm).filter(k => !ARMS[k].gun)]; gunUi(r); up.forEach((k, i) => { const y = 34 + i * 42; c.fillStyle = 'rgba(251,243,223,.92)'; rr(c, 12, y - 19, 38, 38, 9); c.fill(); c.drawImage(armPic(k, false), 13, y - 19, 36, 36); if (r.arm[k] > 1) label(c, '×' + r.arm[k], 44, y + 13, 13, '#ffe27a'); });
  invasionHud(c, r);
  const [bx, by, bk] = P(r.x, CANNON_Z); if (!(B.inv && B.inv.ph === 'warn')) badge(c, fmt(r.blueN), bx, by - bk * 2.1, '#1f62b0', Math.max(14, bk * .38));
  if (r.near > .62 && !r.over && !(B.inv && B.inv.ph === 'march') && Math.sin(r.t * 12) > -.4) label(c, r.near >= .9 ? '대포 앞까지 왔습니다!' : '적이 길로 내려옵니다!', W / 2, HH * .74, r.near >= .9 ? 28 : 21, '#ffd23c', 'rgba(140,16,8,.95)');
  if (r.t < 3.5) label(c, `${r.level}스테이지 · ${r.map}`, W / 2, HH * .3, 24, '#ffe27a'); if (r.t > .6 && r.t < 4.5) label(c, '적군이 몰려옵니다!', W / 2, HH * .3 + 34, 30, '#fff', 'rgba(140,16,8,.95)');
  if (B.come !== undefined && B.on) label(c, `${B.name} 등장!`, W / 2, HH * .42, Math.min(56, HH * .07), '#fff', '#4a0805');
  if (r.t < 7 && r.level <= 4) { label(c, '마우스로 대포를 옮겨 갈래 길 중 하나로 쏘세요', W / 2, HH * .93 - 24, 19, '#fff'); label(c, '양옆 무기고에 병사를 쏘아 숫자를 채우면 대포가 새 무기로 바뀝니다. 적이 대포에 닿으면 끝나요', W / 2, HH * .93 + 2, 15, '#ffd9cf'); }
}
// 보스 침공 예고 띠와 막는 동안의 안내
function invasionHud(c, r) {
  const B = r.boss, I = B.inv; if (!I || r.over) return;
  if (I.ph === 'warn' || I.ph === 'leap') {
    const t = I.ph === 'warn' ? I.t : 1.6 + I.t, a = clamp(t / .2, 0, 1) * clamp((2.4 - t) / .3, 0, 1), b = HH * .1 * a, y = HH * .76, h = HH * .16; c.fillStyle = 'rgba(10,6,14,.92)'; c.fillRect(0, 0, W, b); c.fillRect(0, HH - b, W, b);
    c.globalAlpha = a; c.fillStyle = 'rgba(150,14,8,.88)'; c.fillRect(0, y - h / 2, W, h); c.save(); c.beginPath(); c.rect(0, y - h / 2, W, h); c.clip(); for (const q of [y - h / 2, y + h / 2 - 12]) for (let i = -1; i < W / 40 + 1; i++) { const x = i * 40 + (r.t * 90 % 40); poly(c, '#ffd23c', x, q + 12, x + 12, q, x + 30, q, x + 18, q + 12); } c.restore();
    const k = 1 + .6 * (1 - clamp(t / .25, 0, 1)); label(c, '보스 침공!', W / 2, y - h * .08, Math.min(64, HH * .078) * k, '#fff', '#4a0805'); label(c, `${B.name}, 성문을 뛰어넘습니다`, W / 2, y + h * .27, Math.min(20, HH * .026), '#ffe27a', '#4a0805'); c.globalAlpha = 1;
  } else if (I.ph === 'march') { const g = c.createRadialGradient(W / 2, HH / 2, HH * .45, W / 2, HH / 2, Math.max(W, HH) * .62); g.addColorStop(0, 'rgba(190,20,10,0)'); g.addColorStop(1, `rgba(190,20,10,${.38 + Math.sin(r.t * 7) * .1})`); c.fillStyle = g; c.fillRect(0, 0, W, HH); label(c, '보스가 내려오는 길을 쏴서 밀어내세요!', W / 2, HH * .94, 24, '#ffd23c', 'rgba(120,12,6,.95)'); }
}
let last = performance.now();
function update(dt) {
  if (demo) { demo.tx = Math.sin(demo.t * .45) * demo.XW; demo.step(dt); if (demo.over || demo.t > 45) demo = new Run(S.open); }
  if (!run || paused) return;
  if (!run.over) { const k = (keys.ArrowRight || keys.d || keys['ㅇ'] ? 1 : 0) - (keys.ArrowLeft || keys.a || keys['ㅁ'] ? 1 : 0); if (k) run.tx = clamp(run.x + k * 1.6, -(run.AX || 4), run.AX || 4); run.pace = PACE[S.pace]; const I = run.boss && run.boss.inv; const d = dt * run.pace * (I && I.ph === 'warn' ? .75 : 1) * (run.zombie ? 1.3 : 1); for (let i = 0; i < S.spd && !run.over; i++) run.step(d); if (run.over) ended = 1.1; }
  else if (ended > 0) { run.t += dt; run.ult = run.air = null; run.tick(dt * .6); if ((ended -= dt) <= 0) finish(); }
}
function frame(t) { update(Math.min(.04, (t - last) / 1000)); last = t; const r = run || demo; if (r && r.zombie) drawZ(cx, r, W, HH); else if (r) drawRun(cx, r, W, HH); if (run) hud(cx); requestAnimationFrame(frame); }
resize(); spd(0); home(); save(); requestAnimationFrame(frame);

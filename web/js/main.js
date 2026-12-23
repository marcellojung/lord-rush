'use strict';
// ───────── 입력, 화면 전환, 저장 ─────────
const $ = s => document.querySelector(s), cv = $('#cv'), cx = cv.getContext('2d'), ui = $('#ui');
const KEY = 'lordrush.stages.v2', PACE = { slow: .45, mid: .65, fast: .9 };
let W = 0, HH = 0, run = null, paused = false, ended = 0, keys = {}, ac = null, demo = null;
let S = { open: 1, stars: {}, mute: false, pace: 'mid' };
try { const j = window.__SAVE__ || localStorage.getItem(KEY); if (j) S = { ...S, ...JSON.parse(j) }; } catch (e) { /* 새로 시작 */ }
S.open = clamp(Math.floor(+S.open) || 1, 1, LEVELS); if (!PACE[S.pace]) S.pace = 'mid';
function save() { const j = JSON.stringify(S); try { localStorage.setItem(KEY, j); } catch (e) { /* noop */ } try { window.webkit.messageHandlers.save.postMessage(j); } catch (e) { /* 브라우저 */ } }

const lastS = {}, SND = { shot: [[760, .03, 'triangle', .02]], cannon: [[120, .16, 'triangle', .13]], plus: [[880, .07, 'sine', .07]], jack: [[523, .1, 'triangle', .14], [784, .1, 'triangle', .14, .09], [1047, .25, 'triangle', .14, .18]], bad: [[240, .14, 'triangle', .1]], ult: [[70, .9, 'sawtooth', .16], [140, .7, 'triangle', .2], [523, .5, 'triangle', .12, .1]], hit: [[150, .09, 'triangle', .12]], boom: [[95, .3, 'triangle', .24]], horn: [[220, .4, 'triangle', .13]], win: [[523, .14, 'triangle', .15], [659, .14, 'triangle', .15, .14], [784, .14, 'triangle', .15, .28], [1047, .4, 'triangle', .15, .42]], lose: [[392, .2, 'triangle', .13], [330, .2, 'triangle', .13, .2], [262, .4, 'triangle', .13, .4]] };
Hook.sfx = k => { if (S.mute || !ac || ac.state !== 'running' || !run) return; const t = ac.currentTime; if (t - (lastS[k] || 0) < .07) return; lastS[k] = t; for (const [f, d, w, v, o = 0] of SND[k]) { const a = ac.createOscillator(), g = ac.createGain(); a.type = w; a.frequency.setValueAtTime(f, t + o); if (k === 'boom' || k === 'ult' || k === 'hit' || k === 'cannon') a.frequency.exponentialRampToValueAtTime(f * .5, t + o + d); g.gain.setValueAtTime(v, t + o); g.gain.exponentialRampToValueAtTime(.0001, t + o + d); a.connect(g).connect(ac.destination); a.start(t + o); a.stop(t + o + d); } };
const wake = () => { try { ac = ac || new AudioContext(); if (ac.state !== 'running') ac.resume(); } catch (e) { /* 소리 없이 */ } };

const btn = (a, t, c = '') => `<button class="btn ${c}" data-a="${a}">${t}</button>`;
function show(h) { ui.innerHTML = h; $('#pause').hidden = $('#ult').hidden = !!h || !run; const b = ui.querySelector('[data-f]') || ui.querySelector('.btn:last-child'); if (b) b.focus({ preventScroll: true }); }
function home() {
  run = null; paused = false; demo = new Run(S.open);
  show(`<div class="box"><canvas id="logo" width="880" height="376" role="img" aria-label="로드 러시"></canvas><p class="mut">대포로 병사를 쏘아 곱하기 문을 지나게 하고, 빨간 군대 뒤의 보스를 쓰러뜨리세요</p><div class="lv">${Array.from({ length: LEVELS }, (_, i) => { const L = i + 1, st = S.stars[L] || 0, now = L === S.open && !st; return `<button data-a="play:${L}" class="${now ? 'now' : BOSSES[i].king ? 'k' : ''}" ${L > S.open ? 'disabled' : ''} ${L === S.open ? 'data-f' : ''} aria-label="${L}스테이지">${L}<small>${now ? '도전' : st ? '★'.repeat(st) : ''}</small></button>`; }).join('')}</div>
  <div class="set"><span>속도</span><span class="seg">${[['slow', '느긋하게'], ['mid', '보통'], ['fast', '빠르게']].map(([k, n]) => `<button data-a="pace:${k}" class="${S.pace === k ? 'on' : ''}">${n}</button>`).join('')}</span><span class="seg"><button data-a="mute" class="${S.mute ? '' : 'on'}">소리 ${S.mute ? '꺼짐' : '켜짐'}</button></span></div></div>`);
  drawLogo($('#logo').getContext('2d'), 440, 176, 836);
}
const A = {
  play(L) { run = new Run(+L); demo = null; paused = false; ended = 0; show(''); Hook.sfx('horn'); },
  home, pace(k) { S.pace = k; save(); home(); }, mute() { S.mute = !S.mute; save(); home(); }, resume() { paused = false; show(''); },
  pause() { if (!run || run.over || paused) return; paused = true; show(`<div class="box s"><h2>일시정지</h2><p class="mut">스테이지 ${run.level}</p><div class="row">${btn('home', '스테이지 선택', 'g')}${btn('resume', '계속하기')}</div></div>`); },
};
function finish() {
  const L = run.level, B = run.boss, held = run.stars > 2 ? '적이 길 끝까지 내려오지 못했습니다' : run.stars > 1 ? '적을 광장 앞에서 막았습니다' : '적이 대포 바로 앞까지 왔습니다';
  if (run.over === 'win') { const st = run.stars; S.stars[L] = Math.max(S.stars[L] || 0, st); S.open = Math.max(S.open, Math.min(LEVELS, L + 1)); save(); Hook.sfx('win'); show(`<div class="box s"><h2>${L === LEVELS ? '왕국을 되찾았습니다' : B.name + ' 격파'}</h2><div class="star" aria-label="별 ${st}개">${'★'.repeat(st)}<i>${'★'.repeat(3 - st)}</i></div><p>처치 <b>${fmt(run.kills)}명</b></p><p class="mut">${held}</p><div class="row">${btn('home', '스테이지 선택', 'g')}${L < LEVELS ? btn('play:' + (L + 1), '다음 스테이지') : btn('play:' + L, '다시 하기')}</div></div>`); }
  else { Hook.sfx('lose'); const shut = run.best.js.some((j, s) => run.shut(s, j)), tip = shut ? '가장 좋은 길은 나무 상자로 막혀 있습니다. 상자를 부숴야 큰 곱하기 문이 열립니다.' : '적이 길로 내려오면 그 길로 대포를 옮겨 막고, 막은 뒤에는 다시 큰 곱하기 길로 돌아가세요.'; show(`<div class="box s"><h2>적이 대포까지 왔습니다</h2><p style="margin-top:6px">${B.name} 남은 체력 ${Math.ceil(B.hp / B.hp0 * 100)}%</p><p class="mut">${tip}</p><div class="row">${btn('home', '스테이지 선택', 'g')}${btn('play:' + L, '다시 도전')}</div></div>`); }
}
document.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (!b || b.disabled) return; const [k, v] = b.dataset.a.split(':'); A[k](v); });
$('#pause').addEventListener('click', A.pause);
const ult = () => { if (run && !paused && !run.over) run.fire(); }; $('#ult').addEventListener('click', () => { ult(); $('#ult').blur(); });

// 조작: 마우스 위치를 부드럽게 따라감 / 트랙패드 두 손가락 쓸기 / 화살표
const aim = e => { if (run) run.tx = (e.clientX - W / 2) / P(0, CANNON_Z)[2]; };
addEventListener('pointerdown', e => { wake(); if (e.target === cv) aim(e); }); cv.addEventListener('pointermove', aim);
addEventListener('wheel', e => { if (run && !paused) { run.tx = clamp(run.tx + e.deltaX * .016, -run.XW, run.XW); e.preventDefault(); } }, { passive: false });
addEventListener('keydown', e => { wake(); if (e.metaKey || e.ctrlKey) return; keys[e.key] = 1; if (e.key === ' ' && !ui.innerHTML) { e.preventDefault(); if (!e.repeat) ult(); } if (e.key === 'Escape') { e.preventDefault(); if (paused) A.resume(); else A.pause(); } });
addEventListener('keyup', e => { delete keys[e.key]; }); addEventListener('blur', () => { keys = {}; A.pause(); });
function resize() { const d = Math.min(2, devicePixelRatio || 1); W = innerWidth; HH = innerHeight; cv.width = W * d; cv.height = HH * d; cx.setTransform(d, 0, 0, d, 0, 0); } addEventListener('resize', resize);

function hud(c) {
  const r = run, B = r.boss, w = Math.min(340, W - 170), x = W / 2 - w / 2; c.fillStyle = 'rgba(31,40,66,.85)'; rr(c, x - 6, 15, w + 12, 24, 10); c.fill();
  c.fillStyle = B.rage ? (Math.sin(r.t * 10) > 0 ? '#ff2a1a' : '#b3180c') : '#e2402f'; rr(c, x, 20, Math.max(0, w * B.hp / B.hp0), 14, 5); c.fill(); label(c, `${B.name}  ${fmt(B.hp)}${B.rage ? '  분노' : ''}`, W / 2, 56, 17, B.rage ? '#ffb0a0' : '#fff');
  badge(c, `적 ${fmt(r.redN)}`, W - 64, 84, '#b5362a', 15); badge(c, `처치 ${fmt(r.kills)}`, W - 64, 114, '#c7741a', 15);
  const up = [r.gear.gun && '총', r.gear.cannon && '대포', r.gear.tank && '탱크'].filter(Boolean); up.forEach((s, i) => badge(c, s, 46, 28 + i * 30, '#1f2842', 15));
  const [bx, by, bk] = P(r.x, CANNON_Z); badge(c, fmt(r.blueN), bx, by - bk * 2.1, '#1f62b0', Math.max(14, bk * .38));
  const ub = $('#ult'), full = r.gauge >= 1, pc = Math.floor(r.gauge * 100); if (ub.dataset.p !== pc + '') { ub.dataset.p = pc; ub.style.setProperty('--p', pc + '%'); ub.classList.toggle('on', full); ub.querySelector('small').textContent = full ? 'Space' : pc + '%'; }
  if (r.near > .62 && !r.over && Math.sin(r.t * 12) > -.4) label(c, r.near >= .9 ? '대포 앞까지 왔습니다!' : '적이 길로 내려옵니다!', W / 2, HH * .74, r.near >= .9 ? 28 : 21, '#ffd23c', 'rgba(140,16,8,.95)');
  if (r.t < 3.5) label(c, `${r.level}스테이지 · ${r.map}`, W / 2, HH * .3, 24, '#ffe27a');
  if (r.t < 7 && r.level <= 4) { label(c, '마우스로 대포를 옮겨 갈래 길 중 하나로 쏘세요', W / 2, HH * .93 - 24, 19, '#fff'); label(c, '적이 대포에 닿으면 끝납니다. 게이지가 차면 Space 키로 불벼락을 쓰세요', W / 2, HH * .93 + 2, 15, '#ffd9cf'); }
}
let last = performance.now();
function update(dt) {
  if (demo) { demo.tx = Math.sin(demo.t * .45) * demo.XW; demo.step(dt); if (demo.over || demo.t > 45) demo = new Run(S.open); }
  if (!run || paused) return;
  if (!run.over) { const k = (keys.ArrowRight || keys.d || keys['ㅇ'] ? 1 : 0) - (keys.ArrowLeft || keys.a || keys['ㅁ'] ? 1 : 0); if (k) run.tx = clamp(run.x + k * 1.6, -run.XW, run.XW); run.pace = PACE[S.pace]; run.step(dt * run.pace); if (run.over) ended = 1.1; }
  else if (ended > 0) { run.t += dt; run.ult = null; run.tick(dt * .6); if ((ended -= dt) <= 0) finish(); }
}
function frame(t) { update(Math.min(.04, (t - last) / 1000)); last = t; const r = run || demo; if (r) drawRun(cx, r, W, HH); if (run) hud(cx); requestAnimationFrame(frame); }
resize(); home(); save(); requestAnimationFrame(frame);

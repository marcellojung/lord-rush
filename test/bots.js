// 봇: 대포 위치만 정한다.
//  lag: 판단 주기(초), noise: 조준 흔들림, H: 대포까지 몇 초 남은 적부터 막으러 가나,
//  miss: 판단할 때 내려오는 적을 못 보고 넘어갈 확률, wander: 엉뚱한 길로 갈 확률. [a, b] 는 판마다 그 사이에서 뽑음
// 막아야 할 곳: 's1:0' = 1구간 0번 길로 내려오는 적, 'y' = 광장까지 들어온 적. 이미 그 길로 올라가는 아군 몫은 뺌
function threats(r, H) {
  const need = {}, eta = {}, at = {};
  for (const e of r.red) if (e.in) { const t = Math.max(0, e.sec < 0 ? Math.hypot(e.x - r.x, e.z) : e.z + 1) / r.rl; if (t > H) continue; const k = e.sec < 0 ? 'y' : 's' + e.sec + ':' + e.j; need[k] = (need[k] || 0) + e.w; if (!(eta[k] <= t)) { eta[k] = t; at[k] = e.x; } }
  for (const u of r.blue) { if (u.z >= ZT || u.arm !== undefined) continue; const js = u.sec === undefined ? r.trace(0, Z0, u.x) : [...Array(u.sec)].concat(r.trace(u.sec, u.z, u.x)); js.forEach((j, s) => { const k = 's' + s + ':' + j; if (j !== undefined && need[k] > 0) need[k] -= u.q; }); }
  return { need, eta, at };
}
// 지금 가장 쓸모 있는 길: 몫이 크고, 상자를 부수는 데 오래 걸리지 않고, 무기 상자가 있으면 더 좋음 (처음 35초 안에 12초 안에 부술 수 있으면 먼저 부숨)
function score(r, p) { const q = r.route(p.xm), t = q.hold / r.out, loot = q.lanes.some(l => l.crate && l.crate.hp > 0 && l.crate.rw) ? (r.t < 35 && t < 12 ? 30 : 1.5) : 1; return q.w * loot * Math.max(.02, 30 - t); }
function bestPath(r, ok = () => true) { let b = null, bv = -1; for (const p of r.paths) if (ok(p)) { const v = score(r, p); if (v > bv) { bv = v; b = p; } } return b; }
function aimAt(r, H, miss = 0) {
  if (Math.random() >= miss) {
    const I = r.boss.inv; if (I && I.ph !== 'fly') return I.sec < 0 ? r.boss.x : I.xm;   // 쳐들어오는 보스부터 막음
    const { need, eta, at } = threats(r, H); let k = null; for (const q in need) if (need[q] > 0 && (k === null || eta[q] < eta[k])) k = q;
    if (k === 'y') return at.y; if (k) { const p = bestPath(r, p => p.js[+k[1]] === +k.split(':')[1]); if (p) return p.xm; }
  }
  // 급한 적이 없으면 무기고로: 싼 쪽부터. 병사가 전장에 어느 정도 쌓인 뒤에
  if (r.t > 5 && r.near < .5) { const d = r.depot.filter(d => d.q.length && d.q[0].n / r.out < 6).sort((a, b) => a.q[0].n - b.q[0].n)[0]; if (d && (d.q[0].n < d.q[0].n0 || r.t % 16 < 5)) return d.x; }
  return bestPath(r).xm;
}
function play(level, bot, cap = { blue: 550, red: 1000 }) {
  const v = k => Array.isArray(k) ? rnd(k[0], k[1]) : k, lag = v(bot.lag), noise = v(bot.noise), H = v(bot.H), miss = v(bot.miss), wander = v(bot.wander);
  const r = new Run(level, cap); let next = 0;
  while (!r.over && r.t < 120) {
    if (r.t >= next) { next = r.t + lag * rnd(.7, 1.3); r.tx = H < 0 ? 0 : (Math.random() < wander ? r.paths[Math.floor(Math.random() * r.paths.length)].xm : aimAt(r, H, miss)) + rnd(-noise, noise); }
    if (r.gauge >= 1 && H >= 0 && (r.near > .6 || Math.random() < .01)) r.fire();   // 적이 길 아래쪽까지 오면 불벼락
    r.step(1 / 30);
  }
  return r;
}
const GOOD = { lag: .2, noise: .1, H: 5, miss: 0, wander: 0 }, CASUAL = { lag: [.5, 1], noise: .8, H: [2.5, 5], miss: [.15, .4], wander: [.05, .25] }, IDLE = { lag: 9, noise: 0, H: -1, miss: 0, wander: 0 };
const one = (L, N) => {
  const run = b => Array.from({ length: N }, () => play(L, b)), w = a => a.filter(r => r.over === 'win').length / N, ga = run(GOOD), m = (a, f) => Math.round(a.reduce((s, r) => s + f(r), 0) / a.length);
  const won = ga.filter(r => r.over === 'win');
  return { L, g: w(ga), c: w(run(CASUAL)), i: w(run(IDLE)), t: m(ga, r => r.t), s: won.length ? (won.reduce((s, r) => s + r.stars, 0) / won.length).toFixed(1) : '-', h: m(ga, r => r.worst * 100) };
};

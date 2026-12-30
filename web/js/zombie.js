'use strict';
// ───────── 좀비 모드: 안개 낀 다리 위에서 버티기 ─────────
// 왼쪽 차로를 쏘면 잠긴 무기가 풀리고, 오른쪽 차로에서는 좀비가 몰려온다. 분대가 다 쓰러지면 끝
const ZR = 21;                          // 총알이 닿는 거리. 그 너머의 좀비 떼는 계속 다가옴
const ZFAR = 36, ITEM_Z = [8, 14, 20, 26], ZHIT = 10;   // 좀비가 나타나는 거리, 무기가 줄 선 자리, 총알 한 발의 기본 피해
const ITEMS = {
  men: { name: '신병', sec: 3.5, tip: '분대원이 늘어남' }, mg: { name: '기관총', sec: 5, tip: '연사 속도 +35%' }, shot: { name: '산탄총', sec: 6, tip: '피해 +40%, 넓게 퍼짐' }, drone: { name: '드론', sec: 6, tip: '가까운 좀비를 알아서 쏨' },
  rocket: { name: '로켓', sec: 7, tip: '3초마다 한 무리를 날림' }, flame: { name: '화염방사기', sec: 6, tip: '코앞의 좀비를 태움' }, mech: { name: '거대 로봇', sec: 13, tip: '오른쪽 차로를 함께 지킴' },
};
const ITEM_SEQ = ['men', 'mg', 'drone', 'men', 'shot', 'mech', 'rocket', 'men', 'flame', 'mg', 'men', 'mech', 'shot', 'drone'];
const HOLD = ['mg', 'shot', 'rocket', 'flame'];   // 손에 드는 무기
const HORDE = ['낡은 다리', '안개 속 발소리', '달리는 놈들', '덩치', '다리의 주인'];

class ZRun {
  constructor() {
    this.zombie = true; this.t = 0; this.x = 2.4; this.tx = 2.4; this.n = 4; this.kills = 0; this.wave = 0; this.over = null; this.shake = 0; this.hurt = 0; this.gauge = 0; this.kick = 0; this.cd = .3;
    this.zs = []; this.bs = []; this.fx = []; this.gates = []; this.have = {}; this.wcd = {}; this.items = []; this.seq = 0; this.todo = []; this.next = .3; this.gt = 6; this.air = null; this.shells = []; this.slide = 0; this.best = 0; this.heat = 0; this.fever = 0; this.wp = 'gun'; this.bt = 5; this.amb = 20;
    while (this.items.length < 4) this.queue(); this.face();
  }
  get rate() { return 7 * (1 + .35 * (this.have.mg || 0)); }
  get hit() { return ZHIT * (1 + .4 * (this.have.shot || 0)); }
  get dps() { return this.n * this.hit * this.rate; }
  get rad() { return Math.min(1.7, .3 * Math.sqrt(this.n)); }
  get power() { return Math.pow(1.85, this.wave - 1); }   // 물결마다 좀비가 질겨지는 정도
  queue() { this.items.push({ k: ITEM_SEQ[this.seq++ % ITEM_SEQ.length], hp: 0, hp0: 0, flash: 0 }); }
  face() { const a = this.items[0]; a.hp = a.hp0 = Math.ceil(this.dps * ITEMS[a.k].sec * (1 + this.wave * .12) / 10) * 10; }   // 맨 앞에 온 무기의 숫자는 지금 화력으로 몇 초 쏠 만큼
  say(x, z, s, c, size = 1) { this.fx.push({ k: 't', x, z, y: 1.4, s, c, size, t: 0 }); }
  puffs(x, z, c, n, s = 1) { for (let i = 0; i < n && this.fx.length < 260; i++) this.fx.push({ k: 'p', x: x + rnd(-.3, .3) * s, z: z + rnd(-.3, .3) * s, y: rnd(.2, .9), vx: rnd(-1.6, 1.6) * s, vy: rnd(1, 3.4) * s, c, t: 0, r: rnd(.7, 1.4) * s }); }
  boom(x, z, r) { this.fx.push({ k: 'x', x, z, y: 0, r, t: 0 }); this.shake = Math.max(this.shake, .4); Hook.sfx('boom'); }
  zom(k, x, z) { const P = this.power, [hp, v, r] = [[17, 2.6, .42], [11, 4.4, .4], [200, 1.9, .8], [2600, 1.4, 1.5], [0, 2.3, .6]][k]; const h = k === 4 ? this.dps * .22 : hp * P; this.zs.push({ k, x, z, hp: h, h0: h, v: v * rnd(.9, 1.1), r, s: Math.random() * 6, flash: 0 }); }
  // 물결: 줄지어 몰려옴. 3부터 뛰는 놈, 4부터 덩치, 다섯 번째마다 다리의 주인
  spawnWave() {
    const w = ++this.wave, n = Math.min(420, 22 + w * 28); this.name = HORDE[Math.min(3, w - 1)]; if (w % 5 === 0) this.name = HORDE[4]; else if (w > 4) this.name = HORDE[1 + w % 3];
    for (let i = 0; i < n; i++) this.todo.push([this.t + .2 + Math.floor(i / n * 3) * 3.4 + (i / n * 3 % 1) * 2.4, w >= 3 && i % 7 === 3 ? 1 : w >= 4 && i % 60 === 40 ? 2 : 0]);
    if (w % 5 === 0) this.todo.push([this.t + 2.5, 3]); this.todo.sort((a, b) => a[0] - b[0]); this.next = this.t + 12; Hook.sfx(w % 5 ? 'horn' : 'roar'); if (w % 5 === 0) this.bossT = this.t;
  }
  // 드럼통: 쏘면 터져 둘레의 좀비를 날림. 옆의 드럼통도 이어서 터짐
  blast(z) { this.boom(z.x, z.z, 3); this.puffs(z.x, z.z, '#ffb13c', 14, 1.8); let n = 0; for (const e of this.zs) if (!e.dead && Math.hypot(e.x - z.x, (e.z - z.z) * .8) < 3.1) { if (e.k < 2) n++; this.harm(e, e.k === 4 || e.k < 2 ? 1e12 : e.h0 * .3); } if (n > 7) this.say(clamp(z.x, 0, 3), z.z, n + '마리 폭파!', '#ffb13c', 1.5); }
  kill(z) { if (z.dead) return; z.dead = 1; if (z.k === 4) return this.blast(z);
    if (this.fever <= 0) { this.heat += [1, 1, 8, 25][z.k] / (45 + this.wave * 14); if (this.heat >= 1) { this.heat = 0; this.fever = 6; this.shake = .8; this.say(this.x, 3, '피버! 화력 2배', '#ffe27a', 2.2); Hook.sfx('ult'); } }
    this.kills++; this.gauge = Math.min(1, this.gauge + [.003, .003, .04, .3][z.k]); this.puffs(z.x, z.z, '#8fbf4a', z.k > 1 ? 24 : 3, z.k > 1 ? 1.8 : 1); if (z.k > 1) { this.boom(z.x, z.z, z.k); if (z.k === 3) { this.say(z.x, z.z, '다리의 주인 격파!', '#ffe27a', 2); this.recruit(6 + this.wave); this.shake = 1; } } }
  harm(z, d) { z.hp -= d; z.flash = .06; if (z.hp <= 0) this.kill(z); }
  recruit(n) { this.n += n; this.say(this.x, 1, (n < 0 ? '−' : '+') + Math.abs(n) + '명', n < 0 ? '#ff6a50' : '#8fe0ff', 1.7); }
  unlock() {
    const a = this.items.shift(), lv = this.have[a.k] = (this.have[a.k] || 0) + 1; this.slide = 1; this.queue(); this.shake = Math.max(this.shake, a.k === 'mech' ? 1 : .5); this.puffs(-2.6, ITEM_Z[0], '#ffe27a', 30, 1.8); this.fx.push({ k: 'w', x: -2.6, z: ITEM_Z[0], y: 0, w: a.k, t: 0 });
    if (a.k === 'men') this.recruit(4 + this.wave); else this.say(-2.6, ITEM_Z[0], ITEMS[a.k].name + (lv > 1 ? ' 강화!' : ' 해금!'), '#ffe27a', a.k === 'mech' ? 2.4 : 1.7); Hook.sfx(a.k === 'mech' ? 'ult' : 'jack'); if (HOLD.includes(a.k)) this.wp = a.k; this.face();   // 분대가 새 무기로 바꿔 듦
  }
  fire() { if (this.gauge < 1 || this.air || this.over) return false; this.gauge = 0; this.air = { t: 0, n: 0 }; this.say(0, 4, '공습!', '#ffe27a', 2.4); Hook.sfx('ult'); return true; }
  step(dt) {
    if (this.over) return; this.t += dt; const T = this.t; this.hurt = Math.max(0, this.hurt - dt * 1.5); this.kick = Math.max(0, this.kick - dt * 9); this.slide = Math.max(0, this.slide - dt * 2.5); this.x += clamp((clamp(this.tx, -4, 4) - this.x) * 9, -15, 15) * dt;
    if (T >= this.next) this.spawnWave();
    while (this.todo.length && this.todo[0][0] <= T) { const k = this.todo.shift()[1]; this.zom(k, k === 3 ? 2.5 : rnd(.4, 4.7), ZFAR + rnd(0, 1.5)); }
    // 숫자 문: 쏠수록 커짐. 오른쪽 차로에 서서 맞으면 그만큼 분대원이 늘거나 줆
    if (T >= this.gt) { this.gt = T + rnd(15, 20); const v = -Math.round(4 + this.n * .3); this.gates.push({ z: ZFAR - 6, v, unit: Math.max(ZHIT, this.dps / (5 + this.n * .12)), acc: 0, flash: 0, top: 6 + this.wave }); }
    for (const g of this.gates) { g.z -= 3.1 * dt; g.flash -= dt; if (g.z < .6 && !g.done) { g.done = true; if (this.x > -.2) { const v = Math.max(g.v, 1 - this.n); if (v) this.recruit(v); Hook.sfx(g.v >= 0 ? 'jack' : 'bad'); if (g.v < 0) this.hurt = .7; } } } this.gates = this.gates.filter(g => !g.done);
    if (T >= this.bt) { this.bt = T + rnd(5, 8); this.zom(4, rnd(1, 4), ZFAR); }
    // 난간 기습: 바다에서 기어올라 코앞에 떨어짐
    if (T >= this.amb) { this.amb = T + rnd(11, 16); const n = Math.min(26, 5 + this.wave * 2), z0 = rnd(9, 12); for (let i = 0; i < n; i++) { this.zom(i % 5 === 4 ? 1 : 0, 5 - (i % 3) * .5, z0 + (i / 3 | 0) * .7); this.zs[this.zs.length - 1].up = .5 + (i % 3) * .15; } this.say(3, z0, '난간을 넘어온다!', '#ff8a5a', 1.6); Hook.sfx('horn'); }
    this.fever = Math.max(0, this.fever - dt); this.heat = Math.max(0, this.heat - dt * .035); const F = this.fever > 0 ? 2 : 1;
    // 분대 사격: 총알 몇 줄이 분대 전체의 화력을 나눠 가짐
    if ((this.cd -= dt) <= 0) {
      this.cd = Math.max(.045, 1 / this.rate / F); this.kick = 1; Hook.sfx('shot'); const m = Math.min(7, this.n), d = this.dps * F * this.cd / m, w = this.rad, sp = .35 * Math.min(3, this.have.shot || 0);
      for (let i = 0; i < m; i++) { const f = m > 1 ? i / (m - 1) * 2 - 1 : 0; this.bs.push({ x: this.x + f * w * .85 + rnd(-.08, .08), z: .8, vx: f * sp, d }); }
      if (this.have.mech) for (const s of [-1, 1]) { const e = this.zs.find(z => !z.dead && z.z > 2 && z.z < ZR), x = this.mx + s * 1.05; this.bs.push({ x, z: 1.6, vx: e ? (e.x + s * .3 - x) * 17 / Math.max(3, e.z - 1.6) : 0, d: this.dps * this.cd * F * .35 * this.have.mech, big: 1 }); }
    }
    this.zs.sort((a, b) => a.z - b.z); const V = 34 * dt, a = this.items[0], sl = this.slide > .05;
    for (const b of this.bs) {
      const z0 = b.z; b.z += V; b.x += b.vx * dt * 2;
      if (b.x < 0 && b.z >= ITEM_Z[0] - 1.6) { if (!sl) { a.hp -= b.d; a.flash = .06; Hook.sfx('hit'); if (Math.random() < .2) this.puffs(b.x, ITEM_Z[0] - 1.6, '#ffd27a', 1); } b.d = 0; if (a.hp <= 0 && !sl && a === this.items[0]) this.unlock(); continue; }
      for (const g of this.gates) if (b.d > 0 && b.x >= 0 && z0 <= g.z + .3 && b.z >= g.z) { g.acc += b.d; b.d = 0; g.flash = .05; while (g.acc >= g.unit) { g.acc -= g.unit; if (g.v < g.top) g.v++; } }
      if (b.d > 0 && b.x > -.4) for (const z of this.zs) { if (z.z > b.z + .3) break; if (z.dead || z.z < z0 - .5 || Math.abs(z.x - b.x) > z.r + (b.big ? .35 : .12)) continue; const d = Math.min(b.d, z.hp); this.harm(z, b.d); b.d -= d; if (b.d < .01) { b.d = 0; break; } }
    }
    this.bs = this.bs.filter(b => b.d > 0 && b.z < ZR); this.support(dt);
    for (const z of this.zs) {
      if (z.dead) continue; z.flash -= dt; if (z.up > 0) { z.up -= dt; continue; } const near = z.z < 6; z.z -= z.v * dt * (near ? 1.15 : 1); if (near && z.k !== 4) z.x += clamp(this.x + Math.sin(z.s) * this.rad * .6 - z.x, -2.6 * dt, 2.6 * dt);
      if (z.z < .5 + this.rad * .4 && Math.abs(z.x - this.x) < this.rad + z.r) { if (z.k === 3) { this.n = 0; } else { this.n -= z.k === 4 ? 3 : z.k === 2 ? 6 : 1; this.kill(z); } this.hurt = Math.max(this.hurt, .6); this.puffs(z.x, .6, '#ff6a50', 4); Hook.sfx('bad'); } else if (z.z < -2.5) { z.dead = 1; if (z.k === 4) continue; this.n -= z.k === 3 ? this.n : z.k === 2 ? 4 : 1; this.hurt = .6; }
    }
    this.zs = this.zs.filter(z => !z.dead); this.best = Math.max(this.best, this.n); for (const i of this.items) i.flash -= dt; this.tick(dt);
    if (this.n <= 0) { this.n = 0; this.over = 'lose'; this.shake = 1; this.hurt = 1; this.puffs(this.x, 0, '#ff5a3c', 30, 1.6); }
  }
  get mx() { return 4.4; }   // 로봇이 서는 자리: 오른쪽 차로 끝에서 스스로 겨눠 쏨
  ready(k, cd, dt) { if (!this.have[k] || (this.wcd[k] = (this.wcd[k] || .5) - dt) > 0) return false; this.wcd[k] = cd; return true; }
  support(dt) {
    const H = this.have, D = this.dps, live = this.zs.filter(z => !z.dead && z.z < ZR);
    if (live.length && this.ready('drone', .16, dt)) for (let i = 0; i < Math.min(3, H.drone); i++) { const z = live[Math.min(live.length - 1, i * 3)]; this.harm(z, D * .16 * .18 * Math.max(1, H.drone / 3)); this.fx.push({ k: 'l', i, x: z.x, z: z.z, y: .6, t: .3 }); }
    if (live.length && this.ready('rocket', 3 / Math.sqrt(H.rocket || 1), dt)) { const z = live[Math.floor(live.length * rnd(.1, .6))]; this.shells.push({ x0: this.x, x: z.x, z: Math.max(4, z.z - 1.5), t: 0 }); Hook.sfx('cannon'); }
    for (const q of this.shells) if ((q.t += dt) > .7) { q.done = 1; this.boom(q.x, q.z, 2.4); for (const z of this.zs) if (!z.dead && Math.hypot(z.x - q.x, z.z - q.z) < 2.6) this.harm(z, D * .35); } this.shells = this.shells.filter(q => !q.done);
    if (H.flame) { this.burning = live.some(z => z.z < 7); if (this.burning) for (const z of live) if (z.z < 6.5 && Math.abs(z.x - this.x) < this.rad + 1) this.harm(z, D * .35 * H.flame * dt); }
    if (this.air) { const q = this.air; q.t += dt; while (q.n < 16 && q.t > .5 + q.n * .09) { const z = 4 + q.n * 2.3, x = q.n % 2 ? 1.4 : 3.6; q.n++; this.boom(x, z, 2.2); for (const e of this.zs) if (!e.dead && Math.abs(e.z - z) < 2.4) this.harm(e, e.k === 3 ? e.h0 * .06 : e.k === 2 ? e.h0 * .8 : 1e12); } if (q.t > 2.4) this.air = null; }
  }
  tick(dt) { this.shake = Math.max(0, this.shake - dt * 2.5); for (const f of this.fx) { f.t += dt; if (f.k === 'p') { f.x += f.vx * dt; f.y = Math.max(0, f.y + f.vy * dt); f.vy -= 9 * dt; } else if (f.k === 't') f.y += dt; } this.fx = this.fx.filter(f => f.t < (f.k === 't' ? 1.2 : f.k === 'l' ? .38 : .6)); }
}

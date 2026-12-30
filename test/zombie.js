// 좀비 모드를 봇이 플레이해 몇 물결까지 가는지 잰다: node test/zombie.js [판수] [봇 이름]. 한 판은 5분까지
const fs = require('fs'), vm = require('vm'), path = require('path'), js = f => fs.readFileSync(path.join(__dirname, '../web/js', f), 'utf8').replace(/^'use strict';/, '');
vm.runInThisContext(js('rules.js') + js('zombie.js') + '\nglobalThis.ZRun = ZRun; globalThis.rnd = rnd;');
// 봇: 좀비가 H 칸 안에 오면 그쪽을 쏘고, 아니면 왼쪽 무기를 쏨. lag 판단 주기, noise 조준 흔들림
function play({ lag, noise, H, side }) {
  const r = new ZRun(); let next = 0;
  while (!r.over && r.t < 300) {
    if (r.t >= next) { next = r.t + lag * rnd(.7, 1.3); const z = r.zs[0], g = r.gates.find(g => g.z < 9); r.tx = side !== undefined ? side : (g && g.v < 0 && !(z && z.z < 6) ? -2.5 : (z && z.z < H) || (g && g.v > 0) ? (z ? z.x : 2.5) : -2.5) + rnd(-noise, noise); }
    if (r.gauge >= 1 && side === undefined && r.zs.filter(z => z.z < 20).length > 60) r.fire(); r.step(1 / 30);
  }
  return r;
}
const N = +process.argv[2] || 12, bots = { 고수: { lag: .15, noise: .2, H: 20 }, 평범: { lag: .6, noise: .8, H: 14 }, 왼쪽만: { lag: 9, noise: 0, side: -2.5 }, 오른쪽만: { lag: 9, noise: 0, side: 2.5 } };
for (const [k, b] of Object.entries(bots)) { if (process.argv[3] && process.argv[3] !== k) continue; const rs = Array.from({ length: N }, () => play(b)).sort((a, b) => a.t - b.t), m = rs[N >> 1]; console.log(k, '물결', rs.map(r => r.wave).join(' '), '/ 가운데', Math.round(m.t) + '초', '처치', m.kills, '분대 최대', m.best); }

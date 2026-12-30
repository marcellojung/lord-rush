// 화면 없이 봇이 30스테이지를 플레이해 난이도를 잰다: node test/sim.js [판수] [스테이지,스테이지…]
// 스테이지마다 독립적이라 여러 스레드에서 동시에 돌림 (코어 절반까지만 사용)
const { Worker, isMainThread, parentPort, workerData } = require('worker_threads'), fs = require('fs'), vm = require('vm'), path = require('path');
if (!isMainThread) {
  vm.runInThisContext(fs.readFileSync(path.join(__dirname, '../web/js/rules.js'), 'utf8').replace(/^'use strict';/, '') + fs.readFileSync(path.join(__dirname, 'bots.js'), 'utf8') + '\nglobalThis.one = one;', { filename: 'game.js' });
  parentPort.on('message', L => parentPort.postMessage(one(L, workerData)));
} else {
  const N = +process.argv[2] || 12, only = process.argv[3], todo = only ? only.split(',').map(Number) : Array.from({ length: 30 }, (_, i) => 30 - i), total = todo.length, out = [], k = Math.max(1, Math.min(6, require('os').cpus().length >> 1));
  const done = () => {
    out.sort((a, b) => a.L - b.L); console.log('스테이지  고수 평범 막함   길이  고수 별  가장 가까이 온 적');
    for (const o of out) console.log(String(o.L).padStart(4), '   ', o.g.toFixed(2), o.c.toFixed(2), o.i.toFixed(2), '  ', (o.t + '초').padStart(5), '  ', o.s, '   ', o.h + '%');
    if (only) return;
    // 기준: 고수는 다 깸, 평범한 봇은 초반 대부분, 뒤에서도 열에 넷은 깸, 가만히 있으면 한 스테이지도 못 깸
    const spike = out.filter(o => o.L <= 10 && o.c < .2).map(o => o.L), q = [0, 5, 10, 15, 20, 25].map(s => out.slice(s, s + 5).reduce((a, o) => a + o.c, 0) / 5), bad = out.filter(o => o.g < .8).map(o => o.L), idle = Math.max(...out.map(o => o.i));
    const ok = !bad.length && !spike.length && q[0] >= .7 && q.every(v => v >= .4) && idle === 0;
    console.log('평범한 봇 구간 승률', q.map(v => v.toFixed(2)).join(' → '), '/ 가만히 있는 봇 최고 승률', idle.toFixed(2));
    console.log(ok ? '통과' : `실패 (고수도 못 깨는 스테이지: ${bad.join(', ') || '없음'}, 1~10 중 평범한 봇이 거의 못 깨는 스테이지: ${spike.join(', ') || '없음'})`); process.exitCode = ok ? 0 : 1;
  };
  for (let i = 0; i < k; i++) { const w = new Worker(__filename, { workerData: N, argv: process.argv.slice(2) }), next = () => todo.length ? w.postMessage(todo.shift()) : w.terminate(); w.on('message', o => { out.push(o); if (out.length === total) done(); next(); }); w.on('error', e => { console.error(e); process.exitCode = 1; }); next(); }
}

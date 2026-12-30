'use strict';
// ───────── 규칙: 스테이지 구성과 진행 (화면과 무관) ─────────
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const rnd = (a, b) => a + Math.random() * (b - a);
function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const Hook = { sfx() {} };
// 큰 수는 '만', '억' 단위로: 12,345 → 1.2만
const fmt = n => { n = Math.max(0, Math.round(n)); return n < 1e4 ? n.toLocaleString('ko-KR') : n < 1e8 ? (n / 1e4).toFixed(n < 1e5 ? 1 : 0) + '만' : (n / 1e8).toFixed(n < 1e9 ? 1 : 0) + '억'; };

const LEVELS = 30;
const FW = 24;                         // 전장 반폭 (화면 끝까지)
const SEC = [2, 5.5, 9, 12.5];    // 길 구간 경계 (아래→위). 구간마다 문 한 줄. 아래는 대포가 있는 광장, 양옆은 구덩이
const Z0 = SEC[0], ZT = SEC[3];        // 길이 시작하는 곳과 끝(입구). 입구 위는 전장
const ROWS_Z = [4.95, 8.45, 11.95];    // 문 줄
const TOP = 27, BOSS_Z = 17.6;       // 전장 위 끝, 보스 자리
const CANNON_Z = .35;                  // 대포 자리. 적이 여기 닿으면 짐
const SPEED = 3.4;                     // 아군 병사가 달리는 속도 (칸/초)
const SHOT = 6;                        // 대포가 1초에 쏘는 병사 수
const STEER = 4.5;                     // 광장에서 옆으로 비켜 가는 속도
const BEAM = 1.7;                      // 불벼락 불기둥의 반폭
const CHARGE = .25;                    // 적을 쫓지 않고 곧장 보스로 달려가는 돌격대 몫 (탱크는 늘 돌격)

// 증원이 들어오는 전장의 세 변
const DOORS = { L: { name: '왼쪽', side: -1 }, R: { name: '오른쪽', side: 1 }, F: { name: '위쪽', side: 0 } };
// 길 모양: 구간(아래→위)마다 길 [아래 왼쪽, 아래 오른쪽, 위 왼쪽, 위 오른쪽]. ln(아래 가운데, 위 가운데, 아래 폭, 위 폭)
const ln = (a, b, w = 2.6, v = w) => [a - w / 2, a + w / 2, b - v / 2, b + v / 2];
const MAPS = [
  ['굽이치는 세 갈래', [[ln(-3.4, -4.8), ln(0, .9), ln(3.4, 5)], [ln(-4.8, -3.3), ln(.9, 0), ln(5, 3.4)], [ln(-3.3, -6.2), ln(0, 0), ln(3.4, 6.2)]]],
  ['두 갈래 뱀길', [[ln(-4.2, -6.4, 3.2), ln(.9, 1.6, 3.2)], [ln(-6.4, -2.4, 3.2), ln(1.6, 5.4, 3.2)], [ln(-2.4, -6, 3.2), ln(5.4, 1.8, 3.2)]]],
  ['지그재그', [[ln(-3.3, -.5), ln(0, 2.8), ln(3.3, 6.1)], [ln(-.5, -6.1), ln(2.8, -2.8), ln(6.1, .5)], [ln(-6.1, -3.8), ln(-2.8, .4), ln(.5, 4.6)]]],
  ['갈라지는 길', [[ln(-2.2, -3.6, 2.8, 3.2), ln(2.2, 3.6, 2.8, 3.2)], [ln(-3.6, -4.4, 3.2, 5.2), ln(3.6, 4.4, 3.2, 5.2)], [ln(-5.75, -8, 2.5), ln(-3.05, -2.6, 2.5), ln(3.05, 2.6, 2.5), ln(5.75, 8, 2.5)]]],
  ['모였다 흩어지는 길', [[ln(-7, -3.6, 2.5, 2.1), ln(-2.4, -1.25, 2.5, 2.1), ln(2.4, 1.25, 2.5, 2.1), ln(7, 3.6, 2.5, 2.1)], [ln(-2.43, -4.6, 4.45, 3), ln(2.43, 4.6, 4.45, 3)], [ln(-5.4, -8, 2.4), ln(0, 0, 8, 3), ln(5.4, 8, 2.4)]]],
  ['다이아몬드', [[ln(-2, -4.2, 3, 5), ln(2, 4.2, 3, 5)], [ln(-5.5, -6.8, 2.4), ln(-2.9, -2.2, 2.4), ln(2.9, 2.2, 2.4), ln(5.5, 6.8, 2.4)], [ln(-6.8, -5.4, 2.4, 2.8), ln(0, 0, 6.8, 3), ln(6.8, 5.4, 2.4, 2.8)]]],
  ['비스듬한 길', [[ln(-6.2, -3.8), ln(-2.8, -.4), ln(.6, 3)], [ln(-3.8, -1.2), ln(-.4, 2.2), ln(3, 5.6)], [ln(-1.2, -5), ln(2.2, .4), ln(5.6, 6.4)]]],
  ['부채꼴 길', [[ln(-3, -3.6), ln(0, -.4), ln(3, 3.6)], [ln(-3.6, -5.8), ln(-.4, .9), ln(3.6, 6.2)], [ln(-5.8, -8.4), ln(.9, 0), ln(6.2, 8.4)]]],
  ['네 갈래', [[ln(-4.8, -6.2), ln(-1.6, -2.1), ln(1.6, 2.1), ln(4.8, 6.2)], [ln(-6.2, -4.8), ln(-2.1, -1.6), ln(2.1, 1.6), ln(6.2, 4.8)], [ln(-4.8, -7.6), ln(-1.6, -2.5), ln(1.6, 2.5), ln(4.8, 7.6)]]],
  ['네 갈래 지그재그', [[ln(-4.8, -2.6), ln(-1.6, .6), ln(1.6, 3.8), ln(4.8, 7)], [ln(-2.6, -7), ln(.6, -3.8), ln(3.8, -.6), ln(7, 2.6)], [ln(-7, -5.4), ln(-3.8, -1.8), ln(-.6, 2), ln(2.6, 5.8)]]],
];
// 스테이지별 길 모양과 좌우 뒤집기
const SHAPE = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 2, 6, 3, 7, 8, 5, 4, 0, 1, 9, 6, 3, 7, 2, 8, 4, 5, 1, 0, 9];
const flipped = L => L > 10 && L % 2 === (L > 20 ? 1 : 0);
const mix2 = (a, b, k) => a + (b - a) * k;
const ease = t => t * t * (3 - 2 * t);
// 길 [왼쪽 끝, 오른쪽 끝] 안에서 병사의 자리(0~1) 와 그 자리의 x
const frac = ([l, r], x) => clamp((x - l - .25) / Math.max(.01, r - l - .5), 0, 1), xOf = ([l, r], f) => l + .25 + f * (r - l - .5);

// 무리를 칸으로 나눠 가까운 상대를 빨리 찾음. 한 칸 크기 c, 전장 전체를 덮음
class Grid {
  constructor(c) { this.c = c; this.w = Math.ceil((FW * 2 + 2) / c) + 2; this.h = Math.ceil((TOP - ZT + 2) / c) + 2; this.head = new Int32Array(this.w * this.h); this.next = new Int32Array(4096); }
  ix(x) { return clamp(Math.floor((x + FW + 1) / this.c) + 1, 1, this.w - 2); }
  iz(z) { return clamp(Math.floor((z - ZT + 1) / this.c) + 1, 1, this.h - 2); }
  fill(us) { if (this.next.length < us.length) this.next = new Int32Array(us.length * 2); this.us = us; this.head.fill(-1); for (let i = 0; i < us.length; i++) { const u = us[i]; if (u.z < ZT || u.in || u.w <= 0) continue; const k = this.iz(u.z) * this.w + this.ix(u.x); this.next[i] = this.head[k]; this.head[k] = i; } }
  // (x, z) 둘레 아홉 칸의 병사마다 f 를 부름. f 가 true 면 멈춤
  near(x, z, f) { const a = this.ix(x), b = this.iz(z); for (let q = b - 1; q <= b + 1; q++) for (let p = a - 1; p <= a + 1; p++) for (let i = this.head[q * this.w + p]; i >= 0; i = this.next[i]) if (f(this.us[i], i)) return; }
}

const BOSSES = [
  ['돌주먹 그룬', '#b9785a', 'club'], ['애꾸눈 바르그', '#9a8a52', 'club'], ['쇠망치 도르간', '#a8664a', 'hammer'], ['늪거인 무크', '#6f8f58', 'club'], ['성문 파괴자 크롬', '#b0603f', 'hammer', 1],
  ['모래 도끼 자하르', '#c48a4e', 'axe'], ['구리뿔 타룩', '#a65f35', 'axe'], ['붉은 갈기 우르크', '#b04a34', 'hammer'], ['황야의 쌍둥이 검', '#c79a6a', 'sword'], ['사막왕 카르둔', '#9c6a3a', 'axe', 1],
  ['서리 주먹 욜', '#8fb0c4', 'club'], ['얼음 송곳니 발디르', '#7fa3bd', 'sword'], ['눈보라 거인 호른', '#a9c2cf', 'hammer'], ['청빙 도끼 스카디', '#6f93b5', 'axe'], ['겨울 군주 프로스트', '#86a9d0', 'sword', 1],
  ['잿빛 도살자 모르그', '#7a6a6c', 'axe'], ['용암 주먹 이그니', '#b5482e', 'club'], ['흑철 기사 바로크', '#5f6270', 'sword'], ['지옥 망치 말포스', '#93392f', 'hammer'], ['마왕 아즈라크', '#6b2f55', 'axe', 1],
  // 21~30: 앞선 보스의 몸에 새 색과 기운을 입힌 독늪·심연의 보스 [이름, 피부, 무기, 왕, 바탕 몸, 색 바꾸기(색상 회전, 채도, 밝기), 기운]
  ['독늪 거인 바실', '#5f8a4a', 'club', 0, '늪거인 무크', [95, 1.2, -.04], 'mist'], ['해골 늑대 스콜', '#d8d2c0', 'club', 0, '애꾸눈 바르그', [40, .25, .18], 'mist'], ['역병 망치 고르', '#7a9a52', 'hammer', 0, '쇠망치 도르간', [85, .8, -.06], 'mist'],
  ['독사 도끼 나가', '#3f9a8a', 'axe', 0, '모래 도끼 자하르', [140, 1.1, -.04], 'mist'], ['늪의 왕 바하무르', '#4f7a3a', 'hammer', 1, '성문 파괴자 크롬', [100, 1, -.08], 'mist'],
  ['그림자 검사 녹스', '#4a3f6a', 'sword', 0, '흑철 기사 바로크', [25, 1.3, -.05], 'abyss'], ['공허 주먹 보이드', '#6a3fa0', 'club', 0, '용암 주먹 이그니', [250, 1.1, -.02], 'abyss'], ['심연 뿔 타락', '#8a2f6a', 'axe', 0, '구리뿔 타룩', [290, 1.1, -.08], 'abyss'],
  ['혼돈 망치 카오스', '#3a4a9a', 'hammer', 0, '지옥 망치 말포스', [225, 1.2, -.02], 'abyss'], ['심연의 군주 네메시스', '#2a2440', 'axe', 1, '마왕 아즈라크', [318, 1.1, -.05], 'abyss'],
].map(([name, skin, wpn, king, base, pal, fx]) => ({ name, skin, wpn, king: !!king, base, pal, fx }));

// 무기 상자에서 얻는 대포 강화
const WEAPONS = { gun: { name: '총', tip: '발사 속도 +50%' }, cannon: { name: '대포', tip: '포신이 둘' }, tank: { name: '탱크', tip: '4초마다 탱크 출격' } };
// 무기고: 양옆에서 병사를 쏘아 숫자를 채우면 앞의 무기부터 하나씩 풀림. gun 은 풀면 대포가 그 무기로 바뀜. side 0 왼쪽(포), 1 오른쪽(부대). from 스테이지부터 나옴. 같은 무기를 또 풀면 더 자주 나감
const ARMS = {
  barrel: { name: '대포 증설', side: 0, from: 1, tip: '포신이 하나 늘어남' }, horse: { name: '기마대', side: 1, from: 1, cd: 5, tip: '빠른 기병 셋이 돌격' },
  bolt: { name: '쇠뇌포', side: 0, from: 3, cd: .8, gun: 1, tip: '길 위의 적을 줄줄이 꿰뚫음' }, ram: { name: '공성추', side: 1, from: 5, cd: 8, tip: '상자를 부수고 보스를 들이받음' },
  frost: { name: '얼음포', side: 0, from: 7, cd: 1.3, gun: 1, tip: '맞은 길의 적과 보스를 얼림' }, rocket: { name: '다연장포', side: 0, from: 12, cd: 2.6, gun: 1, tip: '겨눈 쪽 전장에 로켓 다섯 발' },
  dragon: { name: '화룡', side: 1, from: 16, cd: 14, tip: '전장을 가로지르며 불을 뿜음' },
};
const LANE_W = .1;                     // 길을 건너는 적 한 명의 몫: 쏜 병사 한 명이 열을 쓰러뜨림
const PAD = 1.25, SLOT = [4.5, 6.6, 8.6, 10.4];   // 무기고 받침의 반폭, 무기가 줄 선 자리
// 스테이지별 [처음부터 가진 것, 상자에서 나오는 것]
const loadout = L => L === 1 ? [[], ['gun']] : L === 2 ? [[], ['cannon']] : L === 3 ? [[], ['tank']] : L <= 5 ? [['gun'], ['cannon']] : L <= 10 ? [['gun'], ['cannon', 'tank']] : [['gun', 'cannon'], ['tank']];
// 문: 병사 한 명이 몇 명 몫이 되는지
const OPS = { '×': (w, v) => w * v, '+': (w, v) => w + v, '−': (w, v) => w - v, '÷': (w, v) => w / v };
// 문 [좋은 문, 무난한 문, 나쁜 문, 조금 나은 문] × 단계(5스테이지마다)
const PLAN = [
  [['×2', '×2', '×3', '×3', '×4', '×5'], ['+5', '+10', '+20', '+30', '+50', '+80'], ['+1', '÷2', '÷2', '÷3', '÷3', '÷4'], ['+2', '+3', '+5', '+8', '+10', '+15']],
  [['×3', '×4', '×5', '×10', '×10', '×20'], ['+10', '+20', '+50', '+100', '+200', '+500'], ['×2', '÷2', '÷3', '÷5', '÷5', '÷10'], ['+5', '+10', '+20', '+30', '+50', '+100']],
  [['×10', '×20', '×99', '×999', '×999', '×999'], ['×3', '×5', '×10', '×20', '×50', '×99'], ['+10', '+30', '+100', '+300', '+500', '+999'], ['×2', '×2', '×3', '×5', '×5', '×10']],
];
// 스테이지별 난이도 보정 (봇 시뮬레이션으로 맞춤, 클수록 어려움)
const ADJ = [1, 1, 1, 1.3, 1.42, 1, 1, 1, 1.35, 1.42, 1.07, 1.35, 0.8, 2.04, 0.94, 0.89, 0.59, 1, 1.28, 1.35, 0.78, 0.5, 0.68, 0.5, 1.07, 0.48, 1.28, 1.78, 0.7, 1.07];

class Run {
  // cap: 화면에 실제로 그리는 병사 수 상한. 넘치면 한 명이 여러 명 몫을 맡음
  constructor(level, cap = { blue: 1300, red: 2400 }) {
    this.level = level; this.cap = cap; this.pace = 1; this.gauge = 0; this.charge = 0; this.ult = null; this.t = 0; this.x = 0; this.tx = 0; this.cd = .4; this.tcd = 2; this.kick = 0;
    this.arm = {}; this.acd = {}; this.wp = null; this.shots = []; this.shells = []; this.drg = null; this.gear = {}; this.rate = SHOT; this.blue = []; this.red = []; this.rows = []; this.fx = []; this.kills = 0; this.hurt = 0; this.over = null;
    this.near = 0; this.worst = 0;   // 가장 가까이 온 적: 0 전장, 1 대포 앞 (지금 / 이 판에서 가장 가까웠을 때)
    this.warn = []; this.burst = { w: 0, x: 0, z: 0, n: 0, t: 0 }; this.shake = 0; this.pool = 0;
    this.D = Math.sqrt(FW * 2 * (TOP - ZT) / cap.red * .92); this.hitR = Math.max(.5, this.D * .85);   // 병사 사이 간격, 싸우는 거리
    this.gp = new Grid(this.D); this.gh = new Grid(this.hitR);
    this.build(level);
  }
  build(L) {
    const r = rng(L * 7919 + 101), tier = Math.min(5, Math.floor((L - 1) / 5)), gate = s => ({ op: s[0], v: +s.slice(1) }), adj = ADJ[L - 1];
    const shuf = a => { for (let j = a.length - 1; j > 0; j--) { const k = Math.floor(r() * (j + 1)); [a[j], a[k]] = [a[k], a[j]]; } return a; };
    const [name, secs] = MAPS[SHAPE[L - 1]], fl = flipped(L); this.map = name;
    // 길마다 양쪽 벽에서 엇갈려 튀어나온 턱: 병사들이 그 사이를 구불구불 지나감
    this.lanes = secs.map((ls, s) => ls.map(([a, b, c, d]) => fl ? [-b, -a, -d, -c] : [a, b, c, d]).sort((p, q) => p[0] - q[0]).map(q => {
      const sd = r() < .5 ? -1 : 1, two = L > 2 || s === 1; return { q, ledges: [{ z: SEC[s] + .8, side: sd, len: .5 }].concat(two ? [{ z: SEC[s] + 1.75, side: -sd, len: .5 }] : []) };
    }));
    this.mouths = this.lanesAt(2, ZT); this.M = this.mouths.length; const bot = this.lanesAt(0, Z0); this.XW = Math.max(-bot[0][0], bot[bot.length - 1][1]);
    const [own, loot] = loadout(L); for (const w of own) this.equip(w);
    const full = { ...this.gear }; for (const w of loot) full[w] = 1;
    const ups = SHOT * (full.gun ? 1.5 : 1) * (full.cannon ? 2 : 1) + (full.tank ? 5 : 0), ups0 = SHOT * (this.gear.gun ? 1.5 : 1) * (this.gear.cannon ? 2 : 1);   // 1초에 나가는 병사 수 (다 갖췄을 때 / 처음)
    // 가장 좋은 길은 대포를 가운데 그대로 두면 못 가는 길. 되도록 가운데로 쏜 길의 6배, 두 번째 길의 3배 이상
    const idleKeys = [-.3, 0, .3].map(x => this.trace(0, Z0, x).join());
    let ps, keep = null, kv = 0;
    for (let tries = 0; tries < 400; tries++) {
      this.rows = ROWS_Z.map((z, s) => {
        const ls = this.lanesAt(s, z), K = ls.length, kind = K === 1 ? [r() < .5 ? 0 : 1] : K >= 4 ? shuf([0, 1, 2, 3]) : shuf([0, ...shuf([1, 2, 3]).slice(0, K - 1)]);
        return { z, lanes: ls.map(([a, b], j) => ({ c: (a + b) / 2, w: b - a, gate: gate(PLAN[s][kind[j]][tier]), kind: kind[j], crate: null, z, i: j })) };
      });
      ps = this.findPaths(); const by = [...ps].sort((a, b) => b.w - a.w), best = by[0], idle = Math.max(...ps.filter(p => idleKeys.includes(p.js.join())).map(p => p.w));
      const goods = best.js.filter((j, s) => this.rows[s].lanes[j].kind === 0).length, big = this.rows[2].lanes[best.js[2]].kind === 0 && goods >= 2;   // 맨 위 큰 곱하기 문과 좋은 문 하나 이상을 지남
      if (idle >= best.w || !big || by[by.length - 1].w <= 0 || best.x1 - best.x0 < .4) continue;
      const v = Math.min(6, best.w / idle) + Math.min(3, by[1] ? best.w / by[1].w : 3); if (v > kv) { kv = v; keep = this.rows; } if (v >= 9) break;
    }
    if (keep) { this.rows = keep; ps = this.findPaths(); }
    const by = [...ps].sort((a, b) => b.w - a.w), best = this.best = by[0], second = by.find(p => p !== best) || best; this.paths = ps;
    // 상자: 가장 좋은 길은 맨 위 문 앞이 막혀 있음(막힌 입구로는 적도 못 들어옴. 입구가 둘뿐이면 가운데 줄에 둠). 무기 상자는 두 번째 길에
    if (L >= 2 && this.M > 2) this.rows[2].lanes[best.js[2]].crate = this.crate(ups0 * this.prod(best.js, 2) * (1 + tier * .5), null);
    if (L >= 8 || (L >= 2 && this.M === 2)) this.rows[1].lanes[best.js[1]].crate = this.crate(ups0 * this.prod(best.js, 1) * .8, null);
    loot.forEach((w, i) => { const at = [i, 1 - i].map(s => this.rows[s].lanes[second.js[s]]).find(l => !l.crate); if (at) at.crate = this.crate(ups0 * this.prod(second.js, at === this.rows[0].lanes[second.js[0]] ? 0 : 1) * 1.2, w); else this.equip(w); });
    // 무기고: 길보다 바깥쪽 양옆. 이번 스테이지에서 처음 나오는 무기를 맨 앞에
    this.ups0 = ups0; this.XO = Math.max(...this.lanes.flat().flatMap(o => o.q.map(Math.abs))); this.AX = this.XO + 1.8; this.XA = Math.max(this.XW + .3, (this.XW + this.AX - PAD) / 2);
    this.depot = [0, 1].map(side => {
      const av = Object.keys(ARMS).filter(k => ARMS[k].side === side && ARMS[k].from <= L), nw = av.find(k => ARMS[k].from === L), k0 = nw ? av.indexOf(nw) : L % av.length;
      return { x: side ? this.AX : -this.AX, slide: 0, flash: 0, q: [2.5, 4, 5.5, 7].map((s, i) => { const n = Math.ceil(ups0 * s); return { k: av[(k0 + i) % av.length], n, n0: n }; }) };
    });
    // 난이도는 다 갖춰 가장 좋은 길로 쏠 때 1초에 나오는 병력(Fb)을 기준으로 잡음
    this.Fb = ups * .8 * best.w; const n0 = Math.floor(this.cap.red * .92);
    this.sea = this.Fb * (5 + L * .12) * adj; this.bw = this.sea / n0;    // 처음 전장을 메운 대군과 그 한 명의 몫
    this.sw = (.3 + L * .008) * adj;                                       // 1초에 들어오는 증원
    this.Tw = (1.6 + L * .05) * adj; this.gap = Math.max(8, 12 - L * .12); this.wt = Math.max(1.8, 2.8 - L * .03); this.next = 14; this.raid = 8; this.lastRaid = -1; this.last = '';   // 돌격 물결: 크기, 간격, 예고 시간, 첫 물결
    this.adj = Math.sqrt(adj); this.leak = (1.5 + L * .07) * this.adj; this.tok = this.mouths.map(() => 0);   // 열린 입구마다 1초에 새어 들어오는 적
    this.rv = 1 + L * .015; this.rl = 1 + L * .01;                       // 적이 전장 / 길에서 걷는 속도
    const hp = Math.round(this.Fb * (8 + L * .12 + Math.max(0, 6 - L * 2)) * Math.sqrt(adj)); this.boss = { ...BOSSES[L - 1], x: 0, z: TOP + 3, hp, hp0: hp, cd: 5, zone: null, turn: 0, flash: 0, rage: false, y: 0, rot: 0, inv: null, stun: 0, n: 0, on: false, x1: 0, z1: BOSS_Z, mv: 0 };
    // 처음엔 전장이 비어 있고, 대군이 위와 양옆에서 줄지어 행군해 들어와 앞줄부터 자리를 채움 (7초쯤)
    const z0 = ZT + 1.2, rowsN = Math.max(1, Math.round((TOP - z0) / Math.sqrt(FW * 2 * (TOP - z0) / n0))), per = Math.ceil(n0 / rowsN); this.host = [];
    for (let i = 0; i < n0; i++) { const q = Math.floor(i / per), k = (i % per + .25 + (q & 1) * .5) / per; this.host.push([-FW + k * FW * 2, z0 + (q + .5) / rowsN * (TOP - z0), .3 + (q + Math.random()) / rowsN * 5.2]); } this.host.reverse();
    this.bossAt = 10 + Math.min(4, L * .15); this.nextInv = this.bossAt + Math.max(10, 14 - L * .15); this.march = 4; this.lastM = -1; this.cols = [];
  }
  // 구간 s, 길 j 의 높이 z 에서 [왼쪽 끝, 오른쪽 끝]. bare 면 턱을 빼고
  span(s, j, z, bare) {
    const o = this.lanes[s][j], k = ease(clamp((z - SEC[s]) / (SEC[s + 1] - SEC[s]), 0, 1)), q = o.q; let l = q[0] + (q[2] - q[0]) * k, r = q[1] + (q[3] - q[1]) * k; if (bare) return [l, r];
    const w = r - l; for (const e of o.ledges) { const n = clamp(1.4 - Math.abs(z - e.z) / .6, 0, 1); if (n > 0) { if (e.side < 0) l += w * e.len * ease(n); else r -= w * e.len * ease(n); } } return [l, r];
  }
  lanesAt(s, z) { return this.lanes[s].map((_, j) => this.span(s, j, z, true)); }
  laneAt(s, z, x) { let j = 0, d = 1e9; this.lanesAt(s, z).forEach(([l, r], i) => { const e = x < l ? l - x : x > r ? x - r : 0; if (e < d) { d = e; j = i; } }); return j; }
  // 구간 s, 높이 z, 자리 x 의 병사가 앞으로 지나갈 길 번호 (구간마다)
  trace(s, z, x) { const js = []; for (; s < 3; s++) { const j = this.laneAt(s, z, x), f = frac(this.span(s, j, z, true), x); js.push(j); z = SEC[s + 1]; x = xOf(this.span(s, j, z, true), f); } return js; }
  // 대포 자리를 훑어 서로 다른 길(구간마다 지나는 길 번호)과 그 길로 가는 대포 자리 범위
  findPaths() {
    const ps = [];
    for (let x = -this.XW; x <= this.XW + 1e-9; x += .05) { const js = this.trace(0, Z0, x), k = js.join(), p = ps[ps.length - 1]; if (p && p.k === k) p.x1 = x; else ps.push({ k, js, x0: x, x1: x }); }
    for (const p of ps) { p.xm = (p.x0 + p.x1) / 2; p.w = this.prod(p.js); p.m = p.js[2]; }
    return ps;
  }
  // 길 js 의 문들을 차례로 지난 몫 (upto 줄 앞까지)
  prod(js, upto = 3) { let w = 1; for (let s = 0; s < upto; s++) { const g = this.rows[s].lanes[js[s]].gate; w = w > 0 ? Math.max(0, OPS[g.op](w, g.v)) : 0; } return w; }
  spawn(x, z, w, o) { this.red.push({ x, z, w, c: -1, s: Math.random() * 6, foe: 1, ...o }); }
  // 전장의 변 d 에서 나타날 자리
  edge(d) { const s = DOORS[d].side; return s ? [s * (FW - rnd(0, 1.2)), rnd(ZT + 1, TOP - .5)] : [rnd(-FW, FW), TOP - rnd(0, 2.5)]; }
  crate(hp, rw) { hp = Math.max(5, Math.ceil(hp / 5) * 5); return { hp, hp0: hp, rw, flash: 0 }; }
  equip(w) { this.gear[w] = 1; if (w === 'gun') this.rate = SHOT * 1.5; }
  get ramp() { return clamp(.35 + this.t / 50, .35, 1); }   // 증원과 물결은 처음 30여 초 동안 점점 커짐 (처음엔 상자도 무기도 없으니)
  get barrels() { return Math.min(5, 1 + (this.gear.cannon ? 1 : 0) + (this.arm.barrel || 0)); }
  get out() { return this.rate * this.barrels; }   // 1초에 쏘는 병사 수
  get blueN() { let s = 0; for (const u of this.blue) s += u.w; return s; }
  get redN() { let s = 0; for (const e of this.red) s += e.in ? 1 : e.w; return s; }
  get stars() { return this.worst < .7 ? 3 : this.worst < .88 ? 2 : 1; }   // 적이 마지막 구간까지 못 오면 3개, 광장 앞에서 막으면 2개
  shut(s, j) { const k = this.rows[s].lanes[j].crate; return !!(k && k.hp > 0); }
  // 구간 s 의 길 j 에서 아래로 내려갈 때 이어지는 길들
  under(s, j) { const [l, r] = this.span(s, j, SEC[s], true), o = []; this.lanesAt(s - 1, SEC[s]).forEach(([a, b], i) => { if (Math.min(r, b) - Math.max(l, a) > .3) o.push(i); }); return o; }
  // 적이 입구 m 으로 들어올 수 있나 (맨 위 상자가 막고 있으면 못 들어옴. 아래쪽 상자는 넘어감)
  open(m) { return !this.shut(2, m); }
  // 대포 x 에서 쏜 병사가 지나갈 길과 상자 (봇과 안내용)
  route(x) {
    const js = this.trace(0, Z0, x); let w = 1, hold = 0; const lanes = [];
    this.rows.forEach((row, s) => { const l = row.lanes[js[s]]; if (l.crate && l.crate.hp > 0) hold += l.crate.hp / Math.max(1e-6, w); w = w > 0 ? Math.max(0, OPS[l.gate.op](w, l.gate.v)) : 0; lanes.push(l); });
    return { c: js[2], js, w, hold, lanes };
  }
  say(x, z, s, c, size = 1) { this.fx.push({ k: 't', x, z, y: 1, s, c, size, t: 0 }); }
  puffs(x, z, c, n, s = 1) { for (let i = 0; i < n && this.fx.length < 420; i++) this.fx.push({ k: 'p', x: x + rnd(-.3, .3) * s, z: z + rnd(-.3, .3) * s, y: .3, vx: rnd(-1.5, 1.5) * s, vy: rnd(1, 3) * s, c, t: 0, r: rnd(.7, 1.4) * s }); }
  // 증원: 왼쪽, 오른쪽, 위쪽에서 쉴 새 없이. 돌격 물결: 한 변에서 예고 뒤 빠르게 한 입구로
  waves(dt) {
    const L2 = this.level;
    for (const w of this.warn) if ((w.t -= dt) <= 0 && !w.done) {
      w.done = true; this.tok[w.m] += (18 + L2) * this.adj * this.ramp; const W = this.Fb * this.Tw * this.ramp, n = Math.max(6, Math.min(Math.floor(this.cap.red * .14), this.cap.red * 1.15 - this.red.length)); for (let i = 0; i < n; i++) this.spawn(...this.edge(w.door), W / n, { c: w.m, run: 1 }); Hook.sfx('horn');
    }
    this.warn = this.warn.filter(w => !w.done || w.t > -1.5);
    while (this.host.length && this.host[this.host.length - 1][2] <= this.t) { const [x, z] = this.host.pop(), a = Math.abs(x) > FW * .62, s = Math.sign(x); this.spawn(a ? s * FW : clamp(x + rnd(-1, 1), -FW, FW), a ? clamp(z + rnd(1, 5), ZT + 2, TOP) : TOP - rnd(0, .4), this.bw, { mx: x, mz: z }); }
    // 부대가 한 길씩, 주로 대포가 보고 있지 않은 길로 성벽을 넘어 줄지어 다리를 건너옴. 침공 중에는 보스에게 맡김
    if ((this.march -= dt) <= 0 && !this.boss.inv && this.ways.length) { this.march = Math.max(3.2, 5 - L2 * .05) * rnd(.85, 1.15); const cur = this.trace(0, Z0, this.x)[2], c0 = this.ways.filter(m => m !== cur && Math.random() < (m === this.lastM ? .4 : 1)), c = c0.length ? c0 : this.ways, m = this.lastM = c[Math.floor(Math.random() * c.length)]; this.cols.push({ m, n: Math.round((32 + L2 * 1.4) * this.adj), t: 0 }); }
    for (const q of this.cols) if ((q.t -= dt) <= 0) { q.t = .26; for (let i = 0; i < 4 && q.n > 0; i++, q.n--) { const f = clamp(.12 + i * .25 + rnd(-.08, .08), 0, 1); this.spawn(xOf(this.span(2, q.m, ZT - .1), f), ZT - .1, LANE_W, { in: 1, sec: 2, j: q.m, f, ox: 0, c: q.m, v: rnd(.97, 1.05) }); } } this.cols = this.cols.filter(q => q.n > 0);
    if (this.host.length) return;
    this.pool += this.Fb * this.sw * this.ramp * dt; const room = this.cap.red - this.red.length;
    this.fill = Math.min(20, (this.fill || 0) + this.cap.red * .14 * dt); const n = Math.min(room, Math.floor(this.fill)); if (n > 0) { this.fill -= n; const w = this.pool / n; for (let i = 0; i < n; i++) this.spawn(...this.edge('LRFFFFFF'[Math.floor(Math.random() * 8)]), w); this.pool = 0; }   // 자리가 비는 만큼 촘촘히 채워 전장이 늘 꽉 차 보이게
    // 기습: 대포가 보고 있지 않은 길로 몇 명이 성벽을 넘어 바로 뛰어듦. 한 길에 붙박여 있지 못하게 함
    if (L2 >= 2 && this.t >= this.raid && !this.boss.inv) {
      const cur = this.trace(0, Z0, this.x)[2], c = this.ways.filter(m => m !== cur && m !== this.lastRaid), m = (c.length ? c : this.ways.filter(m => m !== cur))[0 | Math.random() * Math.max(1, c.length)]; this.raid = this.t + Math.max(6.5, 9.5 - L2 * .1) * rnd(.85, 1.15) * (this.boss.rage ? .85 : 1);
      if (m !== undefined) { this.lastRaid = m; const n = Math.round(2 + L2 * .14); for (let i = 0; i < n; i++) { const z = ZT - .1 - (i >> 1) * .4, f = clamp(.5 + (i & 1 ? .22 : -.22) + rnd(-.1, .1), 0, 1); this.spawn(xOf(this.span(2, m, z), f), z, .7, { in: 1, sec: 2, j: m, f, ox: 0, c: m, raid: 1 }); } const [a, b] = this.mouths[m]; this.puffs((a + b) / 2, ZT, '#ffd23c', 12, 1.4); this.say((a + b) / 2, ZT - 1.2, '기습!', '#ffd23c', 1.9); Hook.sfx('horn'); }
    }
    if (this.t < this.next) return; this.next = this.t + this.gap * (this.boss.rage ? .8 : 1) * rnd(.85, 1.15);
    const ms = this.ways.length ? this.ways : [...this.mouths.keys()], ds = Object.keys(DOORS).filter(d => d !== this.last), door = this.last = ds[Math.floor(Math.random() * ds.length)], m = ms[Math.floor(Math.random() * ms.length)];
    this.warn.push({ m, door, t: this.wt, t0: this.wt }); const s = DOORS[door].side; this.say(s * (FW - 5), s ? ZT + 6 : TOP - 3, DOORS[door].name + '에서 돌격!', '#ffd23c', 1.4);
  }
  // 한꺼번에 쓰러뜨린 수를 싸움터 위에 띄움
  pop(dt) {
    const b = this.burst; if ((b.t -= dt) > 0 || !b.n) return; b.t = .35;
    if (b.w >= 1) { this.say(b.x / b.n, b.z / b.n, '+' + fmt(b.w), '#ffe27a', clamp(.7 + Math.log10(b.w) * .1, .7, 1.4)); if (b.w > this.Fb * .8) this.shake = Math.max(this.shake, .2); }
    b.w = b.x = b.z = b.n = 0;
  }
  step(dt) {
    if (this.over) return; this.t += dt; if (!this.boss.rage) this.boss.hp = Math.max(this.boss.hp, this.boss.hp0 * .4); this.kick = Math.max(0, this.kick - dt * 5); this.hurt = Math.max(0, this.hurt - dt);
    this.x += clamp((clamp(this.tx, -this.AX, this.AX) - this.x) * 8, -14, 14) * dt / this.pace;   // 게임을 느리게 해도 대포는 손을 바로 따라감
    if ((this.cd -= dt) <= 0) {
      this.cd += 1 / this.rate; this.kick = 1; Hook.sfx('shot');
      const n = this.barrels, arm = this.armAt(this.x); for (let i = 0; i < n; i++) this.blue.push({ x: this.x + (i - (n - 1) / 2) * (n > 2 ? .42 : .6), z: .9, w: 1, q: 1, r: 0, s: Math.random() * 6, arm });
    }
    if (this.gear.tank && (this.tcd -= dt) <= 0) { this.tcd = 4; this.blue.push({ x: this.x, z: 1.2, w: 20, q: 8, r: 0, big: 1, s: 0 }); Hook.sfx('cannon'); }
    this.arms(dt);
    this.ways = [...this.mouths.keys()].filter(m => this.open(m));   // 적이 내려올 수 있는 입구
    this.gauge = Math.min(1, this.gauge + Math.min(this.charge, dt / 9)); this.charge = 0;   // 아무리 많이 잡아도 다 차는 데 9초는 걸림
    this.scout(dt);
    for (let i = 0; i < this.blue.length; i++) this.moveBlue(this.blue[i], dt);
    for (let m = 0; m < this.M; m++) if (this.tok[m] < 4) this.tok[m] += this.leak * clamp((this.t - 4) / 30, 0, 1) / this.ways.length * dt;
    this.near = 0; for (const e of this.red) this.moveRed(e, dt); this.worst = Math.max(this.worst, this.near);
    this.crowd(this.red); this.crowd(this.blue);
    if (this.ult) this.blaze(dt); this.waves(dt); this.fight(); this.bossAct(dt); this.tick(dt); this.pop(dt);
    this.blue = this.blue.filter(u => u.w > 1e-9); this.red = this.red.filter(e => e.w > 1e-9);
    const B = this.boss; if (B.hp <= 0) {   // 보스가 쓰러지면 남은 적도 무너짐
      B.hp = 0; B.inv = null; this.over = 'win'; this.shake = 1; this.puffs(B.x, B.z - 1, '#ffcf5a', 40, 2); this.say(B.x, B.z - 2, '격파!', '#ffe27a', 2.4); Hook.sfx('boom');
      for (let i = 0; i < 160 && this.red.length; i++) { const e = this.red[Math.floor(Math.random() * this.red.length)]; this.puffs(e.x, e.z, '#e0683c', 1); } this.kills += this.redN; this.red = [];
    } else if (this.near >= 1) { this.over = 'lose'; this.hurt = 1; this.shake = 1; this.puffs(this.x, CANNON_Z, '#ff5a3c', 24, 1.6); this.say(this.x, 1.4, '뚫렸다!', '#ff6a50', 2); }
  }
  // 필살기 불벼락: 처치 게이지가 차면 사용. 쏜 순간의 대포 앞으로 폭 BEAM*2 의 불기둥이 광장에서 전장 끝까지 1.2초 동안 뻗음. 그 줄에 있는 적만 태우고, 보스는 줄에 걸렸을 때만 체력의 5%
  fire() { if (this.gauge < 1 || this.ult || this.over) return false; this.gauge = 0; this.ult = { t: 0, x: this.x, z: -2, n: 0, k: 0, booms: [] }; this.shake = .8; this.say(this.x, 2.5, '불벼락!', '#ffe27a', 2.2); Hook.sfx('ult'); return true; }
  blaze(dt) {
    const q = this.ult, z0 = q.z, B = this.boss; q.t += dt; q.z = -2 + (TOP + 3) * Math.min(1, q.t / 1.2); this.shake = Math.max(this.shake, q.t < 1.2 ? .35 : 0);
    if (q.t < 1.6) for (const e of this.red) if (e.w > 0 && e.z < q.z && Math.abs(e.x - q.x) < BEAM) { q.k += e.w; this.kills += e.w; e.w = 0; if (Math.random() < .25) this.puffs(e.x, e.z, '#ffb13c', 1, 1.4); }
    if (B.on && z0 < B.z && q.z >= B.z && Math.abs(B.x - q.x) < BEAM + 1) { B.hp -= B.hp0 * .05; B.flash = .2; this.say(B.x, B.z - 1, '−5%', '#ffe27a', 1.6); if (B.inv && B.inv.ph === 'march') this.push(B.inv.need0 * .35); }
    while (q.n < 14 && q.t > q.n * .085) { q.n++; q.booms.push({ x: q.x + rnd(-BEAM, BEAM) * .7, z: Math.min(TOP, q.z + rnd(-1, 1)), t: 0, r: rnd(.9, 1.4) }); if (q.n % 4 === 0) Hook.sfx('boom'); }
    for (const b of q.booms) b.t += dt; if (q.t > 1.9) { if (q.k >= 1) this.say(clamp(q.x, -8, 8), ZT + 4, fmt(q.k) + '명 처치!', '#ffe27a', 1.7); this.ult = null; }
  }
  tick(dt) { this.shake = Math.max(0, this.shake - dt * 2.5); for (const row of this.rows) for (const l of row.lanes) if (l.crate && l.crate.flash > 0) l.crate.flash -= dt; for (const f of this.fx) { f.t += dt; if (f.k === 'p') { f.x += f.vx * dt; f.y = Math.max(0, f.y + f.vy * dt); f.vy -= 9 * dt; } else if (f.k === 't') f.y += .8 * dt; } this.fx = this.fx.filter(f => f.t < (f.k === 't' ? 1.2 : .6)); }
  // 전장을 한 칸씩 나눠, 칸마다 가장 가까운 적이 있는 칸을 구함 (아군이 달려갈 곳). 1초에 여덟 번
  scout(dt) {
    if ((this.sc = (this.sc || 0) - dt) > 0) return; this.sc = .125; const W = FW * 2, H = Math.ceil(TOP - ZT), src = this.src || (this.src = new Int16Array(W * H)), q = []; src.fill(-1);
    for (const e of this.red) { if (e.in) continue; const k = clamp(Math.floor(e.z - ZT), 0, H - 1) * W + clamp(Math.floor(e.x + FW), 0, W - 1); if (src[k] < 0) { src[k] = k; q.push(k); } }
    for (let i = 0; i < q.length; i++) { const k = q[i], x = k % W; for (const [ok, n] of [[x > 0, k - 1], [x < W - 1, k + 1], [k >= W, k - W], [k < W * (H - 1), k + W]]) if (ok && src[n] < 0) { src[n] = src[k]; q.push(n); } }
  }
  // 같은 편끼리 너무 붙으면 서로 밀어냄: 적은 바다처럼 고르게 깔리고, 아군은 입구에서 반원으로 부풀어 오름
  crowd(us) {
    const g = this.gp, D = this.D, D2 = D * D, n = us.length; g.fill(us); if (!this.cx || this.cx.length < n) { this.cx = new Float64Array(n * 2); this.cz = new Float64Array(n * 2); }
    const X = this.cx, Z = this.cz, H = g.head, N = g.next, w = g.w; for (let i = 0; i < n; i++) { X[i] = us[i].x; Z[i] = us[i].z; }
    for (let i = 0; i < n; i++) {
      const u = us[i]; if (u.z < ZT || u.in) continue; let px = 0, pz = 0; const x = X[i], z = Z[i], a = g.ix(x), b = g.iz(z);
      for (let q = b - 1; q <= b + 1; q++) for (let p = a - 1; p <= a + 1; p++) for (let k = H[q * w + p]; k >= 0; k = N[k]) {
        if (k === i) continue; let dx = x - X[k], dz = z - Z[k], d = dx * dx + dz * dz; if (d >= D2) continue; d = Math.sqrt(d);
        if (d < .01) { dx = u.s - 3; dz = us[k].s - 3; d = Math.sqrt(dx * dx + dz * dz) + .01; px += dx / d * D * .3; pz += dz / d * D * .3; } else { const m = (D - d) / d * .3; px += dx * m; pz += dz * m; }
      }
      const l = Math.sqrt(px * px + pz * pz), k = l > .14 ? .14 / l : 1; u.x = clamp(x + px * k, -FW, FW); u.z = clamp(z + pz * k, ZT + .02, TOP);
    }
  }
  // 아군: 대포 앞 길로 들어가 턱 사이를 지나 문을 지남. 길 안에서는 폭 안의 자리(f)를 지키므로, 길이 갈라지면 서 있던 쪽 길로 감
  moveBlue(u, dt) {
    const B = this.boss, I = B.inv, v = SPEED * dt * (u.v || (u.big ? .75 : 1)); let nz = u.z + v;
    if (u.z < ZT) {
      if (u.arm !== undefined) { const gx = this.depot[u.arm].x + (u.s - 3) * .3; u.x += clamp(gx - u.x, -STEER * dt, STEER * dt); u.z = nz; if (nz >= SLOT[0] - .7) { this.stock(u.arm, u.q); u.w = 0; } return; }
      // 길을 내려오는 보스와 맞부딪힘. 쏜 병사 수만큼 밀어냄
      if (I && I.ph === 'march' && u.z > B.z - 1 && u.z < B.z + .4 && (u.sec === undefined ? I.sec < 0 && Math.abs(u.x - B.x) < 1.4 : u.sec === I.sec && u.j === I.js[I.sec])) { this.push(u.q * (u.k === 'ram' ? 2 : 1)); this.puffs(u.x, u.z, '#ffe0a0', 1); u.w = 0; return; }
      if (u.sec === undefined) {
        if (u.j === undefined) u.j = this.laneAt(0, Z0, u.x);
        const lane = this.span(0, u.j, Z0, true), g = clamp(u.x, lane[0] + .25, lane[1] - .25); u.x += clamp(g - u.x, -STEER * dt, STEER * dt);
        if (Math.abs(u.x - g) > .05) nz = Math.min(nz, Z0 - .1); else if (nz >= Z0) { u.sec = 0; u.f = frac(lane, u.x); u.ox = 0; }
      } else {
        if (u.sec < 2 && nz >= SEC[u.sec + 1]) { const s = u.sec + 1; u.j = this.laneAt(s, SEC[s], u.x); this.shift(u, s, SEC[s]); }
        const row = this.rows[u.r];
        if (row && u.r === u.sec) {
          const l = row.lanes[u.j];
          if (l.crate && l.crate.hp > 0 && nz >= row.z - .7) {
            nz = row.z - .7; const c = l.crate, pw = u.k === 'ram' ? 4 : 1, d = Math.min(u.w * pw, c.hp); c.hp -= d; u.q *= 1 - d / pw / u.w; u.w -= d / pw; c.flash = .06; Hook.sfx('hit');
            if (c.hp <= 0) this.smash(l, row);
          } else if (nz >= row.z) { this.pass(u, l, row); u.r++; }
        }
        if (u.w > 0) { u.ox -= clamp(u.ox, -2 * dt, 2 * dt); u.x = xOf(this.span(u.sec, u.j, Math.min(nz, ZT)), u.f) + u.ox; }
      }
      u.z = nz; return;
    }
    // 전장: 가까운 적에게 달려듦. 돌격대와 탱크, 둘레에 적이 없는 병사는 보스로
    let tx = I || !B.on ? 0 : B.x, tz = I || !B.on ? BOSS_Z : B.z; if (!u.big && u.s >= 6 * CHARGE) { const W = FW * 2, k = clamp(Math.floor(u.z - ZT), 0, Math.ceil(TOP - ZT) - 1) * W + clamp(Math.floor(u.x + FW), 0, W - 1), q = this.src[k]; if (q >= 0) { const x = q % W - FW + .5, z = Math.floor(q / W) + ZT + .5; if (q === k) { tx = u.x + Math.cos(u.s) * 2; tz = u.z + Math.sin(u.s) + .6; } else if (Math.abs(x - u.x) + Math.abs(z - u.z) < 9) { tx = x + (u.s - 3) * .25; tz = z; } } }
    const dx = tx - u.x, dz = tz - u.z, d = Math.sqrt(dx * dx + dz * dz) || 1, m = Math.min(v, d) / d; u.x = clamp(u.x + dx * m, -FW, FW); u.z = Math.max(ZT + .02, u.z + dz * m);
    if (!I && B.on && Math.hypot((B.x - u.x) * .8, B.z - u.z) < 1.5) { B.hp -= u.w * (B.stun > 0 ? 2 : 1); B.flash = .06; u.w = 0; Hook.sfx('hit'); }
  }
  // 새 구간의 길 j 로 옮겨 탐. 자리가 튀지 않게 어긋난 만큼(ox)은 천천히 없앰
  shift(u, s, z) { const sp = this.span(s, u.j, z, true); u.sec = s; u.f = frac(sp, u.x); u.ox = u.x - xOf(sp, u.f); }
  // 문을 지나면 몫이 바뀌고, 늘어난 만큼 병사가 갈라져 나옴
  pass(u, l, row) {
    const nw = OPS[l.gate.op](u.w, l.gate.v); if (nw <= 1e-6) { u.w = 0; return; }
    Hook.sfx(nw >= u.w ? 'plus' : 'bad'); if (u.big) { u.w = nw; return; }
    const k = clamp(Math.round(nw / u.w), 1, Math.max(1, Math.min(24, this.cap.blue - this.blue.length + 1))); u.w = nw / k; u.q /= k;
    for (let i = 1; i < k; i++) this.blue.push({ x: u.x, z: row.z + rnd(0, .7), w: u.w, q: u.q, r: u.r + 1, sec: u.sec, j: u.j, f: clamp(u.f + rnd(-.3, .3), 0, 1), ox: 0, s: Math.random() * 6 });
  }
  // 적: 전장을 메우고 밀려 내려와 열린 입구로 새어 들어옴 → 길을 따라 광장으로 → 대포에 닿으면 짐
  moveRed(e, dt) {
    if (e.w <= 0) return;
    if (e.in) {
      const v = this.rl * (e.run ? 1.25 : 1) * (e.ice > 0 ? .25 : 1) * (e.v || 1) * dt; if (e.ice > 0) e.ice -= dt;
      if (e.sec < 0) { const dx = this.x - e.x, dz = CANNON_Z - e.z, d = Math.sqrt(dx * dx + dz * dz) || 1; e.x += dx / d * Math.min(v, d); e.z += dz / d * Math.min(v, d); this.near = Math.max(this.near, d < .75 ? 1 : .9 + .1 * clamp(1 - d / 8, 0, .99)); return; }
      let nz = e.z - v; 
      if (nz < SEC[e.sec]) {
        if (e.sec === 0) { e.sec = -1; e.z = nz; return; }
        const s = e.sec - 1, o = this.under(e.sec, e.j);
        const ls = this.lanesAt(s, SEC[e.sec]), off = j => Math.max(ls[j][0] - e.x, e.x - ls[j][1], 0); e.j = o.sort((a, b) => off(a) - off(b))[0]; this.shift(e, s, SEC[s + 1]);
      }
      e.ox -= clamp(e.ox, -1.5 * dt, 1.5 * dt); e.z = nz; e.x = xOf(this.span(e.sec, e.j, nz), e.f) + e.ox; this.near = Math.max(this.near, .9 * (1 - (nz - Z0) / (ZT - Z0))); return;
    }
    if (e.mz !== undefined) { const dx = e.mx - e.x, dz = e.mz - e.z, d = Math.hypot(dx, dz), v = 3.6 * dt; if (d <= v + .1) e.mz = undefined; else { e.x += dx / d * v; e.z += dz / d * v; } return; }   // 행군 중
    if (e.c < 0 || !this.ways.includes(e.c)) { let b = -1, bd = 1e9; for (const m of this.ways) { const d = Math.abs((this.mouths[m][0] + this.mouths[m][1]) / 2 - e.x + (e.s - 3) * 1.2); if (d < bd) { bd = d; b = m; } } e.c = b; }
    const v = this.rv * (e.run ? 2.6 : 1) * (e.run ? 1 : clamp(1.15 - (e.z - ZT) / 15, .3, 1)) * dt, dz = e.z - ZT;   // 뒤쪽일수록 천천히 밀고 와 전장이 비지 않음
    if (e.c < 0) { e.z = Math.max(ZT + .3, e.z - v); return; }
    const [ml, mr] = this.mouths[e.c], c = (ml + mr) / 2, dx = c - e.x, far = Math.abs(dx) > (mr - ml) / 2 - .2;
    if (dz > 1.2) { const k = e.run ? 1 : .3, d = Math.hypot(dx * k, dz) || 1; e.x += dx * k / d * v; e.z -= dz / d * v; }
    else if (far) { e.x += Math.sign(dx) * v; e.z = Math.max(ZT + .1, e.z - v * .3); }
    else { e.z = Math.max(ZT + .05, e.z - v); if (e.z < ZT + .25 && this.tok[e.c] >= 1) { this.tok[e.c]--; e.in = 1; e.sec = 2; e.j = e.c; e.w = LANE_W; e.v = rnd(.92, 1.12); e.f = frac(this.mouths[e.c], e.x); e.ox = 0; e.z = ZT - .01; } }
  }
  // 아군과 적은 맞닿으면 서로의 몫만큼 쓰러짐
  fight() {
    const IN = new Map(), g = this.gh, R2 = this.hitR * this.hitR; g.fill(this.red); for (const e of this.red) if (e.in && e.w > 0) { const k = e.sec * 10 + e.j * (e.sec >= 0); let a = IN.get(k); if (!a) IN.set(k, a = []); a.push(e); }
    // 길과 광장에서는 '쏜 병사 한 명 = 적 한 명' (q: 쏜 병사 몇 명 몫인지), 전장에서는 불어난 수끼리
    const hit = (u, e) => { const m = Math.min(e.in ? u.q : u.w, e.w); if (e.in) { u.w *= 1 - m / u.q; u.q -= m; if (u.q < 1e-6) u.w = 0; } else { u.q *= 1 - m / u.w; u.w -= m; } e.w -= m; if (e.w < 1e-6) e.w = 0; if (u.w < 1e-9) u.w = 0; this.kills += e.in ? (e.w ? 0 : 1) : m; this.charge += e.in ? m * .035 : m / (this.Fb * 3); if (!e.in) { const q = this.burst; q.w += m; q.x += e.x; q.z += e.z; q.n++; } if (!e.w && Math.random() < .5) this.puffs(e.x, e.z, Math.random() < .6 ? '#f4ece4' : '#ffb08a', 2); Hook.sfx('hit'); };
    for (const u of this.blue) {
      if (u.w <= 0) continue;
      if (u.z < ZT) { const yard = u.sec === undefined, list = IN.get(yard ? -10 : u.sec * 10 + u.j); if (list) for (const e of list) if (e.w > 0 && Math.abs(e.z - u.z) < .55 && (!yard || Math.abs(e.x - u.x) < .6)) { hit(u, e); if (!u.w) break; } continue; }
      g.near(u.x, u.z, e => { if (e.w <= 0) return false; const dx = e.x - u.x, dz = e.z - u.z; if (dx * dx + dz * dz > R2) return false; hit(u, e); return !u.w; });
    }
  }
  // ── 무기고 ──
  armAt(x) { const s = x > 0 ? 1 : 0; return Math.abs(x) > this.XA && this.depot[s].q.length ? s : undefined; }
  smash(l, row) { const c = l.crate; c.hp = 0; this.puffs(l.c, row.z - .7, '#c98a4e', 14); if (c.rw) { this.equip(c.rw); this.say(l.c, row.z, WEAPONS[c.rw].name + ' 획득!', '#ffe27a', 1.5); Hook.sfx('jack'); } else this.say(l.c, row.z, '길이 열렸다!', '#ffe27a', 1.3); }
  stock(s, n) {
    const d = this.depot[s], a = d.q[0]; if (!a) return; a.n -= n; d.flash = .08; Hook.sfx('hit'); if (a.n > 1e-6) return;
    d.q.shift(); d.slide = 1; const lv = this.arm[a.k] = (this.arm[a.k] || 0) + 1; this.acd[a.k] = Math.min(this.acd[a.k] || 9, .8); this.shake = Math.max(this.shake, .5);
    this.puffs(d.x, SLOT[0], '#ffe27a', 26, 1.8); this.puffs(d.x, SLOT[0], '#7ad0ff', 14, 1.4); this.fx.push({ k: 'w', x: d.x, z: SLOT[0], y: 0, w: a.k, t: 0 }); this.say(clamp(d.x, -7.5, 7.5), SLOT[0] + 1.6, ARMS[a.k].name + (lv > 1 && a.k !== 'barrel' ? ' 강화!' : ' 해금!'), '#ffe27a', 2); Hook.sfx('jack'); if (ARMS[a.k].gun) this.use(a.k);
  }
  // 손에 든 무기 바꾸기. null 은 처음 대포
  use(k) { if (k && !this.arm[k]) return false; if (this.wp !== k) { this.wp = k; if (k) this.acd[k] = Math.min(this.acd[k] || 0, .3); this.fx.push({ k: 'r', x: this.x, z: CANNON_Z, r: 2.2, t: 0 }); this.puffs(this.x, CANNON_Z, '#ffe27a', 12, 1.2); } return true; }
  get guns() { return [null, ...Object.keys(ARMS).filter(k => ARMS[k].gun && this.arm[k])]; }
  ready(k, dt) { const lv = this.arm[k]; if (!lv) return false; if ((this.acd[k] = (this.acd[k] || 0) - dt) > 0) return false; this.acd[k] = ARMS[k].cd * Math.pow(.72, lv - 1); return true; }
  arms(dt) {
    const U = this.ups0, B = this.boss, I = B.inv, unit = o => this.blue.push({ x: this.x, z: 1.2, r: 0, big: 1, s: 0, ...o });
    for (const d of this.depot) { d.slide = Math.max(0, d.slide - dt * 3); d.flash = Math.max(0, d.flash - dt); }
    // 부대는 대포가 길을 보고 있을 때 출격
    if (this.armAt(this.x) === undefined) {
      if (this.ready('horse', dt)) { for (const i of [-1, 0, 1]) unit({ k: 'horse', x: this.x + i * .55, z: 1.2 - Math.abs(i) * .5, w: U * .45, q: U * .25, v: 1.5, s: i + 1 }); Hook.sfx('horn'); }
      if (this.ready('ram', dt)) { unit({ k: 'ram', w: U * 4, q: U * 1.2, v: .8 }); Hook.sfx('cannon'); }
    }
    // 손에 든 무기: 병사와 함께, 대포가 보는 길로 나감
    const w = this.wp; if (w && this.armAt(this.x) === undefined && this.ready(w, dt)) {
      const js = this.trace(0, Z0, this.x);
      if (w === 'rocket') { const [l, q] = this.mouths[js[2]], m = (l + q) / 2; for (let i = 0; i < 5; i++) this.shells.push({ x0: this.x, x: clamp(m + rnd(-4.5, 4.5), -FW, FW), z: ZT + rnd(1.5, 10), t: -i * .09 }); Hook.sfx('cannon'); }
      else { const n = Math.min(3, this.barrels); for (let i = 0; i < n; i++) this.shots.push({ k: w, x: this.x, x0: this.x, z: .9, js, f: n > 1 ? .22 + i / (n - 1) * .56 : .5 }); Hook.sfx(w === 'bolt' ? 'cannon' : 'plus'); }
    }
    for (const q of this.shots) this.flyShot(q, dt); this.shots = this.shots.filter(q => !q.done);
    for (const q of this.shells) if ((q.t += dt) >= .9 && !q.done) { q.done = true; this.burn(e => Math.hypot(e.x - q.x, e.z - q.z) < 1.8); this.fx.push({ k: 'x', x: q.x, z: q.z, r: 1.8, t: 0 }); this.shake = Math.max(this.shake, .3); Hook.sfx('boom'); }
    this.shells = this.shells.filter(q => !q.done);
    if (this.ready('dragon', dt)) { this.drg = { t: 0, x: -FW, z: ZT + rnd(4, 8), n: 0 }; Hook.sfx('roar'); }
    if (this.drg) { const d = this.drg; d.t += dt; d.x = -FW + d.t / 3 * FW * 2; this.burn(e => Math.abs(e.x - d.x - .5) < 1.4 && Math.abs(e.z - d.z) < 1.5); if (d.t > d.n * .12) { d.n++; this.fx.push({ k: 'x', x: d.x, z: d.z + rnd(-.8, .8), r: 1.3, t: 0 }); } if (d.t > 3) this.drg = null; }
  }
  // 길을 따라 날아가는 쇠뇌 화살과 얼음 덩이. 쇠뇌는 꿰뚫고, 얼음은 길의 적을 얼리다가 전장에서 터짐
  flyShot(q, dt) {
    const z0 = q.z, B = this.boss, I = B.inv, ice = q.k === 'frost', U = this.ups0; q.z += (ice ? 12 : 19) * dt; const s = q.z < Z0 ? -1 : q.z < SEC[1] ? 0 : q.z < SEC[2] ? 1 : 2;
    if (q.z < Z0) q.x = mix2(q.x0, xOf(this.span(0, q.js[0], Z0, true), q.f), clamp((q.z - .9) / (Z0 - .9), 0, 1)); else if (q.z < ZT) q.x = xOf(this.span(s, q.js[s], q.z, true), q.f);
    if (q.z < ZT) {
      for (const e of this.red) if (e.in && e.w > 0 && e.z > z0 - .5 && e.z < q.z + .3 && (e.sec < 0 ? Math.abs(e.x - q.x) < 1.1 : e.sec === Math.max(0, s) && e.j === q.js[e.sec])) { if (ice) { if (!(e.ice > 0)) this.puffs(e.x, e.z, '#d8f4ff', 1); e.ice = 4; } else if (Math.abs(e.x - q.x) < .75) { e.w = 0; this.kills++; this.charge += .004; this.puffs(e.x, e.z, '#ffb08a', 2); } }
      if (I && I.ph === 'march' && !q.hit && q.z > B.z - .8 && z0 < B.z + .5 && (I.sec < 0 ? Math.abs(B.x - q.x) < 1.8 : I.sec === Math.max(0, s) && I.js[I.sec] === q.js[I.sec])) { q.hit = 1; if (ice) B.ice = 2.5; this.push(U * (ice ? .12 : .3)); this.puffs(B.x, B.z, ice ? '#bfeaff' : '#ffe0a0', 10, 1.4); if (!ice) q.done = 1; }
      if (s >= 0) { const row = this.rows[s], l = row.lanes[q.js[s]]; if (l.crate && l.crate.hp > 0 && q.z > row.z - .7) { l.crate.hp -= U * (ice ? .3 : .7); l.crate.flash = .08; q.done = 1; this.puffs(q.x, row.z - .7, '#c98a4e', 5); if (l.crate.hp <= 0) this.smash(l, row); } }
    } else if (ice) { q.done = 1; this.burn(e => Math.hypot(e.x - q.x, e.z - q.z - 1) < 1.9); this.fx.push({ k: 'i', x: q.x, z: q.z + 1, r: 1.9, t: 0 }); }
    else { this.burn(e => Math.abs(e.x - q.x) < .55 && e.z > z0 - .3 && e.z < q.z + .3); if (B.on && !I && Math.abs(B.x - q.x) < 1.4 && q.z > B.z) { B.hp -= this.Fb * .04; B.flash = .06; q.done = 1; } if (q.z > ZT + 8) q.done = 1; }
  }
  // 전장의 적 가운데 f 에 걸리는 적을 태움
  burn(f) { for (const e of this.red) if (!e.in && e.w > 0 && f(e)) { const q = this.burst; q.w += e.w; q.x += e.x; q.z += e.z; q.n++; this.kills += e.w; this.charge += e.w / (this.Fb * 5); e.w = 0; if (Math.random() < .3) this.puffs(e.x, e.z, '#ffb13c', 1, 1.3); } }

  // ── 보스 침공: 예고 → 뛰어올라 성문에 착지 → 길을 따라 대포로 행군. 충분히 쏘면 전장으로 날아가 쓰러짐 ──
  invade(dt) {
    const B = this.boss, L = this.level;
    // 등장: 대군이 자리 잡은 뒤 위쪽에서 성큼성큼 걸어 들어옴
    if (!B.on) { if (this.t < this.bossAt) return true; B.on = true; B.come = 0; Hook.sfx('roar'); this.shake = .6; }
    if (B.come !== undefined) { B.come += dt; this.stride(dt, 0, BOSS_Z, 3.6); if (B.z > BOSS_Z + .05) return true; B.come = undefined; this.shake = 1; this.puffs(B.x, B.z, '#e6d7b0', 40, 2.4); this.fx.push({ k: 'r', x: B.x, z: B.z, r: 6, t: 0 }); Hook.sfx('boom'); return true; }
    if (B.stun > 0) { B.stun -= dt; B.rot = Math.sin(this.t * 5) * .06 + (B.stun > .4 ? 1 : B.stun / .4) * .35; if (B.stun <= 0) B.rot = 0; return true; }
    let I = B.inv;
    if (!I) {
      if (this.t < this.nextInv || B.zone) return false;
      const clean = this.paths.filter(p => p.js.every((j, s) => !this.shut(s, j))), pool = clean.length ? clean : this.paths, cur = this.trace(0, Z0, this.x).join(), other = pool.filter(p => p.k !== cur), ps = other.length ? other : pool, p = ps[Math.floor(Math.random() * ps.length)];
      const need = (this.ups0 + this.out) / 2 * (2.4 + L * .045) * (1 + B.n * .12); B.n++; I = B.inv = { ph: 'warn', t: 0, js: p.js, xm: p.xm, sec: 2, x0: B.x, z0: B.z, need, need0: need, step: 0 }; this.shake = .5; Hook.sfx('roar'); return true;
    }
    B.rot = 0; I.t += dt; const [ml, mr] = this.mouths[I.js[2]], mx = (ml + mr) / 2;
    if (I.ph === 'warn') { B.y = Math.abs(Math.sin(I.t * 9)) * .35; if (I.t > 1.6) { I.ph = 'leap'; I.t = 0; } }
    else if (I.ph === 'leap') {
      const k = Math.min(1, I.t / .8); B.x = mix2(I.x0, mx, k); B.z = mix2(I.z0, ZT - .2, k); B.y = Math.sin(k * Math.PI) * 5; if (k < 1) return true;
      I.ph = 'march'; I.t = 0; B.y = 0; let hit = 0; for (const u of this.blue) if (Math.hypot(u.x - B.x, (u.z - B.z) / .8) < 3) { hit += u.w; u.w = 0; }
      this.shake = 1; this.puffs(B.x, B.z, '#e6d7b0', 40, 2.4); this.fx.push({ k: 'r', x: B.x, z: B.z, r: 5, t: 0 }); if (hit >= 1) this.say(B.x, B.z + 2, '−' + fmt(hit), '#ff6a50', 1.3); Hook.sfx('boom');
      const n = Math.round((2 + L * .08) * (B.king ? 1.5 : 1)); for (let i = 0; i < n; i++) this.spawn(mx, ZT - .1 - (i >> 1) * .4, .7, { in: 1, sec: 2, j: I.js[2], f: clamp(.5 + (i & 1 ? .3 : -.3) + rnd(-.1, .1), 0, 1), ox: 0, c: I.js[2] });
    } else if (I.ph === 'march') {
      const v = (1 + L * .008) * (B.ice > 0 ? .45 : 1) * dt; B.ice = (B.ice || 0) - dt; B.z -= v; B.y = Math.abs(Math.sin(I.t * 5)) * .22; B.rot = Math.sin(I.t * 5) * .05;
      if (I.t > I.step) { I.step += .63; this.shake = Math.max(this.shake, .22); this.puffs(B.x, B.z, '#e6d7b0', 5, 1.2); Hook.sfx('step'); }
      if (I.sec >= 0 && B.z < SEC[I.sec]) I.sec--;
      if (I.sec >= 0) { const [l, r] = this.span(I.sec, I.js[I.sec], B.z, true), lane = this.rows[I.sec].lanes[I.js[I.sec]]; B.x += clamp((l + r) / 2 - B.x, -3 * dt, 3 * dt); if (lane.crate && lane.crate.hp > 0 && B.z < lane.z) this.smash(lane, this.rows[I.sec]); this.near = Math.max(this.near, .9 * (1 - (B.z - Z0) / (ZT - Z0))); }
      else { B.x += clamp(this.x - B.x, -2.5 * dt, 2.5 * dt); this.near = Math.max(this.near, B.z <= CANNON_Z + .8 ? 1 : .9 + .09 * clamp((Z0 - B.z) / (Z0 - CANNON_Z - .8), 0, 1)); }
      this.worst = Math.max(this.worst, this.near);
    } else {   // 날아가서 쓰러짐
      const k = Math.min(1, I.t / .9); B.x = mix2(I.x0, 0, k); B.z = mix2(I.z0, BOSS_Z, k); B.y = Math.sin(k * Math.PI) * 6; B.rot = k * 6.283 * 2; if (k < 1) return true;
      B.inv = null; B.y = 0; B.stun = 3.5; B.cd = 2; this.nextInv = this.t + Math.max(18, 27 - L * .25); this.shake = .8; this.puffs(B.x, B.z, '#e6d7b0', 30, 2.2); this.fx.push({ k: 'r', x: B.x, z: B.z, r: 5, t: 0 }); this.say(B.x, B.z - 2.4, '지금 공격! 피해 2배', '#ffe27a', 1.5); Hook.sfx('boom');
    }
    return true;
  }
  // 보스가 (x, z) 쪽으로 쿵쿵 걸어감
  stride(dt, x, z, v) { const B = this.boss, dx = x - B.x, dz = z - B.z, d = Math.hypot(dx, dz), m = Math.min(d, v * dt); if (d > .05) { B.x += dx / d * m; B.z += dz / d * m; B.wk = (B.wk || 0) + dt * (2 + v); } B.y = d > .1 ? Math.abs(Math.sin(B.wk * 1.6)) * .28 : 0; B.rot = d > .1 ? Math.sin(B.wk * 1.6) * .06 : 0; if (d > .1 && (B.ft = (B.ft || 0) - dt) <= 0) { B.ft = .55; this.puffs(B.x, B.z, '#e6d7b0', 4, 1.1); if (v > 3) { this.shake = Math.max(this.shake, .25); Hook.sfx('step'); } } }
  push(n) {
    const B = this.boss, I = B.inv; if (!I || I.ph !== 'march') return; I.need -= n; B.flash = .06; Hook.sfx('hit'); if (I.need > 0) return;
    I.ph = 'fly'; I.t = 0; I.x0 = B.x; I.z0 = B.z; B.hp -= B.hp0 * .08; B.flash = .3; this.shake = 1; this.puffs(B.x, B.z, '#ffcf5a', 40, 2.2); this.fx.push({ k: 'x', x: B.x, z: B.z, r: 2.6, t: 0 }); this.say(clamp(B.x, -6, 6), B.z + 1.5, '보스 격퇴!', '#ffe27a', 2.4); Hook.sfx('ult');
    for (const e of this.red) if (e.in && e.w > 0) { e.w = 0; this.kills++; this.puffs(e.x, e.z, '#ffb08a', 3); }   // 길 위의 적도 함께 날아감
  }
  bossAct(dt) {
    const B = this.boss, L = this.level; B.flash = Math.max(0, B.flash - dt);
    if (!B.rage && B.hp < B.hp0 / 2) { B.rage = true; B.cd = Math.min(B.cd, 1); if (!B.inv) { B.hp = Math.max(B.hp, B.hp0 * .45); B.zone = null; this.nextInv = this.t; } this.shake = .6; this.say(B.x, B.z - 2, '분노!', '#ff5a3c', 2); Hook.sfx('roar'); }
    if (this.invade(dt)) return;
    if (B.zone) { B.y = 0; B.rot = 0;
      const q = B.zone; q.t -= dt; if (q.t > 0) return; let hit = 0;
      for (const u of this.blue) { const dx = u.x - q.x, dz = (u.z - q.z) / .8; const d = Math.sqrt(dx * dx + dz * dz); if (d < q.r) { hit += u.w; u.w = 0; } else if (d < q.r * 2 && u.z >= ZT) { const m = (q.r * 2 - d) * .7 / d; u.x = clamp(u.x + dx * m, -FW, FW); u.z = clamp(u.z + dz * m, ZT + .02, TOP); } }
      this.puffs(q.x, q.z, '#e6d7b0', 24, 1.6); this.shake = .7; if (hit >= 1) this.say(q.x, q.z, '−' + fmt(hit), '#ff6a50', 1.3); Hook.sfx('boom'); B.zone = null; B.cd = Math.max(1.8, 2.7 - L * .03) * (B.rage ? .75 : 1); return;
    }
    // 가만히 서 있지 않고, 아군이 가장 많이 몰린 쪽으로 전장을 누비며 다가감
    if ((B.mv -= dt) <= 0) { B.mv = rnd(1.4, 2.4); let sx = 0, sw = 0, sz = 0; for (const u of this.blue) if (u.z > ZT + .5) { sx += u.x * u.w; sz += u.z * u.w; sw += u.w; } const f = sw > 0 && Math.random() < .7; B.x1 = clamp(f ? sx / sw + rnd(-3, 3) : rnd(-9, 9), -9.5, 9.5); B.z1 = clamp(f ? sz / sw + 1.5 : rnd(14.5, 18), 14.3, 18); }
    this.stride(dt, B.x1, B.z1, 2 + L * .02 + (B.rage ? .5 : 0));
    if ((B.cd -= dt) > 0) return; B.turn++;
    // 보스 가까이(8칸 안) 다가온 아군 중 가장 많이 몰린 곳을 내려침
    const near = this.blue.filter(u => u.z > B.z - 8 && Math.abs(u.x) < 11); if (!near.length) { B.cd = .5; return; } const x = near.reduce((a, u) => a + u.x * u.w, 0) / near.reduce((a, u) => a + u.w, 0), tele = Math.max(.8, 1.4 - L * .025);
    const z = clamp(near.reduce((a, u) => a + u.z * u.w, 0) / near.reduce((a, u) => a + u.w, 0), B.z - 6, B.z - 1);
    B.zone = { x: clamp(x, -9, 9), z, r: 2.4 + L * .018 + (B.rage ? .4 : 0), t: tele, t0: tele };
  }
}

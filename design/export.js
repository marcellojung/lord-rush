// 게임 코드로 그린 캐릭터를 SVG(편집용)와 PNG(투명)로 내보냄: node design/export.js
const fs = require('fs'), vm = require('vm'), path = require('path'), { execFileSync } = require('child_process');
// 다른 폴더에 만들려면: node design/export.js 폴더
const OUT = process.argv[2] ? path.resolve(process.argv[2]) : __dirname, ROOT = path.join(__dirname, '..'), f1 = n => +n.toFixed(2);
// 캔버스 명령을 받아 SVG 로 옮기는 기록기
let clips = 0;
class Rec {
  constructor() { this.out = []; this.m = [1, 0, 0, 1, 0, 0]; this.st = []; this.d = ''; Object.assign(this, { fillStyle: '#000', strokeStyle: '#000', lineWidth: 1, lineCap: 'butt', lineJoin: 'miter', clipId: '', globalAlpha: 1 }); }
  mul(a, b, c, d, e, f) { const m = this.m; this.m = [m[0] * a + m[2] * b, m[1] * a + m[3] * b, m[0] * c + m[2] * d, m[1] * c + m[3] * d, m[0] * e + m[2] * f + m[4], m[1] * e + m[3] * f + m[5]]; }
  translate(x, y) { this.mul(1, 0, 0, 1, x, y); } scale(x, y) { this.mul(x, 0, 0, y, 0, 0); } rotate(a) { this.mul(Math.cos(a), Math.sin(a), -Math.sin(a), Math.cos(a), 0, 0); }
  save() { this.st.push([this.m, this.fillStyle, this.strokeStyle, this.lineWidth, this.lineCap, this.globalAlpha, this.lineJoin, this.clipId]); } restore() { [this.m, this.fillStyle, this.strokeStyle, this.lineWidth, this.lineCap, this.globalAlpha, this.lineJoin, this.clipId] = this.st.pop(); }
  beginPath() { this.d = ''; } closePath() { this.d += 'Z'; } moveTo(x, y) { this.d += `M${f1(x)} ${f1(y)}`; } lineTo(x, y) { this.d += `${this.d ? 'L' : 'M'}${f1(x)} ${f1(y)}`; } quadraticCurveTo(a, b, x, y) { this.d += `Q${f1(a)} ${f1(b)} ${f1(x)} ${f1(y)}`; }
  bezierCurveTo(a, b, e, f, x, y) { this.d += `C${f1(a)} ${f1(b)} ${f1(e)} ${f1(f)} ${f1(x)} ${f1(y)}`; } rect(x, y, w, h) { this.d += `M${f1(x)} ${f1(y)}h${f1(w)}v${f1(h)}h${f1(-w)}Z`; }
  arc(x, y, r, a, b, ccw) { this.ellipse(x, y, r, r, 0, a, b, ccw); }
  ellipse(x, y, rx, ry, _, a, b, ccw) {
    const T = Math.PI * 2, p = t => `${f1(x + rx * Math.cos(t))} ${f1(y + ry * Math.sin(t))}`, A = (t, big, sw) => `A${f1(rx)} ${f1(ry)} 0 ${big} ${sw} ${p(t)}`; this.d += `${this.d && !this.d.endsWith('Z') ? 'L' : 'M'}${p(a)}`;
    if (!ccw && b - a >= T) { this.d += A(a + Math.PI, 0, 1) + A(a, 0, 1) + 'Z'; return; }
    const s = ccw ? ((a - b) % T + T) % T : ((b - a) % T + T) % T; this.d += A(b, s > Math.PI ? 1 : 0, ccw ? 0 : 1);
  }
  roundRect(x, y, w, h, r) { const [a, b, c, d] = (Array.isArray(r) ? r : [r, r, r, r]).map(v => Math.min(v, w / 2, h / 2)); this.d += `M${f1(x + a)} ${f1(y)}H${f1(x + w - b)}A${f1(b)} ${f1(b)} 0 0 1 ${f1(x + w)} ${f1(y + b)}V${f1(y + h - c)}A${f1(c)} ${f1(c)} 0 0 1 ${f1(x + w - c)} ${f1(y + h)}H${f1(x + d)}A${f1(d)} ${f1(d)} 0 0 1 ${f1(x)} ${f1(y + h - d)}V${f1(y + a)}A${f1(a)} ${f1(a)} 0 0 1 ${f1(x + a)} ${f1(y)}Z`; }
  fillRect(x, y, w, h) { const d = this.d; this.d = `M${f1(x)} ${f1(y)}h${f1(w)}v${f1(h)}h${f1(-w)}Z`; this.fill(); this.d = d; }
  col(v, k) { const m = /^rgba\((.+),\s*([\d.]+)\)$/.exec(v), o = (m ? +m[2] : 1) * this.globalAlpha; return `${k}="${m ? `rgb(${m[1]})` : v}"${o < 1 ? ` ${k}-opacity="${f1(o)}"` : ''}`; }
  path(s) { return `<path d="${this.d}" transform="matrix(${this.m.map(v => +v.toFixed(4)).join(' ')})" ${s}/>`; }
  clip() { const id = 'c' + ++clips; this.out.push(`<clipPath id="${id}">${this.path('')}</clipPath>`); this.clipId = id; }
  put(s) { const p = this.path(s); this.out.push(this.clipId ? `<g clip-path="url(#${this.clipId})">${p}</g>` : p); }
  fill() { this.put(this.col(this.fillStyle, 'fill')); } stroke() { this.put(`fill="none" ${this.col(this.strokeStyle, 'stroke')} stroke-width="${f1(this.lineWidth)}" stroke-linecap="${this.lineCap}" stroke-linejoin="${this.lineJoin}"`); }
}
const load = (dir, files, names) => { const last = []; const ctx = vm.createContext({ window: {}, document: { createElement: () => ({ getContext: () => { const r = new Rec(); last.push(r); return r; } }) }, localStorage: {} }); vm.runInContext(files.map(f => fs.readFileSync(path.join(ROOT, dir, f), 'utf8')).join('\n').replace(/'use strict';/g, '') + `\nglobalThis.X={${names}};`, ctx); return { ...ctx.X, last }; };
const all = [], item = (dir, name, w, h, draw) => { const r = new Rec(); draw(r); all.push({ dir, name, w, h, g: (r.sub || r).out.join('\n') }); };

const N = load('web/js', ['rules.js', 'chars.js', 'boss.js', 'art.js'], 'sprite,drawGiant,drawGun,drawCannon,drawTank,BOSSES');
for (const [k, n] of [['me', '아군_병사'], ['gun', '아군_총병'], ['foe', '적_병사'], ['gmg', '아군_기관총병'], ['gshot', '아군_산탄총병'], ['grocket', '아군_로켓병'], ['gflame', '아군_화염병'], ['zom', '좀비'], ['zrun', '뛰는_좀비']]) for (const f of [0, 1]) item('1_병사', `${n}_걷기${f + 1}`, 320, 320, r => { N.sprite(k, f); r.sub = N.last.pop(); });
N.BOSSES.forEach((b, i) => { for (const [p, z] of [['기본', null], ['공격', { t: .05, t0: 1 }]]) item('2_보스', `${String(i + 1).padStart(2, '0')}_${b.name.replace(/ /g, '')}_${p}`, 760, 840, r => N.drawGiant(r, 380, 780, 100, 0, { ...b, zone: z })); });
item('4_무기', '총', 320, 320, r => N.drawGun(r, 160, 170, 130));
for (const [p, k] of [['기본', 0], ['공격', 1]]) { item('4_무기', `대포_${p}`, 400, 480, r => N.drawCannon(r, 200, 420, 200, 0, k)); item('4_무기', `탱크_${p}`, 480, 560, r => N.drawTank(r, 240, 490, 160, 0, k)); }
const O = load('backup-full/web/js', ['data.js', 'core.js', 'art.js'], 'drawHero,HEROES,FACTIONS');
for (const h of O.HEROES) item('3_이전버전_영웅', `${O.FACTIONS[h.f].name}_${h.g}_${h.name.replace(/ /g, '')}`, 440, 480, r => O.drawHero(r, h, 200, 450, 3, {}));

const svg = (w, h, g, bg = '') => `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${bg}\n${g}\n</svg>\n`, png = (s, size) => execFileSync('sips', ['-s', 'format', 'png', ...(size ? ['-z', size[1], size[0]] : []), s, '--out', s.replace(/svg/g, 'png')], { stdio: 'pipe' });
for (const a of all) for (const t of ['svg', 'png']) fs.mkdirSync(path.join(OUT, a.dir, t), { recursive: true });
for (const a of all) { const s = path.join(OUT, a.dir, 'svg', a.name + '.svg'); fs.writeFileSync(s, svg(a.w, a.h, a.g)); png(s, a.w < 200 ? [480, 480] : 0); }
// 한눈에 보는 시트
const W = 1600, cell = (a, i, per, y0, H) => { const w = W / per, k = Math.min((w - 12) / a.w, (H - 34) / a.h), x = (i % per) * w, y = y0 + Math.floor(i / per) * H, n = a.name.replace(/_기본$/, '').replace(/_/g, ' '); return `<g transform="translate(${f1(x + (w - a.w * k) / 2)} ${f1(y)}) scale(${f1(k)})">${a.g}</g><text x="${f1(x + w / 2)}" y="${f1(y + H - 12)}" font-family="Apple SD Gothic Neo" font-size="15" font-weight="700" fill="#2b2438" text-anchor="middle">${n}</text>`; };
const sheets = [[1, 6, 250], [4, 4, 270], [2, 5, 300], [3, 6, 270]]; let y = 20, g = '';
for (const [d, per, H] of sheets) { const L = all.filter(a => a.dir[0] === String(d) && !a.name.endsWith('_공격')); g += `<text x="24" y="${y + 24}" font-family="Apple SD Gothic Neo" font-size="26" font-weight="800" fill="#2b2438">${L[0].dir.slice(2).replace(/_/g, ' ')}</text>` + L.map((a, i) => cell(a, i, per, y + 44, H)).join(''); y += 44 + Math.ceil(L.length / per) * H + 20; }
fs.writeFileSync(path.join(OUT, '전체보기.svg'), svg(W, y, g, `<rect width="${W}" height="${y}" fill="#fbf3df"/>`)); execFileSync('sips', ['-s', 'format', 'png', path.join(OUT, '전체보기.svg'), '--out', path.join(OUT, '전체보기.png')], { stdio: 'pipe' });
console.log(`캐릭터 그림 ${all.length}장`);

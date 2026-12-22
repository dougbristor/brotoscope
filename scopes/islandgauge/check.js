// SPDX-License-Identifier: MIT · (c) 2026 Doug Bristor · https://github.com/dougbristor/brotoscope
// Checks K1 to K7 of the island gauge's parts. Result: window.__check = { rows, pass }. ?plant=<name> switches one fault on.
import { escape4, period4 } from './code/bristor4_orbit/v1.js';
import { rollDir, snapshot, offsetUnits } from './code/beta_snapshot/v1.js';
import { lineRuns } from './code/line_runs/v1.js';
import { ladderRows, markHits } from './code/hit_ladder/v1.js';
import { cycleOf0, nuclei } from './code/real_nuclei/v1.js';

const PLANTS = { jroll: 'K1', oneunit: 'K3', coarse: 'K2', nosign: 'K4', bottomup: 'K5', nocyc: 'K6', onlyi: 'K7' };
const PLANT = new URLSearchParams(location.search).get('plant') || '';
const rows = [], ok = (n, pass, v) => rows.push([n, !!pass, v]);

// the two line tests the page uses
const brot = (e, deg, kw, it) => { const d = rollDir(deg); return x => { const [a, b, c, w] = snapshot(x, e, kw, d); return !escape4(0, 0, 0, 0, a, b, c, w, it); }; };
const egg = (c, e, deg, kw, it) => { const d = rollDir(deg); return x => { const [a, b, g, w] = snapshot(x, e, kw, d); return !escape4(a, b, g, w, c, 0, 0, 0, it); }; };

// K1: the escape step equals one computed from the rule itself, e_a·e_b = sgn(b − a)·e_b, e_a·e_a = −1, by the full product
{ const sgn = PLANT === 'jroll' ? (a, b) => Math.sign(a - b) : (a, b) => Math.sign(b - a);        // jroll: the rank order reversed
  const mul = (p, q) => { const r = [0, 0, 0, 0]; for (let a = 0; a < 4; a++) for (let b = 0; b < 4; b++) { const v = p[a] * q[b];
    if (!a) r[b] += v; else if (!b) r[a] += v; else if (a === b) r[0] -= v; else r[b] += sgn(a, b) * v; } return r; };
  const slow = (z, c, it) => { for (let k = 1; k <= it; k++) { z = mul(z, z).map((v, i) => v + c[i]); if (z.reduce((s, v) => s + v * v, 0) > 16) return k; } return 0; };
  let s = 1, bad = 0, esc = 0; const rnd = () => (s = (s * 48271) % 2147483647) / 2147483647, N = 4000;
  for (let i = 0; i < N; i++) { const z = [0, 0, 0, 0].map(() => rnd() - 0.5), c = [rnd() * 2 - 1.5, rnd() - 0.5, rnd() - 0.5, rnd() - 0.5];
    const f = escape4(...z, ...c, 40); if (f) esc++; if (f !== slow(z, c, 40)) bad++; }
  ok('K1 escape step = the product rule', bad === 0 && esc > 500 && esc < N - 100, `${N} random orbits, ${esc} escape, ${bad} differ`); }

// K2: islands on the egg's line at c −1, e 0.003, against a separate numpy run (88001 samples, 400 steps)
{ const n = PLANT === 'coarse' ? 2000 : 88001, cnt = deg => { const r = lineRuns(egg(-1, 0.003, deg, 0, 400), -2.2, 2.2, n); return [r.filter(q => q.w >= 0.000149).length, r.length].join('/'); };
  const a = cnt(0), b = cnt(45); ok('K2 egg islands = numpy (wide/all)', a === '19/27' && b === '9/9', `one unit ${a}, two units ${b}; expected 19/27, 9/9`); }

// K3: an offset in one unit only is plain complex squaring z² + c
{ const it = 200, d = rollDir(PLANT === 'oneunit' ? 45 : 0); let bad = 0, stay = 0;             // oneunit: the offset is really in two
  for (let j = 0; j < 60; j++) for (let i = 0; i < 200; i++) { const x = -2.1 + 2.7 * i / 199, e = 0.004 + 1.2 * j / 59;
    let u = 0, v = 0, q = 0; for (let k = 1; k <= it; k++) { const t = u * u - v * v + x; v = 2 * u * v + e; u = t; if (u * u + v * v > 16) { q = k; break; } }
    const [a, b, c, w] = snapshot(x, e, 0, d); const f = escape4(0, 0, 0, 0, a, b, c, w, it); if (!f) stay++; if (!f !== !q) bad++; }
  ok('K3 one unit = complex squaring', bad === 0 && stay > 500, `12000 points, ${stay} stay, ${bad} differ`); }

// K4: with the defect on, the two sides of the axis differ; with it off they agree
{ const cnt = (e, kw) => lineRuns(brot(PLANT === 'nosign' ? Math.abs(e) : e, 0, kw, 300), -2.1, 0.6, 20000).filter(r => r.w >= 0.001).length;
  const v = [cnt(0.01, 0), cnt(-0.01, 0), cnt(0.01, 0.01), cnt(-0.01, 0.01)];
  ok('K4 sides agree at k|w 0, differ at 0.01', v[0] === v[1] && v[2] !== v[3], `k|w 0: ${v[0]} and ${v[1]}; k|w 0.01: ${v[2]} and ${v[3]}`); }

// K5: the ladder's hits, first hit and trunk for the 8 points of the cycle at c −1.3862, against a separate numpy run (300 steps)
const NUMPY = { 0: [
  '.............................###..######', '................#.........##############', '.....#..#.........######################', '...................###..################',
  '............####.#######################', '......#...##############################', '..................######################', '....................###..###############'],
 0.007: [
  '........................................', '...............................#########', '....................####################', '...........................#############',
  '..................######################', '...........#############################', '...................#####################', '............................############'] };
const PTS = [-1.3860117025551875, -1.3552763602125748, -1.1831830592136512, -1.1001585401737115, -0.17585118648284803, 0.013722151610174427, 0.4505740125510447, 0.5348284396199294];
{ const es = ladderRows(0.2, 0.003, 40), bad = []; let sparks = 0;
  for (const kw of [0, 0.007]) PTS.forEach((x, i) => { const w = NUMPY[kw][i], m = markHits(e => egg(-1.3862, e, 0, kw, 300)(x), es, { plant: PLANT });
    const between = (v, r) => r === 0 || (v <= es[r - 1] && v >= es[r]), at = `${kw}/${i + 1}`; sparks += m.sparks;
    if (m.hits.map(h => h ? '#' : '.').join('') !== w) bad.push(at + ' hits');
    if (m.row !== w.indexOf('#')) bad.push(at + ' first row'); else if (m.row >= 0 && !between(m.first, m.row)) bad.push(at + ' first value');
    const t = w.lastIndexOf('.') + 1; if (m.trow !== (t === w.length ? -1 : t)) bad.push(at + ' trunk row'); });
  ok('K5 ladder = numpy rows', !bad.length, bad.length ? bad.slice(0, 4).join(', ') : `16 points × 40 rows, ${sparks} sparks`); }

// K6: landmarks on the axis: the 8-cycle above, and the count of real nuclei by period (OEIS A000048)
{ const cy = cycleOf0(-1.3862, { plant: PLANT }).map(m => m.x).sort((a, b) => a - b), nu = nuclei(-2.1, 0.6, 8), per = [1, 2, 3, 4, 5, 6, 7, 8].map(p => nu.filter(m => m.p === p).length).join(' ');
  const near = cy.length === 8 && cy.every((x, i) => Math.abs(x - PTS[i]) < 1e-4), sw = period4(0, 0, 0, 0, -1.3862, 0, 0, 0);
  ok('K6 cycle points and nuclei', near && per === '1 1 1 2 3 5 9 16' && sw === 8, `${cy.length} cycle points, period ${sw}, nuclei ${per}`); }

// K7: which units an offset uses
{ const u = (e, kw, deg) => { const r = offsetUnits(e, kw, rollDir(deg)); return (PLANT === 'onlyi' ? r.slice(0, 1) : r).join('+') || 'none'; };
  const got = [u(0.01, 0, 0), u(0.01, 0, 90), u(0.01, 0, 45), u(0, 0.01, 0), u(0.01, 0.01, 0), u(0, 0, 0)].join(' ');
  ok('K7 units of an offset', got === 'j i i+j k|w j+k|w none', got); }

document.getElementById('plants').innerHTML = Object.entries(PLANTS).map(([p, k]) => `<a href="?plant=${p}">${p}</a> (${k})`).join(', ');
document.getElementById('out').innerHTML = (PLANTS[PLANT] ? `FAULT ${PLANT} is on; ${PLANTS[PLANT]} must fail<br>` : '')
  + rows.map(([n, p, v]) => `<span class="${p ? 'ok' : 'bad'}">${p ? 'PASS' : 'FAIL'}</span> ${n} (${v})`).join('<br>');
window.__check = { rows, pass: rows.every(r => r[1]), plants: PLANTS };

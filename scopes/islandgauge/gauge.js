// SPDX-License-Identifier: MIT · (c) 2026 Doug Bristor · https://github.com/dougbristor/brotoscope
// The island gauge's page code: controls, drawing and the address. The measuring parts are the modules in code/.
import { escape4, period4 } from './code/bristor4_orbit/v1.js';
import { rollDir, offsetUnits } from './code/beta_snapshot/v1.js';
import { lineRuns as runsOn } from './code/line_runs/v1.js';
import { ladderRows, markHits } from './code/hit_ladder/v1.js';
import { cycleOf0, nuclei } from './code/real_nuclei/v1.js';
import { chunkRows } from './code/chunk_rows/v1.js';

const Q = new URLSearchParams(location.search);
const S = {
  mode: Q.get('mode') === 'egg' ? 'egg' : 'brot', cx: +(Q.get('cx') ?? -1), beta: +(Q.get('theta') ?? Q.get('beta') ?? 0), kw: +(Q.get('kw') ?? 0),
  e: +(Q.get('e') ?? 0.01), minw: +(Q.get('minw') ?? 0.001), it: +(Q.get('it') ?? 300),
  x0: +(Q.get('x0') ?? NaN), x1: +(Q.get('x1') ?? NaN), h: +(Q.get('h') ?? NaN), n: +(Q.get('n') ?? 20000),
  lx0: Q.has('lx0') ? +Q.get('lx0') : null, lx1: Q.has('lx1') ? +Q.get('lx1') : null,   // the line's x span (default: the view)
};
// hit ladder: rows = e on a log scale, emax at the top, emin at the bottom; sign of e kept
S.view = Q.get('view') === 'ladder' ? 'ladder' : 'plane';
S.emax = +(Q.get('emax') ?? 0.2); S.emin = +(Q.get('emin') ?? 0.002); S.rows = +(Q.get('rows') ?? 48); S.pmax = +(Q.get('pmax') ?? 8);
const PLANT = Q.get('plant') || '';                 // deliberate faults for the checks: nosub | nocyc | bottomup | unpadded
const HOME = { brot: [-2.1, 0.6, 1.3], egg: [-2.2, 2.2, 1.6] };
if (!isFinite(S.x0)) [S.x0, S.x1, S.h] = HOME[S.mode];
const dir = () => rollDir(S.beta);   // p.y -> (cy, cz) = (i, j)

// ---- the orbits ----
// returns the step it escaped at, or 0 if it stayed for `it` steps
const esc = (px, ps, d, it) => S.mode === 'brot' ? escape4(0, 0, 0, 0, px, ps * d[0], ps * d[1], S.kw, it)
  : escape4(px, ps * d[0], ps * d[1], S.kw, S.cx, 0, 0, 0, it);
// period of the attracting cycle from z0 = 0 (brot: at the mapped c; egg: every island shares c's own swing)
const swing = (px, ps, d) => { const p = S.mode === 'brot' ? period4(0, 0, 0, 0, px, ps * d[0], ps * d[1], S.kw) : period4(0, 0, 0, 0, S.cx, 0, 0, 0);
  return p < 0 ? 'out' : p || '–'; };

// ---- the plane (rendered in row chunks so the page stays live) ----
const plane = document.getElementById('plane'), pg = plane.getContext('2d');
const bar = document.getElementById('bar'), bg = bar.getContext('2d');
const PW = plane.width, PH = plane.height;
// narrow screens (as the page's CSS): a caption goes into the text line under its canvas instead of into the picture
const NARROW = matchMedia('(max-width: 50rem)');
const caption = (ctx, id, text, x, y) => { document.getElementById(id).textContent = text; if (!NARROW.matches) ctx.fillText(text, x, y); };
NARROW.addEventListener('change', () => gauge());
const xOf = i => S.x0 + (S.x1 - S.x0) * i / (PW - 1), sOf = j => S.h - 2 * S.h * j / (PH - 1);
const iOf = x => (x - S.x0) / (S.x1 - S.x0) * (PW - 1), jOf = s => (S.h - s) / (2 * S.h) * (PH - 1);
let img = null, stopPlane = null;
function renderPlane() {
  stopPlane && stopPlane(); img = pg.createImageData(PW, PH); const d = dir(), it = Math.min(S.it, 250);
  stopPlane = chunkRows({ key: 'plane', rows: PH,
    row(j) { const s = sOf(j);
      for (let i = 0; i < PW; i++) { const k = esc(xOf(i), s, d, it), o = (j * PW + i) * 4;
        if (!k) { img.data[o] = 18; img.data[o + 1] = 16; img.data[o + 2] = 14; }
        else { const t = Math.sqrt(k / it); img.data[o] = 40 + 160 * t; img.data[o + 1] = 52 + 90 * t; img.data[o + 2] = 70 + 40 * t; }
        img.data[o + 3] = 255; } },
    slice(done) { drawPlane(); $('status').textContent = done < PH ? `drawing the plane … ${Math.round(100 * done / PH)}%` : 'plane drawn. Above and below the axis can differ wherever the defect is on.'; },
    done() { window.__gauge.planeReady = true; } });
}
let islands = [];
function drawPlane() {
  pg.putImageData(img, 0, 0);
  pg.strokeStyle = 'rgba(158,203,255,.35)'; pg.setLineDash([2, 4]); pg.beginPath(); pg.moveTo(0, jOf(0)); pg.lineTo(PW, jOf(0)); pg.stroke(); pg.setLineDash([]);
  const y = jOf(S.e); pg.strokeStyle = 'rgba(255,179,71,.45)'; pg.lineWidth = 1; pg.beginPath(); pg.moveTo(0, y); pg.lineTo(PW, y); pg.stroke();
  pg.strokeStyle = '#ffb347'; pg.lineWidth = 4;
  for (const r of islands) if (r.pass) { pg.beginPath(); pg.moveTo(iOf(r.a), y); pg.lineTo(Math.max(iOf(r.b), iOf(r.a) + 1.5), y); pg.stroke(); }
  pg.lineWidth = 1; pg.fillStyle = '#9aa3ad'; pg.font = '13px system-ui';
  caption(pg, 'pcap', `x ${S.x0.toFixed(4)} … ${S.x1.toFixed(4)}   ·   p.y ±${S.h.toPrecision(3)} (${S.kw ? 'β' : 'θ'} ${S.beta}°) at k|w ${S.kw}   ·   dashed = the real axis   ·   amber = the offset line, thick where an island passes`, 8, PH - 8);
}

// ---- the gauge: sample the offset line, find islands, filter, measure each one's swing ----
const span = () => [S.lx0 ?? S.x0, S.lx1 ?? S.x1];
// the gauge's sampler: N samples on the offset line at e, runs of 'stays' = islands. The hit ladder uses the same one.
const lineRuns = (e, a, b, N, d = dir()) => runsOn(x => !esc(x, e, d, S.it), a, b, N);
function gauge() {
  const d = dir(), [a, b] = span(), N = S.n, dx = (b - a) / (N - 1);
  islands = lineRuns(S.e, a, b, N, d);
  islands.forEach(r => r.pass = r.w >= S.minw);
  const pass = islands.filter(r => r.pass).sort((p, q) => q.w - p.w);
  // swing at 9 points across each island (touching bulbs can share one island: list every swing found, left to right)
  pass.forEach(r => { const seen = []; for (let k = 1; k <= 9; k++) { const v = swing(r.a + (r.b - r.a) * k / 10, S.e, d);
    if (v !== 'out' && !seen.includes(v)) seen.push(v); } r.sws = seen; r.sw = seen.length ? seen.join(' · ') : 'out'; });
  document.getElementById('n').textContent = pass.length;
  document.getElementById('nall').textContent = `${islands.length} islands in all on the line; ${islands.length - pass.length} narrower than the filter. Line x ${a.toFixed(4)} … ${b.toFixed(4)}, ${N} samples (step ${dx.toExponential(1)}).`;
  const tab = document.getElementById('tab'); while (tab.rows.length > 1) tab.deleteRow(1);
  pass.slice(0, 40).forEach((r, i) => { const tr = tab.insertRow();
    tr.innerHTML = `<td>${i + 1}</td><td>${r.a.toFixed(5)}</td><td>${r.b.toFixed(5)}</td><td>${r.w.toPrecision(3)}</td><td class="sw">${r.sw}</td>`; });
  if (pass.length > 40) tab.insertRow().innerHTML = `<td colspan="5" style="text-align:left">… ${pass.length - 40} more</td>`;
  drawBar(a, b); if (img) drawPlane(); if (S.view === 'ladder' && L.es.length) drawLadder();
  window.__gauge.result = { e: S.e, count: pass.length, all: islands.length, swings: pass.map(r => r.sw), all_swings: [...new Set(pass.flatMap(r => r.sws))], widths: pass.map(r => r.w) };
}
function drawBar(a, b) {
  const W = bar.width, H = bar.height, X = x => 10 + (x - a) / (b - a) * (W - 20);
  bg.fillStyle = '#161a20'; bg.fillRect(0, 0, W, H);
  bg.fillStyle = '#2a313b'; bg.fillRect(10, 30, W - 20, 10);
  for (const r of islands) { bg.fillStyle = r.pass ? '#ffb347' : 'rgba(158,203,255,.5)'; bg.fillRect(X(r.a), r.pass ? 24 : 32, Math.max(1.5, X(r.b) - X(r.a)), r.pass ? 22 : 6); }
  bg.fillStyle = '#9aa3ad'; bg.font = '12px system-ui'; caption(bg, 'bcap', `the offset line at e = ${S.e.toPrecision(3)}: amber = islands wider than ${S.minw.toPrecision(2)}, blue = filtered out`, 10, 15);
  if (NARROW.matches) bg.font = '22px system-ui'; bg.fillText(a.toFixed(4), 10, H - 6); bg.textAlign = 'right'; bg.fillText(b.toFixed(4), W - 10, H - 6); bg.textAlign = 'left';
}

// ---- the hit ladder ----
// fixed-width readouts: sign slot + fixed digits, padded with figure spaces
const FS = ' ';
const fmtE = v => PLANT === 'unpadded' ? (v == null ? '—' : String(+v.toPrecision(3)))
  : v == null ? '—'.padStart(9, FS) : ((v < 0 ? '−' : '+') + Math.abs(v).toExponential(2).replace('-', '−')).padStart(9, FS);
const fmtX = v => PLANT === 'unpadded' ? String(+v.toFixed(5)) : ((v < -5e-6 ? '−' : '+') + Math.abs(v).toFixed(5)).padStart(9, FS);
const ladder = document.getElementById('ladder'), lg = ladder.getContext('2d');
const LG = 82, RG = 12, TOP = 48, BOT = 22, NC = PW - LG - RG;            // gutters (px); NC columns; TOP holds 3 label tiers
const L = { es: [], hits: [], marks: [], a: 0, b: 1, done: 0, ready: false, what: '' };
const RH = () => (PH - TOP - BOT) / L.es.length;
const colOf = x => Math.min(NC - 1, Math.max(0, Math.floor((x - L.a) / (L.b - L.a) * NC)));
const pxOf = x => LG + (x - L.a) / (L.b - L.a) * NC;
const yOfE = e => TOP + RH() * (0.5 + (L.es.length - 1) * Math.log(Math.abs(e) / S.emax) / Math.log(S.emin / S.emax));
let stopLadder = null;
function renderLadder() {
  stopLadder && stopLadder(); const d = dir(); [L.a, L.b] = span(); L.es = ladderRows(S.emax, S.emin, S.rows, S.e < 0 ? -1 : 1); L.hits = []; L.done = 0; L.ready = false;
  L.marks = S.mode === 'egg' ? cycleOf0(S.cx, { plant: PLANT }) : nuclei(L.a, L.b, S.pmax);
  L.what = S.mode === 'egg' ? (L.marks.length ? `the ${L.marks.length} points of the cycle of 0 at c ${S.cx}` : `no cycle at c ${S.cx} (it does not settle), so no marks`)
    : `the real nuclei of period up to ${S.pmax} (on the axis, k|w 0): each is the centre of one island`;
  L.marks = L.marks.filter(m => m.x >= L.a && m.x <= L.b); L.marks.forEach(m => Object.assign(m, markHits(e => !esc(m.x, e, d, S.it), L.es, { plant: PLANT })));
  ladderTable();
  stopLadder = chunkRows({ key: 'ladder', rows: L.es.length,
    row(r) { const h = new Uint8Array(NC);
      for (const run of lineRuns(L.es[r], L.a, L.b, PLANT === 'nosub' ? NC : S.n, d)) h.fill(1, colOf(run.a), colOf(run.b) + 1);
      L.hits.push(h); L.done++; },
    slice(done, rows) { drawLadder(); $('status').textContent = done < rows ? `drawing the ladder … row ${done} of ${rows}` : 'ladder drawn. Hover for x and e; click a row to move the line there.'; },
    done() { L.ready = true; } });
}
function drawLadder() {
  const W = PW, H = PH, rh = RH();
  lg.fillStyle = '#161a20'; lg.fillRect(0, 0, W, H);
  lg.fillStyle = '#0d0f12'; lg.fillRect(LG, TOP, NC, rh * L.es.length);
  lg.fillStyle = 'rgba(233,230,223,.32)';                              // quiet: the barcode
  L.hits.forEach((h, r) => { const y = TOP + r * rh; let c = 0;
    while (c < NC) { if (!h[c]) { c++; continue; } const c0 = c; while (c < NC && h[c]) c++; lg.fillRect(LG + c0, y + 0.5, c - c0, Math.max(1, rh - 1)); } });
  lg.font = '11px system-ui'; lg.fillStyle = '#9aa3ad'; lg.textAlign = 'right';
  const every = Math.ceil(L.es.length / 12);
  const last = L.es.length - 1;
  L.es.forEach((e, r) => { if ((r % every === 0 && last - r >= every / 2) || r === last) lg.fillText('e ' + fmtE(e), LG - 6, TOP + (r + 0.5) * rh + 4); });
  lg.textAlign = 'left';
  // the gauge's current line (amber), if it sits inside the ladder's range
  const ae = Math.abs(S.e);
  if (ae <= S.emax * 1.0001 && ae >= S.emin * 0.9999) { const y = yOfE(S.e);
    lg.strokeStyle = '#ffb347'; lg.lineWidth = 1; lg.setLineDash([6, 3]); lg.beginPath(); lg.moveTo(LG - 4, y); lg.lineTo(LG + NC, y); lg.stroke(); lg.setLineDash([]);
    lg.fillStyle = '#ffb347'; lg.fillText('◀ line', LG + NC - 40, y - 3); }
  // labels: three tiers above the rows; a label with no room in any tier is left off (the table lists every mark)
  lg.font = '11px system-ui'; const tierEnd = [-1e9, -1e9, -1e9];
  [...L.marks].sort((p, q) => p.x - q.x).forEach(m => { const X = pxOf(m.x), w = lg.measureText(m.label).width;
    const t = tierEnd.findIndex(end => X - w / 2 > end + 5); m.tier = t; if (t >= 0) tierEnd[t] = X + w / 2; });
  // the marks: trunks (solid = its point stays at that row), first-hit dot, trunk-top bar
  L.marks.forEach(m => { const X = pxOf(m.x) + 0.5;
    m.hits.forEach((hit, r) => { const y = TOP + r * rh;
      lg.strokeStyle = hit ? '#ffb347' : 'rgba(158,203,255,.28)'; lg.lineWidth = hit ? 2.5 : 1;
      lg.beginPath(); lg.moveTo(X, y); lg.lineTo(X, y + rh); lg.stroke(); });
    lg.fillStyle = '#ffb347'; lg.font = '11px system-ui'; lg.textAlign = 'center';
    if (m.tier >= 0) lg.fillText(m.label, X, TOP - 6 - 13 * m.tier); lg.textAlign = 'left';
    if (m.trunk != null && m.trow !== m.row) { const y = m.trow === 0 ? TOP + 4 : yOfE(m.trunk);      // trunk top: a bar across the trunk
      lg.fillStyle = '#ffb347'; lg.fillRect(X - 6, y - 1.5, 12, 3); }
    if (m.first != null) { const y = m.top ? TOP + 4 : yOfE(m.first);
      lg.beginPath(); lg.arc(X, y, 4.5, 0, 2 * Math.PI); lg.fillStyle = '#ffb347'; lg.fill(); lg.strokeStyle = '#0d0f12'; lg.lineWidth = 1.5; lg.stroke(); } });
  lg.fillStyle = '#9aa3ad'; lg.font = '12px system-ui';
  caption(lg, 'lcap', `x ${L.a.toFixed(4)} … ${L.b.toFixed(4)}  ·  ${S.mode}${S.mode === 'egg' ? ' c ' + S.cx : ''}  ·  ${S.kw ? 'β' : 'θ'} ${S.beta}° k|w ${S.kw}  ·  ${S.it} its, ${S.n} samples a row  ·  light = hits, amber trunk = the mark's point stays, dot = first hit`, LG, H - 7);
}
function ladderTable() {
  const tab = $('ltab'); while (tab.rows.length > 1) tab.deleteRow(1);
  const order = [...L.marks].sort((p, q) => (q.first == null ? -1 : Math.abs(q.first)) - (p.first == null ? -1 : Math.abs(p.first)));
  order.slice(0, 48).forEach((m, i) => { const tr = tab.insertRow();
    tr.innerHTML = `<td>${i + 1}</td><td class="hit">${m.label}</td><td class="mono">${fmtX(m.x)}</td><td class="mono ${m.first != null ? 'hit' : ''}">${m.top ? '≥' : FS}${fmtE(m.first)}</td><td class="mono">${m.trow === 0 ? '≥' : FS}${fmtE(m.trunk)}</td><td>${String(m.sparks).padStart(2, FS)}</td>`; });
  $('lwhat').textContent = L.what;
  const hitOrder = order.filter(m => m.first != null);
  const trunks = L.marks.filter(m => m.trunk != null).sort((p, q) => Math.abs(q.trunk) - Math.abs(p.trunk));
  $('lcode').innerHTML = L.marks.length ? `<b>First hit</b>, coming in from far: ${hitOrder.map(m => m.label).join(' › ') || 'none'}${hitOrder.length < L.marks.length ? ` · ${L.marks.length - hitOrder.length} never hit in range` : ''}`
    + `<br><b>Trunks</b> (holds from there down): ${trunks.map(m => m.label).join(' › ') || 'none'}` : L.what;
}

// ---- controls ----
const $ = id => document.getElementById(id);
function sync() {
  $('cx').value = S.cx; $('cxo').textContent = S.cx.toFixed(4); $('cxrow').style.display = S.mode === 'egg' ? '' : 'none'; $('cpre').style.display = S.mode === 'egg' ? '' : 'none';
  $('beta').value = S.beta; $('betao').textContent = S.beta + '°'; $('rolln').textContent = S.kw ? 'β roll (4D)' : 'θ roll (B3)'; $('kw').value = S.kw; $('kwo').textContent = S.kw;
  $('e').value = Math.log10(Math.max(1e-5, Math.abs(S.e))); $('eo').textContent = S.e.toPrecision(3);
  $('minw').value = Math.log10(S.minw); $('minwo').textContent = S.minw.toPrecision(2); $('it').value = S.it; $('ito').textContent = S.it;
  document.querySelectorAll('#modes button').forEach(b => b.setAttribute('aria-pressed', b.dataset.mode === S.mode));
  const used = offsetUnits(S.e, S.kw, dir()), D = $('defect');
  D.className = 'defect ' + (used.length > 1 ? 'on' : 'off');
  D.textContent = used.length > 1 ? `Defect ON along the line: its offset mixes ${used.join(' + ')}. This cut is Bristorian, not complex.`
    : used.length ? `Defect OFF along the line: its offset is pure ${used[0]}, so it lies on a plane where B is complex squaring (the plain Mandelbrot/Julia cut).`
    : 'On the real axis itself: no offset, one stretch.';
  document.querySelectorAll('#dpre button').forEach(b => b.setAttribute('aria-pressed', +b.dataset.b === S.beta && +b.dataset.k === S.kw));
  const lad = S.view === 'ladder';
  plane.hidden = lad; ladder.hidden = !lad; $('lside').hidden = !lad; $('pmaxrow').style.display = S.mode === 'brot' ? '' : 'none';
  document.querySelectorAll('#views button').forEach(b => b.setAttribute('aria-pressed', b.dataset.view === S.view));
  $('emax').value = Math.log10(S.emax); $('emaxo').textContent = S.emax.toPrecision(2); $('emin').value = Math.log10(S.emin); $('emino').textContent = S.emin.toPrecision(2);
  $('rows').value = S.rows; $('rowso').textContent = S.rows; $('pmax').value = S.pmax; $('pmaxo').textContent = S.pmax;
  const u = new URLSearchParams({ mode: S.mode, beta: S.beta, kw: S.kw, e: S.e, minw: S.minw, it: S.it, x0: S.x0, x1: S.x1, h: S.h });
  if (S.mode === 'egg') u.set('cx', S.cx); if (S.n !== 20000) u.set('n', S.n); if (S.lx0 !== null) { u.set('lx0', S.lx0); u.set('lx1', S.lx1); }
  if (lad) { u.set('view', 'ladder'); u.set('emax', S.emax); u.set('emin', S.emin); u.set('rows', S.rows); if (S.mode === 'brot') u.set('pmax', S.pmax); }
  if (PLANT) u.set('plant', PLANT);
  history.replaceState(null, '', '?' + u);
}
// redraw only what changed: each view keeps the key of the settings it was drawn from
const planeKey = () => [S.mode, S.cx, S.beta, S.kw, S.it, S.x0, S.x1, S.h].join();
const ladderKey = () => [S.mode, S.cx, S.beta, S.kw, S.it, S.x0, S.x1, S.lx0, S.lx1, S.n, S.emax, S.emin, S.rows, S.pmax, Math.sign(S.e)].join();
let tRefresh = 0, tGauge = 0, drawnPlane = '', drawnLadder = '';
function refresh() {
  if (S.view === 'plane' && planeKey() !== drawnPlane) { drawnPlane = planeKey(); renderPlane(); }
  if (S.view === 'ladder') { if (ladderKey() !== drawnLadder) { drawnLadder = ladderKey(); renderLadder(); } else drawLadder(); }
}
function update() { sync(); clearTimeout(tGauge); tGauge = setTimeout(gauge, 60); clearTimeout(tRefresh); tRefresh = setTimeout(refresh, 120); }
document.querySelectorAll('#modes button').forEach(b => b.onclick = () => { S.mode = b.dataset.mode; [S.x0, S.x1, S.h] = HOME[S.mode]; S.lx0 = S.lx1 = null; update(true); });
[['−0.10', -0.1], ['−1 (2)', -1], ['−1.311 (4)', -1.31070264], ['−1.3815 (8)', -1.38154748], ['−1.7549 (3)', -1.75487767], ['−1.9', -1.9]]
  .forEach(([t, c]) => { const b = document.createElement('button'); b.textContent = t; b.onclick = () => { S.cx = c; update(true); }; $('cpre').appendChild(b); });
[['B3, θ 0 (p.y = j)', 0, 0], ['B3, θ 90 (p.y = i)', 90, 0], ['B3, θ 45 (i = j)', 45, 0], ['4D: k|w 0.01, β 0', 0, 0.01], ['4D: k|w 0.05, β 0', 0, 0.05]]
  .forEach(([t, b_, k]) => { const b = document.createElement('button'); b.textContent = t; b.dataset.b = b_; b.dataset.k = k;
    b.onclick = () => { S.beta = b_; S.kw = k; update(true); }; $('dpre').appendChild(b); });
$('cx').oninput = e => { S.cx = +e.target.value; update(true); };
$('beta').oninput = e => { S.beta = +e.target.value; update(true); };
$('kw').oninput = e => { S.kw = +e.target.value; update(true); };
$('e').oninput = e => { S.e = (S.e < 0 ? -1 : 1) * +Math.pow(10, +e.target.value).toPrecision(3); update(false); };
$('minw').oninput = e => { S.minw = +Math.pow(10, +e.target.value).toPrecision(2); update(false); };
$('it').oninput = e => { S.it = +e.target.value; update(true); };
$('flip').onclick = () => { S.e = -S.e; update(false); };
$('home').onclick = () => { [S.x0, S.x1, S.h] = HOME[S.mode]; S.lx0 = S.lx1 = null; update(true); };
$('fitline').onclick = () => { const p = islands.filter(r => r.pass); if (!p.length) return;
  const a = Math.min(...p.map(r => r.a)), b = Math.max(...p.map(r => r.b)), m = (b - a) * 0.08 + 1e-6;
  S.x0 = a - m; S.x1 = b + m; S.h = Math.max(Math.abs(S.e) * 3, (S.x1 - S.x0) * PH / PW / 2); S.lx0 = S.lx1 = null; update(true); };
// plane: click = place the line, wheel = zoom, drag = pan
let drag = null;
const at = ev => { const r = plane.getBoundingClientRect(); return [(ev.clientX - r.left) * PW / r.width, (ev.clientY - r.top) * PH / r.height]; };
plane.addEventListener('pointerdown', ev => { drag = { p: at(ev), x0: S.x0, x1: S.x1, moved: false }; plane.setPointerCapture(ev.pointerId); });
plane.addEventListener('pointermove', ev => { if (!drag) return; const [i, j] = at(ev), di = i - drag.p[0], dj = j - drag.p[1];
  if (Math.abs(di) + Math.abs(dj) > 4) drag.moved = true; if (!drag.moved) return;
  const sx = (drag.x1 - drag.x0) / (PW - 1); S.x0 = drag.x0 - di * sx; S.x1 = drag.x1 - di * sx; S.lx0 = S.lx1 = null; sync();
  pg.putImageData(img, di, 0); });
plane.addEventListener('pointerup', ev => { if (!drag) return; const moved = drag.moved; drag = null;
  if (moved) { update(true); return; } const [, j] = at(ev); S.e = +sOf(j).toPrecision(3); update(false); });      // signed: off the B-plane the defect makes +e and -e differ
plane.addEventListener('wheel', ev => { ev.preventDefault(); const [i, j] = at(ev), f = ev.deltaY > 0 ? 1.25 : 0.8, x = xOf(i);
  S.x0 = x + (S.x0 - x) * f; S.x1 = x + (S.x1 - x) * f; S.h *= f; S.lx0 = S.lx1 = null; update(true); }, { passive: false });
// hit ladder controls: view, range, rows; on the ladder: hover = readout, click = move the line to that row, wheel = zoom x, drag = pan x
document.querySelectorAll('#views button').forEach(b => b.onclick = () => { S.view = b.dataset.view; update(); });
$('emax').oninput = e => { S.emax = +Math.pow(10, +e.target.value).toPrecision(2); if (S.emax <= S.emin) S.emin = +(S.emax / 2).toPrecision(2); update(); };
$('emin').oninput = e => { S.emin = +Math.pow(10, +e.target.value).toPrecision(2); if (S.emin >= S.emax) S.emax = +(S.emin * 2).toPrecision(2); update(); };
$('rows').oninput = e => { S.rows = +e.target.value; update(); };
$('pmax').oninput = e => { S.pmax = +e.target.value; update(); };
const lat = ev => { const r = ladder.getBoundingClientRect(); return [(ev.clientX - r.left) * PW / r.width, (ev.clientY - r.top) * PH / r.height]; };
const rowAt = j => Math.floor((j - TOP) / RH()), xAtCol = i => L.a + (i - LG) / NC * (L.b - L.a);
let ldrag = null;
ladder.addEventListener('pointerdown', ev => { ldrag = { p: lat(ev), x0: S.x0, x1: S.x1, moved: false }; ladder.setPointerCapture(ev.pointerId); });
ladder.addEventListener('pointermove', ev => { const [i, j] = lat(ev);
  if (ldrag) { if (Math.abs(i - ldrag.p[0]) + Math.abs(j - ldrag.p[1]) > 4) ldrag.moved = true; return; }
  const r = rowAt(j); if (!L.ready || r < 0 || r >= L.es.length || i < LG || i >= LG + NC) return;
  const c = Math.floor(i - LG); $('status').textContent = `x ${fmtX(xAtCol(i))}  ·  e ${fmtE(L.es[r])}  ·  ${L.hits[r][c] ? 'hit ' : 'miss'}`; });
ladder.addEventListener('pointerup', ev => { if (!ldrag) return; const [i, j] = lat(ev), dr = ldrag; ldrag = null;
  if (dr.moved) { const sx = (dr.x1 - dr.x0) / NC, di = i - dr.p[0]; S.x0 = dr.x0 - di * sx; S.x1 = dr.x1 - di * sx; S.lx0 = S.lx1 = null; update(); return; }
  const r = rowAt(j); if (r >= 0 && r < L.es.length) { S.e = L.es[r]; update(); } });
ladder.addEventListener('wheel', ev => { ev.preventDefault(); const [i] = lat(ev), f = ev.deltaY > 0 ? 1.25 : 0.8, x = xAtCol(Math.min(LG + NC, Math.max(LG, i)));
  S.x0 = x + (S.x0 - x) * f; S.x1 = x + (S.x1 - x) * f; S.h *= f; S.lx0 = S.lx1 = null; update(); }, { passive: false });
// two fingers: pinch zooms about the fingers' midpoint (plane: x and p.y, as the wheel does; ladder: x). One finger and the mouse work as before:
// these listeners run first (capture) and keep a pinch's pointer events from the one-finger handlers above.
function pinch(cv, pos, start, move, end) {
  const pts = new Map(); let p0 = null, eat = false;
  const two = () => { const [a, b] = [...pts.values()]; return [(a[0] + b[0]) / 2, Math.max(10, Math.hypot(a[0] - b[0], a[1] - b[1]))]; };
  cv.addEventListener('pointerdown', ev => { pts.set(ev.pointerId, pos(ev));
    if (pts.size === 2) { const [m, d] = two(); p0 = { m, d }; eat = true; cv.setPointerCapture(ev.pointerId); start(m); }
    if (eat) ev.stopImmediatePropagation(); }, true);
  cv.addEventListener('pointermove', ev => { if (!pts.has(ev.pointerId)) return; pts.set(ev.pointerId, pos(ev));
    if (p0 && pts.size === 2) move(p0.m, p0.d / two()[1]);
    if (eat) ev.stopImmediatePropagation(); }, true);
  const up = ev => { if (!pts.delete(ev.pointerId)) return;
    if (p0 && pts.size < 2) { p0 = null; end(); }
    if (eat) { ev.stopImmediatePropagation(); if (!pts.size) eat = false; } };
  cv.addEventListener('pointerup', up, true); cv.addEventListener('pointercancel', up, true);
}
const snap = document.createElement('canvas'); snap.width = PW; snap.height = PH;
const grab = cv => { const g = snap.getContext('2d'); g.clearRect(0, 0, PW, PH); g.drawImage(cv, 0, 0); };
const zoomAbout = (z, f) => { S.x0 = z.x + (z.x0 - z.x) * f; S.x1 = z.x + (z.x1 - z.x) * f; S.h = z.h * f; S.lx0 = S.lx1 = null; };
let z0 = null;
pinch(plane, at, m => { drag = null; z0 = { x: xOf(m), x0: S.x0, x1: S.x1, h: S.h }; grab(plane); },
  (m, f) => { zoomAbout(z0, f); sync();
    pg.fillStyle = '#161a20'; pg.fillRect(0, 0, PW, PH); pg.drawImage(snap, m - m / f, (PH - 1) / 2 * (1 - 1 / f), PW / f, PH / f); },
  () => update());
pinch(ladder, lat, m => { ldrag = null; z0 = { c: Math.min(NC, Math.max(0, m - LG)), x0: S.x0, x1: S.x1, h: S.h }; z0.x = xAtCol(LG + z0.c); grab(ladder); },
  (m, f) => { zoomAbout(z0, f); const c = z0.c;
    lg.save(); lg.beginPath(); lg.rect(LG, 0, NC, PH); lg.clip(); lg.fillStyle = '#161a20'; lg.fillRect(LG, 0, NC, PH);
    lg.drawImage(snap, LG, 0, NC, PH, LG + c - c / f, 0, NC / f, PH); lg.restore();
    $('status').textContent = `zoom ×${(1 / f).toFixed(2)}: lift to redraw`; },
  () => update());
window.__gauge = { S, gauge, renderPlane, planeReady: false, result: null, lineRuns, L, NC, LG, TOP, RH, colOf, fmtE, fmtX };
update(true);

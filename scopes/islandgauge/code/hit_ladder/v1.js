// SPDX-License-Identifier: MIT · (c) 2026 Doug Bristor · https://github.com/dougbristor/brotoscope
// hit_ladder / v1: walk an offset in from far to near on a log scale and record where a point is hit.
// It knows nothing about the set: `stays(e)` is any yes/no test of the offset e.
//   first hit = the first row, coming down from the top, where the point stays
//   trunk     = the row from which it stays on every row to the bottom
//   sparks    = hits above the trunk (hits do not only grow as e shrinks, so first hit and trunk can differ)

/** n offsets from emax (first) to emin (last), evenly spaced in log e, all with the given sign. */
export const ladderRows = (emax, emin, n, sign = 1) =>
  Array.from({ length: n }, (_, k) => sign * +(emax * Math.pow(emin / emax, k / (n - 1))).toPrecision(6));

/** { hits, nhit, row, top, first, trow, trunk, sparks } for one point over the rows `es`. `first` and `trunk` are refined
 *  between their row and the one above by bisection in log e; null means never. plant 'bottomup' is a deliberate fault
 *  for the checks: it takes the first hit from the bottom. */
export function markHits(stays, es, { plant = '' } = {}) {
  const sg = es[0] < 0 ? -1 : 1, up = plant === 'bottomup', m = {};
  m.hits = es.map(stays); m.nhit = m.hits.filter(Boolean).length;
  const refine = r => {                                        // boundary between row r−1 (miss) and row r (hit), in log e
    if (r === 0) return es[0];
    let u = Math.log(Math.abs(es[r - 1])), v = Math.log(Math.abs(es[r]));     // u misses, v hits
    for (let t = 0; t < 24; t++) { const w = (u + v) / 2; if (stays(sg * Math.exp(w))) v = w; else u = w; }
    return sg * +Math.exp(v).toPrecision(6); };
  const r = up ? m.hits.lastIndexOf(true) : m.hits.indexOf(true);
  m.row = r; m.top = r === 0 && !up;
  const lastMiss = m.hits.lastIndexOf(false); m.trow = lastMiss === m.hits.length - 1 ? -1 : lastMiss + 1;
  m.trunk = m.trow < 0 ? null : refine(m.trow); m.sparks = r < 0 || m.trow < 0 ? 0 : m.hits.slice(0, m.trow).filter(Boolean).length;
  m.first = r < 0 ? null : up ? es[r] : refine(r);
  return m;
}

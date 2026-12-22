// SPDX-License-Identifier: MIT · (c) 2026 Doug Bristor · https://github.com/dougbristor/brotoscope
// real_nuclei / v1: landmarks on the real axis, where the Bristorian square is ordinary real squaring z -> z² + c.

/** The attracting cycle of 0 at a real c: [{ x, label }] in orbit order, step 0 = the point nearest 0.
 *  Empty if the orbit escapes or no repeat is found within 64 steps. plant 'nocyc' drops one point (for the checks). */
export function cycleOf0(c, { plant = '' } = {}) {
  let z = 0; for (let k = 0; k < 200000; k++) { z = z * z + c; if (Math.abs(z) > 4) return []; }
  const p = [z]; let closed = false;
  for (let k = 1; k <= 64; k++) { z = z * z + c; if (Math.abs(z - p[0]) < 1e-9) { closed = true; break; } p.push(z); }
  if (!closed) return [];
  let i0 = 0; p.forEach((v, i) => { if (Math.abs(v) < Math.abs(p[i0])) i0 = i; });
  const out = p.map((_, s) => ({ x: p[(i0 + s) % p.length], label: 'step ' + s }));
  return plant === 'nocyc' ? out.slice(0, -1) : out;
}

/** The real nuclei in [a, b]: the c where 0 returns to 0 after p steps (p minimal), p <= pmax. [{ x, label, p }], left to
 *  right. Found by sign changes on a 200000-step grid, then bisection, so it is a search at that resolution. */
export function nuclei(a, b, pmax) {
  const lo = Math.max(a, -2), hi = Math.min(b, 0.25), out = []; if (hi <= lo) return out;
  const g = (c, p) => { let z = 0; for (let k = 0; k < p; k++) z = z * z + c; return z; }, M = 200000;
  for (let p = 1; p <= pmax; p++) {
    let cp = lo, gp = g(lo, p);
    for (let k = 1; k <= M; k++) { const c = lo + (hi - lo) * k / M, gv = g(c, p);
      if (gp * gv < 0) { let u = cp, v = c, gu = gp;
        for (let t = 0; t < 60; t++) { const m = (u + v) / 2, gm = g(m, p); if (gu * gm <= 0) v = m; else { u = m; gu = gm; } }
        const r = (u + v) / 2; let minimal = true;
        for (let q = 1; q < p; q++) if (p % q === 0 && Math.abs(g(r, q)) < 1e-6) minimal = false;
        if (minimal && !out.some(o => Math.abs(o.x - r) < 1e-9)) out.push({ x: r, label: 'p' + p, p }); }
      cp = c; gp = gv; } }
  return out.sort((u, v) => u.x - v.x);
}

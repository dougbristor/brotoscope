// SPDX-License-Identifier: MIT · (c) 2026 Doug Bristor · https://github.com/dougbristor/brotoscope
// bristor4_orbit / v1: orbits of the four-slot Bristorian square z -> z·z + c, written as a scalar hot loop.
//
// Slots ascend: (x, y, z, w) = (real, i, j, k), with i·j = +j and j·i = −i (the i-roll). The square, written out:
//     x' = x² − y² − z² − w²     y' = y(2x − z − w)     z' = z(2x + y − w)     w' = w(2x + y + z)
// This is the bristor_product rule for three imaginary units. check.html row K1 compares it with that rule's own table.
// A finite test: "stays" means it did not leave r² = 16 within the stated number of steps. It is not a proof of membership.

/** The step at which the orbit leaves r² = 16, or 0 if it stays for `it` steps. */
export function escape4(x, y, z, w, cx, cy, cz, cw, it) {
  for (let k = 1; k <= it; k++) {
    const nx = x * x - y * y - z * z - w * w + cx, ny = y * (2 * x - z - w) + cy, nz = z * (2 * x + y - w) + cz, nw = w * (2 * x + y + z) + cw;
    x = nx; y = ny; z = nz; w = nw; if (x * x + y * y + z * z + w * w > 16) return k;
  }
  return 0;
}

/** Period of the attracting cycle the orbit settles on: 1..max, 0 if no repeat was found, −1 if the orbit escaped. */
export function period4(x, y, z, w, cx, cy, cz, cw, { settle = 20000, max = 64, tol = 1e-7 } = {}) {
  const F = () => { const nx = x * x - y * y - z * z - w * w + cx, ny = y * (2 * x - z - w) + cy, nz = z * (2 * x + y - w) + cz, nw = w * (2 * x + y + z) + cw;
    x = nx; y = ny; z = nz; w = nw; };
  for (let k = 0; k < settle; k++) { F(); if (x * x + y * y + z * z + w * w > 16) return -1; }
  const a = [x, y, z, w];
  for (let p = 1; p <= max; p++) { F(); if (Math.abs(x - a[0]) + Math.abs(y - a[1]) + Math.abs(z - a[2]) + Math.abs(w - a[3]) < tol) return p; }
  return 0;
}

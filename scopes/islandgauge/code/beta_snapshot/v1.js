// SPDX-License-Identifier: MIT · (c) 2026 Doug Bristor · https://github.com/dougbristor/brotoscope
// beta_snapshot / v1: the standard snapshot of the four-slot set, and which units an offset uses.
//
//     p = (p.x, p.y, p.z)  ->  (real, i, j, k) = (p.x, sin β · p.y, cos β · p.y, p.z)
// One knob: β turns p.y between the i and j slots. p.z sits in the last slot, called k in the algebra and w in graphics.
// With p.z = 0 the view is a plane of the three-slot set and the same turn is called the θ roll.

/** [sin, cos] of the roll, in degrees: how p.y splits into (i, j). */
export const rollDir = deg => { const b = deg * Math.PI / 180; return [Math.sin(b), Math.cos(b)]; };

/** The mapped point [real, i, j, k]. */
export const snapshot = (px, py, pz, dir) => [px, py * dir[0], py * dir[1], pz];

/** The units an offset (p.y, p.z) from the real axis uses, from 'i', 'j', 'k|w'. One unit or none: the line lies on a
 *  plane where the Bristorian square is complex squaring (defect off). Two or more: a Bristorian cut (defect on). */
export const offsetUnits = (py, pz, dir, tol = 1e-12) => { const off = [dir[0] * py, dir[1] * py, pz];
  return ['i', 'j', 'k|w'].filter((_, k) => Math.abs(off[k]) > tol); };

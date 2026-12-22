// SPDX-License-Identifier: MIT · (c) 2026 Doug Bristor · https://github.com/dougbristor/brotoscope
// line_runs / v1: sample a line and return its bounded runs (the islands on it).
// It knows nothing about the set: `stays(x)` is any yes/no test. A run narrower than the sample step can be missed.

/** n samples from a to b. Returns [{ a, b, w }], left to right: first and last sample that stay, and samples × step. */
export function lineRuns(stays, a, b, n) {
  const dx = (b - a) / (n - 1), runs = []; let start = -1;
  for (let k = 0; k <= n; k++) { const inside = k < n && stays(a + k * dx);
    if (inside && start < 0) start = k; if (!inside && start >= 0) { runs.push([start, k]); start = -1; } }
  return runs.map(([s, t]) => ({ a: a + s * dx, b: a + (t - 1) * dx, w: (t - s) * dx }));
}

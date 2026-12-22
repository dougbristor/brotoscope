// SPDX-License-Identifier: MIT · (c) 2026 Doug Bristor · https://github.com/dougbristor/brotoscope
// chunk_rows / v1: do a slow job row by row in short slices, so the page stays live.
// While it runs it tells motion_sleep (if the page has it) that work is going on, so the page does not fall asleep mid-job.

/** Calls row(r) for r = 0..rows−1 in slices of about `ms`, and slice(done, rows) after each one; done() at the end.
 *  Returns cancel(). A cancelled job makes no further calls; whoever starts the next job under the same key owns the
 *  "working" flag from then on. */
export function chunkRows({ rows, row, slice, done, ms = 24, key = 'rows' }) {
  let live = true, r = 0;
  const work = on => { const M = globalThis.MotionMode; if (M && M.working) M.working(key, on); };
  work(true);
  (function chunk() {
    if (!live) return; const t0 = performance.now();
    while (r < rows && performance.now() - t0 < ms) row(r++);
    slice && slice(r, rows);
    if (r < rows) setTimeout(chunk, 0); else { live = false; work(false); done && done(); }
  })();
  return () => { live = false; };
}

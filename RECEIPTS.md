# Brotoscope receipts

Till receipts: newest first, one per change a reader can see and one per correction. Each is short, and enough to
trace the change back to its commit.

- **change**: what changed, who asked for it, the check that proves it (and the planted fault that check catches), and
  the commit.
- **correction**: what was claimed before, what was wrong with it, and what made someone look.

## 2026-12-23 · change · island gauge: pinch zoom, readable captions, description

- **What:** on a touch screen two fingers now zoom, about their midpoint: the plane in x and p.y, as the wheel does; the hit ladder in x.
  One finger and the mouse work as before. Below 800 px the long captions inside the pictures (the plane's, the ladder's and the bar's)
  are also written as text under each canvas, where they can be read; above 800 px the pictures are unchanged. The page and the
  root page have a description line.
- **Asked:** Doug Bristor. The two gaps were named in the correction below. Minded by the git seat.
- **Checked by:** in a headless browser with touch at 390 px: fingers moving apart from 60 to 120 px halve the view and the point
  between them stays put, moving together doubles it, and the ladder halves in x. The line does not move during any of them. One finger still pans
  and taps. The captions show under the canvas in use and hide with it. At 1440 px no caption line, the wheel zooms by 0.8, and a click places the
  line. The previous page fails the six new rows and passes the four unchanged ones. At 1024 and 1440 px the layout is the same as before to the pixel. Same results and canvas pixels as
  the source page on ten addresses (moving the line by 1% is caught); `check.html` K1 to K7 pass, each planted fault caught; the manifest checker passes.
- **Not fixed:** the small labels inside the hit ladder (e values, mark names) stay small on a phone; the table under it lists them all.
  No real phone was tried; the pinch was sent as touch events in Chromium.

## 2026-12-23 · correction · island gauge on phones

- **Before:** the page kept its two columns at every width. At 390 px the plane was 15 px wide and the text lay on the controls, so
  the page could not be used on a phone.
- **Now:** below 800 px it is one column, with the plane and the hit ladder at their own shape and the controls under them. New: a
  link to the other scopes. The page's code is unchanged.
- **What made someone look:** the check before it went on bristorbrot.org. The checks of 2026-12-22 never opened it at phone width.
- **Checked by:** in a headless browser at 360, 390, 768 and 800 px: full-width plane, controls below it, nothing cut off, a tap moves
  the line. The earlier page fails at all four. At 1024 and 1440 px the columns are as before. Same results and canvas pixels as
  the source page on ten addresses, and `check.html` K1 to K7 pass.
- **Not fixed:** on a phone the small labels inside the pictures are too small to read, and there is no pinch zoom. No real phone was tried.

## 2026-12-22 · change · second scope: island gauge

- **What:** `scopes/islandgauge/` (the page, its code, seven parts in `code/`, a check page, a generated `manifest.json`).
  The root page now lists both scopes instead of going straight to the brim wave.
- **Asked:** Doug Bristor, 2026-11-29. Minded by the git seat.
- **Checked by:** in a headless browser. `check.html`: K1 to K7 pass, and each of its seven planted faults fails its own row and no other.
  Against the single-file page it was split from, on ten addresses: same results, same text, identical canvas pixels (moving
  the line by 1% is caught). The earlier page's own checks, run on this copy: gauge 4/4, hit ladder 16/16 with its four
  planted faults. `motion_sleep` has the same syntax tree as its source file.
- **Not checked here:** Chromium only. "Stays" is a finite test at the stated number of steps, not a proof of membership, and an
  island narrower than the sample step can be missed.

## 2026-12-19 · change · attribution: name and address restored

- **What:** `LICENSE` carries Doug Bristor's name and public address; added `CITATION.cff` and `.mailmap`; HTML pages name him in `<head>`; published code restores his name, which the build script had been rewriting out of comments, and gains a credit header (code identical to source).
- **Asked:** Doug Bristor, 2026-12-19. Minded by the git seat.

## 2026-11-20 · change · the first scope: brim wave

- **What:** `scopes/brimwave/` (the part, its page, a bare host, four blocks in `code/`, a generated `manifest.json`) and
  `tools/check_manifest.py`. The README's status changes from "intent only" to "the first scope is here"; the plan
  below it is unchanged.
- **Asked:** Doug Bristor. Minded by insights.
- **Checked by:** on the published copy in a headless browser: the bare host's interface tests H1 to H6 pass, and with
  the planted fault (`?plant=dropq`) only H2 fails; the page's checks C1 to C7 pass; the wave canvas is byte-identical
  to the source page's. The four blocks' syntax trees equal the source blocks' (comments rewritten for publication
  only). The manifest checker passes, and fails when a file's byte changes or an import points outside the manifest.
- **Not checked here:** the in-page checks were run by this repository's author in Chromium only; the numeric claims
  come from the source blocks' own conformance runs, which are not copied into this repository.

## 2026-10-10 · change · repository created

- **What:** intent only: README, receipts and licence, no code.
- **Asked:** Doug Bristor.
- **Checked by:** caro's read of the README (wording: finite no-escape tests rather than membership; recipe links
  carry declared settings, not guaranteed identical pixels; each build records its coordinate convention).

// SPDX-License-Identifier: MIT · (c) 2026 Doug Bristor · https://github.com/dougbristor/brotoscope
// motion_sleep / v1. Doug Bristor, 2026-11-24: "after 30s idle we turn the animations off|still not moving, and then it can wake when the page
// is active. page could have a bgd btn off|auto|on"; "all our pages just sleep when idle; if a viewer wants it to keep running they can, easy."
// DROP-IN: <script src="./code/motion_sleep/v1.js"></script> as the FIRST script in <head>. No page code changes:
//  - requestAnimationFrame callbacks are HELD while the page sleeps and released on wake (WebGL and canvas loops just stop drawing)
//  - CSS animations pause (html.motion-still) and muted looping videos pause; both resume on wake
//  - a small "bgd" button (bottom-right) cycles auto -> on -> off; one setting for the whole site (localStorage 'motion-mode')
//  - a page can opt out of the button with <html data-motion-button="off">, set its own idle with data-motion-idle="60" (seconds), or its
//    default mode with data-motion-default="on" (the reader's stored choice still wins)
// Modes: auto (default) = still after 30 s with no pointer, key, wheel, scroll or touch, or on a hidden tab; wakes on the next activity.
//        on = always runs (a hidden tab still stops; browsers do that anyway). off = still unless the page pokes it (its own ▶).
// Watching is activity: while a pageflow tour plays, or a video with sound plays, the page does not fall asleep under the viewer.
// Work is activity (Doug 2026-11-26: "'work' is activity; only when work has finished should the screen become idle aware"): a page calls
// MotionMode.working(key, true) when a job starts (a GPU run, a render) and (key, false) when it ends; the idle clock starts at the end.
// A page that wants the clock (pure-in-t reels) can use window.MotionMode: .live, .onChange(f), .poke(), .button().
// Note: a loop that reads performance.now() itself sees the slept time as one step on wake; most loops clamp dt.
(function () {
  'use strict';
  if (window.MotionMode) return;
  const MODES = ['auto', 'on', 'off'], KEY = 'motion-mode', de = document.documentElement;
  // the reader's stored choice wins; else the page's <html data-motion-default="on|auto|off"> ; else auto
  const dflt = () => (MODES.includes(de.dataset.motionDefault) ? de.dataset.motionDefault : 'auto');
  const read = () => { try { const m = JSON.parse(localStorage.getItem(KEY)); return MODES.includes(m) ? m : dflt(); } catch (e) { return dflt(); } };
  const idleMs = () => 1000 * (+new URLSearchParams(location.search).get('idle') || +de.dataset.motionIdle || 30);
  let mode = read(), last = performance.now(), poked = false, timer = 0, live = null, watching = false;
  const work = new Set();
  const subs = new Set(), buttons = new Set();
  const shown = () => document.visibilityState !== 'hidden';
  const compute = () => { if (!shown()) return false; if (mode === 'on' || watching || work.size) return true;
    const fresh = performance.now() - last < idleMs(); return mode === 'auto' ? fresh : poked && fresh; };
  function paint(b) { b.textContent = 'bgd: ' + mode + (live ? '' : ' · still');
    b.title = { auto: 'Background motion: auto. Still after ' + Math.round(idleMs() / 1000) + ' s without activity; wakes when you come back. Click: on',
      on: 'Background motion: on, always. Click: off', off: 'Background motion: off. Nothing moves unless you press play. Click: auto' }[mode];
    b.setAttribute('aria-label', b.title); b.dataset.mode = mode; b.dataset.live = live ? '1' : '0'; }
  function update() {
    clearTimeout(timer); const v = compute();
    if (v && mode !== 'on' && !watching && !work.size) timer = setTimeout(update, Math.max(50, idleMs() - (performance.now() - last)) + 20);
    if (v !== live) { live = v; if (!v) poked = false; apply(v); subs.forEach(f => { try { f(v); } catch (e) { console.error(e); } }); }
    buttons.forEach(paint);
  }
  const active = () => { last = performance.now(); if (!live) update(); else if (mode !== 'on') { clearTimeout(timer); timer = setTimeout(update, idleMs() + 20); } };
  const EV = ['pointermove', 'pointerdown', 'keydown', 'wheel', 'scroll', 'touchstart'];
  EV.forEach(e => addEventListener(e, active, { passive: true, capture: true }));
  document.addEventListener('visibilitychange', () => { if (shown()) last = performance.now(); update(); });
  addEventListener('storage', e => { if (e.key === KEY) { mode = read(); update(); } });
  // watching counts as being here: a pageflow tour playing, or a video with sound playing
  addEventListener('pageflow-state', e => { watching = !!(e.detail && e.detail.playing) || mediaOn(); last = performance.now(); update(); });
  const mediaOn = () => [...document.querySelectorAll('video,audio')].some(m => !m.paused && !m.muted && m.volume > 0);
  ['play', 'pause', 'ended', 'volumechange'].forEach(t => document.addEventListener(t, () => { watching = mediaOn(); last = performance.now(); update(); }, true));

  // ---- the gate: rAF callbacks wait while still
  const raw = window.requestAnimationFrame.bind(window), rawCancel = window.cancelAnimationFrame.bind(window);
  const held = new Map(); let hid = 0;
  window.requestAnimationFrame = function (cb) { if (live !== false) return raw(cb); const k = --hid; held.set(k, cb); return k; };
  window.cancelAnimationFrame = function (k) { if (k < 0) held.delete(k); else rawCancel(k); };
  const paused = new Set();
  function apply(v) {
    de.classList.toggle('motion-still', !v);
    if (v) { const cbs = [...held.values()]; held.clear(); cbs.forEach(cb => raw(cb));
      paused.forEach(m => { m.play().catch(() => {}); }); paused.clear(); }
    else document.querySelectorAll('video').forEach(m => { if (!m.paused && (m.muted || m.volume === 0)) { m.pause(); paused.add(m); } });
  }
  const css = document.createElement('style');
  css.textContent = 'html.motion-still *,html.motion-still *::before,html.motion-still *::after{animation-play-state:paused!important}' +
    '.motion-mode{position:fixed;right:10px;bottom:10px;z-index:2147483000;background:rgba(11,15,13,.85);color:#93a49a;border:1px solid #2a332e;' +
    'border-radius:999px;font:12px ui-monospace,monospace;padding:4px 10px;cursor:pointer;opacity:.75}.motion-mode:hover,.motion-mode:focus-visible{opacity:1}' +
    '.motion-mode[data-live="0"]{color:#e8b04a}@media print{.motion-mode{display:none}}';
  (document.head || de).appendChild(css);

  const api = window.MotionMode = {
    get mode() { return mode; }, get live() { return live; }, get idleMs() { return idleMs(); },
    set(m) { if (!MODES.includes(m)) return; mode = m; try { localStorage.setItem(KEY, JSON.stringify(m)); } catch (e) {} last = performance.now(); update(); },
    poke() { poked = true; last = performance.now(); update(); },
    working(key, on) { const had = work.has(key); if (on) work.add(key); else work.delete(key); if (had !== !!on) { last = performance.now(); update(); } },
    get work() { return [...work]; },
    onChange(f) { subs.add(f); return () => subs.delete(f); },
    button(el) { const b = el || document.createElement('button'); b.type = 'button'; b.className = ((b.className || '') + ' motion-mode').trim();
      b.addEventListener('click', ev => { ev.stopPropagation(); api.set(MODES[(MODES.indexOf(mode) + 1) % MODES.length]); });
      buttons.add(b); paint(b); return b; },
  };
  update();
  const addButton = () => { if (de.dataset.motionButton !== 'off' && !document.querySelector('.motion-mode')) document.body.appendChild(api.button()); };
  document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', addButton) : addButton();
})();

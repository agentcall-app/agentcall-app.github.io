/*! AgentCall — Paging scroll
 *  One deliberate move per wheel gesture / trackpad swipe / touch gesture,
 *  section stop to section stop. A wheel burst or trackpad momentum counts as
 *  one gesture: the pager moves once, then ignores the rest of the stream
 *  until it has been quiet for a moment. Replaces the ScrollTrigger snap
 *  (which only starts after scrolling has stopped and therefore fights the
 *  user).
 *
 *  Requires: gsap, Observer (same version as gsap.min.js).
 *  Active only at >= 900px wide, without prefers-reduced-motion, and without
 *  ?nosnap=1. Keyboard (Space, Shift+Space, PageUp/Down, arrows, Home, End),
 *  scrollbar drag and anchors keep working: the scrollbar is allowed, then
 *  settles on the nearest stop after 220 ms.
 *
 *  AgentPaging.init({ getStops: function () { return [y0, y1, ...]; } })
 */
(function () {
  'use strict';

  function init(opts) {
    var gsap = window.gsap, Observer = window.Observer;
    if (!gsap || !Observer || !opts || !opts.getStops) return null;
    if (/[?&]nosnap=1/.test(window.location.search)) return null;
    gsap.registerPlugin(Observer);

    var mq = window.matchMedia('(min-width: 900px) and (prefers-reduced-motion: no-preference)');
    var obs = null, tween = null, animating = false;
    var cooldownUntil = 0, holdUntil = 0;
    var settleTimer = 0, touchTimer = 0;
    var wheelAcc = 0, wheelLocked = false, wheelQuietTimer = 0;
    var touchLocked = false, suspended = false;

    var COOLDOWN = 110;              /* ms after a move before a new gesture */
    var TRACK_THRESHOLD = 42;        /* px of small deltas before a trackpad move */
    var NOTCH_MIN = 70;              /* px that identifies a mouse-wheel notch */
    var WHEEL_QUIET = 280;           /* silence that ends a wheel gesture */

    function stops() { var s = opts.getStops(); return (s && s.length) ? s : [0]; }
    function now() { return performance.now(); }
    function nearest(y, list) {
      var best = 0, d = Infinity;
      for (var i = 0; i < list.length; i++) { var k = Math.abs(list[i] - y); if (k < d) { d = k; best = i; } }
      return best;
    }

    function go(i) {
      if (suspended) return;
      var list = stops();
      i = Math.max(0, Math.min(list.length - 1, i));
      var y0 = window.scrollY, y1 = list[i];
      if (Math.abs(y1 - y0) < 2) return;   /* already at this stop */
      if (tween) tween.kill();
      animating = true;
      var dist = Math.abs(y1 - y0), vh = window.innerHeight;
      var dur = 0.55 + 0.25 * Math.min(1, dist / (1.5 * vh));   /* 0.55 s .. 0.8 s */
      var o = { y: y0 };
      tween = gsap.to(o, {
        y: y1, duration: dur, ease: 'power3.inOut', overwrite: true,
        onUpdate: function () { window.scrollTo(0, o.y); },
        onComplete: function () {
          window.scrollTo(0, y1);
          tween = null;
          animating = false;
          cooldownUntil = now() + COOLDOWN;
        }
      });
    }

    function wheelDir(e) {
      var unit = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? window.innerHeight : 1;
      return e.deltaY * unit;
    }

    function onWheel(e) {
      /* A too-tall FAQ answer needs free scrolling, not section jumps. */
      if (suspended) return;
      /* Leave browser zoom, horizontal wheel gestures, and form fields alone. */
      if (e.ctrlKey || e.metaKey || e.shiftKey) return;
      var t = e.target;
      if (t && t.closest && t.closest('input, textarea, select, [data-no-paging]')) return;
      if (t && (t.isContentEditable || (t.closest && t.closest('[contenteditable="true"]')))) return;

      var dy = wheelDir(e);
      if (!dy || Math.abs(dy) < 1) return;
      if (e.cancelable) e.preventDefault();

      var time = now();
      if (time < holdUntil) holdUntil = 0;   /* a new gesture wins over the anchor hold */

      /* Every event keeps the current gesture alive. A gesture earns at most
         one move, so a mouse burst or trackpad momentum cannot chain stops. */
      window.clearTimeout(wheelQuietTimer);
      wheelQuietTimer = window.setTimeout(function () {
        wheelLocked = false;
        wheelAcc = 0;
      }, WHEEL_QUIET);

      if (wheelLocked || animating) {
        wheelLocked = true;
        return;
      }

      var notch = e.deltaMode !== 0 ||
        Math.abs(dy) >= NOTCH_MIN ||
        (typeof e.wheelDeltaY === 'number' && Math.abs(e.wheelDeltaY) >= NOTCH_MIN);
      var dir = dy > 0 ? 1 : -1;

      if (notch) {
        wheelLocked = true;
        wheelAcc = 0;
        go(nearest(window.scrollY, stops()) + dir);
        return;
      }

      if (wheelAcc && (wheelAcc > 0) !== (dy > 0)) wheelAcc = 0;
      wheelAcc += dy;
      if (Math.abs(wheelAcc) >= TRACK_THRESHOLD) {
        wheelLocked = true;
        var trackDir = wheelAcc > 0 ? 1 : -1;
        wheelAcc = 0;
        go(nearest(window.scrollY, stops()) + trackDir);
      }
    }

    function touchStep(dir) {
      if (suspended) return;
      if (now() < holdUntil) holdUntil = 0;
      if (touchLocked || animating || now() < cooldownUntil) return;
      touchLocked = true;
      go(nearest(window.scrollY, stops()) + dir);
      window.clearTimeout(touchTimer);
      touchTimer = window.setTimeout(function () { touchLocked = false; }, 550);
    }

    function onKey(e) {
      if (suspended) return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      var t = e.target;
      if (t && (/^(INPUT|TEXTAREA|SELECT|BUTTON|SUMMARY)$/.test(t.tagName) || t.isContentEditable)) return;
      if (t && t.closest && t.closest('[role="button"]')) return;
      var k = e.key, to = null;
      if (k === 'ArrowDown' || k === 'PageDown' || (k === ' ' && !e.shiftKey)) to = nearest(window.scrollY, stops()) + 1;
      else if (k === 'ArrowUp' || k === 'PageUp' || (k === ' ' && e.shiftKey)) to = nearest(window.scrollY, stops()) - 1;
      else if (k === 'Home') to = 0;
      else if (k === 'End') to = stops().length - 1;
      if (to === null) return;
      e.preventDefault();
      holdUntil = 0;
      if (!animating) go(to);
    }

    function onScroll() {                 /* scrollbar drag, anchors, find-in-page */
      if (suspended || animating || now() < holdUntil) return;
      window.clearTimeout(settleTimer);
      settleTimer = window.setTimeout(function () {
        if (animating || now() < holdUntil) return;
        var list = stops(), i = nearest(window.scrollY, list);
        if (Math.abs(window.scrollY - list[i]) > 2) go(i);
      }, 220);
    }

    /* Stop a glide that is already running, e.g. when the reader opens a
       question or follows an anchor while the pager is mid-move. */
    function cancel() {
      if (tween) { tween.kill(); tween = null; }
      animating = false;
      cooldownUntil = now() + COOLDOWN;
    }

    /* Hand scrolling back to the browser while a too-tall answer is open. */
    function suspend() {
      suspended = true;
      cancel();
      window.clearTimeout(wheelQuietTimer);
      window.clearTimeout(touchTimer);
      window.clearTimeout(settleTimer);
      wheelLocked = false;
      wheelAcc = 0;
      touchLocked = false;
    }
    function resume() {
      if (!suspended) return;
      suspended = false;
      cooldownUntil = now() + COOLDOWN;
    }

    function enable() {
      if (obs) return;
      window.addEventListener('wheel', onWheel, { passive: false });
      obs = Observer.create({
        target: window, type: 'touch', tolerance: 8, preventDefault: true,
        ignore: 'input, textarea, select, [data-no-paging]',
        onUp: function () { touchStep(1); },
        onDown: function () { touchStep(-1); }
      });
      window.addEventListener('keydown', onKey);
      window.addEventListener('scroll', onScroll, { passive: true });
    }
    function disable() {
      window.removeEventListener('wheel', onWheel);
      if (obs) { obs.kill(); obs = null; }
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('scroll', onScroll);
      window.clearTimeout(settleTimer);
      window.clearTimeout(wheelQuietTimer);
      window.clearTimeout(touchTimer);
      if (tween) { tween.kill(); tween = null; }
      animating = false;
      suspended = false;
      wheelLocked = false;
      wheelAcc = 0;
    }
    function sync() { if (mq.matches) enable(); else disable(); }
    if (mq.addEventListener) mq.addEventListener('change', sync); else if (mq.addListener) mq.addListener(sync);
    sync();

    return {
      go: go,
      cancel: cancel,
      suspend: suspend,
      resume: resume,
      refresh: function () { },
      current: function () { return nearest(window.scrollY, stops()); },
      isAnimating: function () { return animating; },
      /* Hold off the scroll-settle snap while an anchor or deep link lands. */
      hold: function (ms) {
        holdUntil = now() + (ms || 1200);
        window.clearTimeout(settleTimer);
        return holdUntil;
      },
      destroy: disable
    };
  }

  window.AgentPaging = { init: init };
})();

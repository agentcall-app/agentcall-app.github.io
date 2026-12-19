/* AgentCall · Features
 *  The quiet-hours loop. It runs only while the card is in view, pauses off
 *  screen, and settles into a still final frame with reduced motion.
 */
(function () {
  'use strict';

  var doc = document;
  var gsap = window.gsap;
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (!gsap) return;
  if (window.MotionPathPlugin) gsap.registerPlugin(window.MotionPathPlugin);
  if (window.DrawSVGPlugin) gsap.registerPlugin(window.DrawSVGPlugin);

  function $(sel, root) { return (root || doc).querySelector(sel); }
  function $$(sel, root) { return Array.prototype.slice.call((root || doc).querySelectorAll(sel)); }
  function pad(n) { return (n < 10 ? '0' : '') + n; }

  /* Run a loop only while its host is on screen. */
  function loopify(host, api) {
    if (!host || !api) return;
    var visible = false;

    function start() {
      if (visible) return;
      visible = true;
      api.start();
    }
    function stop() {
      if (!visible) return;
      visible = false;
      api.stop();
    }

    if (window.IntersectionObserver) {
      new IntersectionObserver(function (entries) {
        if (entries[0].isIntersecting) start(); else stop();
      }, { threshold: 0.15 }).observe(host);
    } else {
      start();
    }

    doc.addEventListener('visibilitychange', function () {
      if (doc.hidden) stop();
      else start();
    });
  }

  /* ---------- 2 · Quiet hours ------------------------------------------ */

  function initNight() {
    var host = $('[data-night]');
    if (!host) return;
    var moon = $('[data-night-moon]', host);
    var trail = $('[data-night-trail]', host);
    var clock = $('[data-night-clock]', host);
    var pill = $('[data-night-pill]', host);
    if (!moon || !trail || !clock || !pill) return;

    var len = trail.getTotalLength();
    var startPoint = trail.getPointAtLength(0);
    var endPoint = trail.getPointAtLength(len);
    var state = { p: 0 };
    var hasPath = !!window.MotionPathPlugin;

    trail.style.strokeDasharray = len + ' ' + len;
    trail.style.strokeDashoffset = String(len);

    function render() {
      var p = state.p;
      host.style.setProperty('--n', String(Math.round(p * 1000) / 1000));
      trail.style.strokeDashoffset = String(len * (1 - p));

      var mins = Math.round((22 * 60 + p * 540) / 10) * 10 % 1440;
      clock.textContent = pad(Math.floor(mins / 60)) + ':' + pad(mins % 60);

      var dawn = Math.max(0, Math.min(1, (p - 0.82) / 0.18));
      pill.style.opacity = String(dawn);
      pill.style.visibility = dawn > 0.02 ? 'visible' : 'hidden';

      if (!hasPath) {
        var pt = trail.getPointAtLength(len * p);
        gsap.set(moon, { x: pt.x, y: pt.y });
      }
    }

    gsap.set(moon, { x: startPoint.x, y: startPoint.y });

    if (reduce) {
      state.p = 1;
      render();
      gsap.set(moon, { x: endPoint.x, y: endPoint.y });
      return;
    }

    var loop = gsap.timeline({ repeat: -1, paused: true, defaults: { ease: 'none' } });

    loop.to(state, { p: 1, duration: 11, ease: 'sine.inOut', onUpdate: render }, 0);
    if (hasPath) {
      loop.to(moon, { duration: 11, ease: 'sine.inOut', motionPath: { path: trail, start: 0, end: 1 } }, 0);
    }

    loop
      .to([moon, trail, clock, pill, $('.night__stars', host), $('.night__dawn', host)], {
        opacity: 0, duration: 0.5, ease: 'power1.inOut', overwrite: 'auto'
      }, '+=1.3')
      .call(function () {
        state.p = 0;
        render();
        gsap.set(moon, { x: startPoint.x, y: startPoint.y });
      })
      .to([moon, trail, clock, pill, $('.night__stars', host), $('.night__dawn', host)], {
        opacity: 1, duration: 0.6, ease: 'power1.out'
      });

    loopify(host, {
      start: function () { loop.play(); },
      stop: function () { loop.pause(); }
    });
  }

  function init() {
    initNight();
  }

  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', init);
  else init();
})();

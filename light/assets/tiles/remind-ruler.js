/*! AgentCall · Reminder ruler
 *  Ambient demo inspired by the 21st.dev sliding-ruler timer (MIT).
 *  Requires GSAP 3. The strip slides under a fixed marker; ticks left of the marker are lit,
 *  ticks to the right fade out. Loop: pick 5 -> 15 -> 60 -> back to 15, tap "Remind me",
 *  fast countdown to 00:00, "Claude is calling again" pill, reset.
 *
 *  Markup:
 *    <div class="rr" data-ruler>
 *      <div class="rr__window"><div class="rr__strip"></div><i class="rr__marker"></i></div>
 *      <div class="rr__row"><button class="rr__btn" type="button" tabindex="-1">Remind me</button>
 *        <div class="rr__digits" aria-hidden="true">15:00</div></div>
 *      <i class="rr__cursor" aria-hidden="true"></i>
 *      <div class="rr__call" aria-hidden="true">Claude is calling again</div>
 *    </div>
 */
(function () {
  'use strict';
  var MAX = 60;

  function pad(n) { return (n < 10 ? '0' : '') + n; }

  function init(host) {
    if (!host || !window.gsap) return null;
    var gsap = window.gsap;
    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var win = host.querySelector('.rr__window');
    var strip = host.querySelector('.rr__strip');
    var marker = host.querySelector('.rr__marker');
    var digits = host.querySelector('.rr__digits');
    var btn = host.querySelector('.rr__btn');
    var cursor = host.querySelector('.rr__cursor');
    var call = host.querySelector('.rr__call');
    if (!win || !strip || !digits || !btn) return null;

    var ripple = document.createElement('i');
    ripple.className = 'rr__ripple';
    btn.appendChild(ripple);

    var ticks = [], labels = [];
    for (var i = 0; i <= MAX; i++) {
      var t = document.createElement('i');
      t.className = 'rr__tick' + (i % 5 === 0 ? ' rr__tick--major' : '');
      strip.appendChild(t);
      ticks.push(t);
      if (i % 5 === 0) {
        var b = document.createElement('span');
        b.className = 'rr__tick-label';
        b.textContent = i;
        strip.appendChild(b);
        labels.push({ el: b, i: i });
      }
    }

    var S = { v: 15 }, gap = 10, markerX = 0, tl = null, visible = true;

    function measure() {
      var w = win.clientWidth;
      gap = w < 420 ? 8 : 10;
      markerX = Math.round(w * 0.38);
      marker.style.left = markerX + 'px';
      for (var i = 0; i <= MAX; i++) ticks[i].style.left = (i * gap) + 'px';
      for (var j = 0; j < labels.length; j++) labels[j].el.style.left = (labels[j].i * gap) + 'px';
      strip.style.width = (MAX * gap + 2) + 'px';
    }
    function render() {
      var v = S.v;
      strip.style.transform = 'translate3d(' + (markerX - v * gap) + 'px,0,0)';
      for (var i = 0; i <= MAX; i++) {
        var d = i - v, on = d <= 0.001;
        ticks[i].classList.toggle('is-on', on);
        ticks[i].style.opacity = on ? 1 : Math.max(0.12, 0.55 * (1 - d / 22));
      }
      var sec = Math.max(0, Math.round(v * 60));
      digits.textContent = pad(Math.floor(sec / 60)) + ':' + pad(sec % 60);
    }
    function rel(el) {
      var h = host.getBoundingClientRect(), r = el.getBoundingClientRect();
      return { x: r.left - h.left + r.width / 2, y: r.top - h.top + r.height / 2 };
    }

    function build() {
      if (tl) { tl.kill(); }
      measure();
      S.v = 15; render();
      btn.firstChild.nodeValue = 'Remind me';
      gsap.set(call, { autoAlpha: 0, y: 10, scale: 0.96 });
      gsap.set(cursor, { autoAlpha: 0 });
      if (reduce) return;

      var b = rel(btn), start = { x: b.x + 90, y: b.y + 70 };
      tl = gsap.timeline({ repeat: -1, repeatDelay: 0.6, paused: !visible, defaults: { ease: 'power3.inOut' } });
      tl.to(S, { v: 5, duration: 1.1, onUpdate: render }, 0.6)
        .to(S, { v: 15, duration: 1.0, onUpdate: render }, '+=0.7')
        .to(S, { v: 60, duration: 1.5, onUpdate: render }, '+=0.6')
        .to(S, { v: 15, duration: 1.2, ease: 'back.out(1.1)', onUpdate: render }, '+=0.6')
        /* ghost touch: x and y use different easings, so the path curves */
        .set(cursor, { x: start.x, y: start.y, scale: 1 }, '+=0.2')
        .to(cursor, { autoAlpha: 1, duration: 0.25 }, '<')
        .to(cursor, { x: b.x, duration: 0.8, ease: 'power2.out' }, '<')
        .to(cursor, { y: b.y, duration: 0.8, ease: 'power3.inOut' }, '<')
        .to(cursor, { scale: 0.8, duration: 0.12, yoyo: true, repeat: 1 })
        .to(btn, { scale: 0.96, duration: 0.12, yoyo: true, repeat: 1 }, '<')
        .fromTo(ripple, { scale: 0, opacity: 0.35 }, { scale: 2.6, opacity: 0, duration: 0.7, ease: 'power2.out' }, '<')
        .call(function () { btn.firstChild.nodeValue = 'Reminder set'; }, null, '<0.1')
        .to(cursor, { autoAlpha: 0, duration: 0.25 }, '+=0.1')
        /* accelerated countdown: the marker retracts as time runs out */
        .to(S, { v: 0, duration: 2.4, ease: 'power1.inOut', onUpdate: render }, '+=0.15')
        .to(call, { autoAlpha: 1, y: 0, scale: 1, duration: 0.5, ease: 'back.out(1.4)' })
        .to({}, { duration: 1.4 })
        .to(call, { autoAlpha: 0, y: 6, duration: 0.4, ease: 'power2.in' })
        .call(function () { btn.firstChild.nodeValue = 'Remind me'; })
        .to(S, { v: 15, duration: 0.9, onUpdate: render });
    }

    build();

    var io = window.IntersectionObserver ? new IntersectionObserver(function (e) {
      visible = e[0].isIntersecting;
      if (tl) tl.paused(!visible);
    }, { threshold: 0.2 }) : null;
    if (io) io.observe(host);
    var rt = null;
    var ro = window.ResizeObserver ? new ResizeObserver(function () {
      clearTimeout(rt); rt = setTimeout(build, 120);
    }) : null;
    if (ro) ro.observe(host);

    return { destroy: function () { if (tl) tl.kill(); if (io) io.disconnect(); if (ro) ro.disconnect(); } };
  }

  window.RemindRuler = { init: init };
  function auto() {
    Array.prototype.forEach.call(document.querySelectorAll('[data-ruler]'), function (h) { init(h); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', auto); else auto();
})();

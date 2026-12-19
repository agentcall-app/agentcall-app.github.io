/*! AgentCall · Beam hub
 *  Vanilla port of the 21st.dev "Animated Beam" component (MIT).
 *  Requires: GSAP 3 (global `gsap`). No React / Tailwind / framer-motion.
 *
 *  Markup contract (see MASTER_PROMPT.md §6):
 *    <div class="bh" data-beamhub>
 *      <svg class="bh-svg" aria-hidden="true"></svg>
 *      <div class="bh-node" data-node data-curve="-75" data-end-y="-10" style="left:14%;top:18%">…</div>
 *      <div class="bh-node bh-hub" data-hub style="left:50%;top:50%">…</div>
 *    </div>
 *  Every [data-node] gets a beam to [data-hub].
 *  data-curve   : curvature in px (negative bends the beam upward), default 0
 *  data-end-y   : y offset (px) of the beam end at the hub, default 0
 *  data-reverse : sweep direction flag (use on the right-hand nodes)
 */
(function () {
  'use strict';
  var NS = 'http://www.w3.org/2000/svg';
  var uid = 0;

  function svgEl(name, attrs) {
    var n = document.createElementNS(NS, name);
    for (var k in attrs) n.setAttribute(k, attrs[k]);
    return n;
  }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function num(v, d) { var n = parseFloat(v); return isNaN(n) ? d : n; }

  function init(host, opts) {
    if (!host || !window.gsap) return null;
    opts = opts || {};
    var gsap = window.gsap;
    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var C = {
      base: opts.baseColor || '#D9D9E0',
      from: opts.from || '#C9C0F7',
      to: opts.to || '#6B5BD6',
      width: opts.width || 2
    };
    var svg = host.querySelector('.bh-svg');
    var hub = host.querySelector('[data-hub]');
    var nodes = Array.prototype.slice.call(host.querySelectorAll('[data-node]'));
    if (!svg || !hub || !nodes.length) return null;

    var order = opts.order || [2, 5, 0, 3, 1, 4];
    var tweens = [];
    var story = null;
    var step = 0;
    var visible = true;

    /* ---------- build beams ---------- */
    var beams = nodes.map(function (node, i) {
      var id = 'bh-grad-' + (++uid);
      var g = svgEl('g', {});
      var base = svgEl('path', { fill: 'none', stroke: C.base, 'stroke-width': C.width, 'stroke-opacity': 0.7, 'stroke-linecap': 'round' });
      var lg = svgEl('linearGradient', { id: id, gradientUnits: 'userSpaceOnUse', x1: '0%', x2: '0%', y1: '0%', y2: '0%' });
      lg.appendChild(svgEl('stop', { offset: '0', 'stop-color': C.from, 'stop-opacity': 0 }));
      lg.appendChild(svgEl('stop', { offset: '0', 'stop-color': C.from }));
      lg.appendChild(svgEl('stop', { offset: '0.325', 'stop-color': C.to }));
      lg.appendChild(svgEl('stop', { offset: '1', 'stop-color': C.to, 'stop-opacity': 0 }));
      var sweep = svgEl('path', { fill: 'none', stroke: 'url(#' + id + ')', 'stroke-width': C.width, 'stroke-linecap': 'round' });
      var flare = svgEl('path', { fill: 'none', stroke: C.to, 'stroke-width': C.width + 1, 'stroke-linecap': 'round', opacity: 0 });
      var defs = svgEl('defs', {});
      defs.appendChild(lg);
      g.appendChild(base); g.appendChild(sweep); g.appendChild(flare); g.appendChild(defs);
      svg.appendChild(g);

      var ring = node.querySelector('.bh-ring');
      if (!ring) { ring = document.createElement('span'); ring.className = 'bh-ring'; node.appendChild(ring); }

      return {
        node: node, base: base, sweep: sweep, flare: flare, lg: lg, ring: ring,
        curve: num(node.getAttribute('data-curve'), 0),
        endY: num(node.getAttribute('data-end-y'), 0),
        reverse: node.hasAttribute('data-reverse'),
        len: 500, i: i
      };
    });
    var hubRing = hub.querySelector('.bh-ring');
    if (!hubRing) { hubRing = document.createElement('span'); hubRing.className = 'bh-ring'; hub.appendChild(hubRing); }

    /* ---------- geometry (recomputed on resize, same maths as the original) ---------- */
    function center(el, hr) {
      var r = el.getBoundingClientRect();
      return { x: r.left - hr.left + r.width / 2, y: r.top - hr.top + r.height / 2 };
    }
    function layout() {
      var hr = host.getBoundingClientRect();
      svg.setAttribute('width', hr.width);
      svg.setAttribute('height', hr.height);
      svg.setAttribute('viewBox', '0 0 ' + hr.width + ' ' + hr.height);
      var h = center(hub, hr);
      beams.forEach(function (b) {
        var s = center(b.node, hr);
        var ey = h.y + b.endY;
        var cy = s.y - b.curve;
        var d = 'M ' + s.x + ',' + s.y + ' Q ' + ((s.x + h.x) / 2) + ',' + cy + ' ' + h.x + ',' + ey;
        b.base.setAttribute('d', d);
        b.sweep.setAttribute('d', d);
        b.flare.setAttribute('d', d);
        b.len = b.base.getTotalLength ? b.base.getTotalLength() : 500;
      });
    }

    function setGrad(b, t) {
      var x1 = b.reverse ? lerp(90, -10, t) : lerp(10, 110, t);
      var x2 = b.reverse ? lerp(100, 0, t) : lerp(0, 100, t);
      b.lg.setAttribute('x1', x1 + '%');
      b.lg.setAttribute('x2', x2 + '%');
    }

    layout();

    /* ---------- reduced motion: one static composition ---------- */
    if (reduce) {
      beams.forEach(function (b) { setGrad(b, 0.45); });
      var ro0 = window.ResizeObserver ? new ResizeObserver(layout) : null;
      if (ro0) ro0.observe(host);
      return { refresh: layout, destroy: function () { if (ro0) ro0.disconnect(); } };
    }

    /* ---------- ambient sweeps ---------- */
    beams.forEach(function (b, i) {
      var s = { t: 0 };
      setGrad(b, 0);
      tweens.push(gsap.to(s, {
        t: 1, duration: 4.2 + ((i * 0.55) % 2.8), delay: i * 0.35,
        ease: 'expo.out', repeat: -1,
        onUpdate: function () { setGrad(b, s.t); }
      }));
    });

    /* ---------- story layer: one agent calls the hub ---------- */
    function ripple(el) {
      gsap.fromTo(el, { scale: 1, opacity: 0.55 }, { scale: 2.1, opacity: 0, duration: 1.1, ease: 'power2.out', overwrite: true });
    }
    function call(index) {
      var b = beams[index % beams.length];
      var dash = b.len * 0.22;
      b.flare.setAttribute('stroke-dasharray', dash + ' ' + (b.len * 2));
      ripple(b.ring);
      gsap.fromTo(b.flare,
        { attr: { 'stroke-dashoffset': dash }, opacity: 1 },
        {
          attr: { 'stroke-dashoffset': -b.len }, duration: 0.95, ease: 'power2.inOut',
          onComplete: function () { gsap.set(b.flare, { opacity: 0 }); ripple(hubRing); }
        });
    }
    function tick() {
      call(order[step++ % order.length]);
      story.restart(true);
    }
    story = gsap.delayedCall(1.2, tick);

    /* ---------- visibility: pause everything offscreen ---------- */
    function setVisible(v) {
      visible = v;
      tweens.forEach(function (t) { t.paused(!v); });
      if (story) story.paused(!v);
    }
    var io = window.IntersectionObserver ? new IntersectionObserver(function (e) {
      setVisible(e[0].isIntersecting);
    }, { threshold: 0.1 }) : null;
    if (io) io.observe(host);

    var rt = null;
    var ro = window.ResizeObserver ? new ResizeObserver(function () {
      clearTimeout(rt); rt = setTimeout(layout, 60);
    }) : null;
    if (ro) ro.observe(host);

    return {
      refresh: layout,
      destroy: function () {
        tweens.forEach(function (t) { t.kill(); });
        if (story) story.kill();
        if (io) io.disconnect();
        if (ro) ro.disconnect();
      }
    };
  }

  window.AgentBeams = { init: init };
  function auto() {
    Array.prototype.forEach.call(document.querySelectorAll('[data-beamhub]'), function (h) { init(h); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', auto); else auto();
})();

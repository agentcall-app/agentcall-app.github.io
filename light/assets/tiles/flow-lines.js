/*! AgentCall · Flow lines v2 (canvas)
 *  Vanilla port of the 21st.dev "Floating Paths Background" (MIT).
 *  v2 draws on a <canvas> instead of animating 36 SVG paths: no DOM attribute writes, no SVG repaint,
 *  much cheaper while the page scrolls. Same 36-path generator and the same pathLength / pathOffset /
 *  opacity keyframes (20-30 s per path). Several layers can be used (see data attributes).
 *
 *  <div class="flow flow--a" data-flow-lines aria-hidden="true"></div>
 *
 *  data-mirror="1"         1 = flows top-right -> bottom-left (mirrored), 0 = top-left -> bottom-right
 *  data-position="-1"      original `position` prop (-1 gentle sweep, 1 steeper)
 *  data-count="36"         number of paths
 *  data-max-alpha="0.12"   stroke alpha of the last path (first is 0.03); drawn alpha is that x opacity keyframe (0.3-0.6)
 *  data-width-scale="0.6"  multiplies the original widths (0.5 + i*0.03)
 *  data-accent-every="9"   every Nth path in the accent colour (0 = never)
 *  data-shift-y="0"        vertical shift as a fraction of the host height (negative = up)
 *  data-fit="slice"        slice | meet (how the 696x316 viewBox fills the host)
 *  data-fps="30"           frame cap
 */
(function () {
  'use strict';
  var NS = 'http://www.w3.org/2000/svg', VBW = 696, VBH = 316;
  var INK = 'rgba(14,14,14,', ACCENT = 'rgba(107,91,214,';
  var scrollAt = 0;
  window.addEventListener('scroll', function () { scrollAt = performance.now(); }, { passive: true });

  function num(host, name, d) { var v = parseFloat(host.getAttribute(name)); return isNaN(v) ? d : v; }

  function pathLength(d) {
    var s = document.createElementNS(NS, 'svg'), p = document.createElementNS(NS, 'path');
    p.setAttribute('d', d); s.appendChild(p);
    s.style.cssText = 'position:absolute;width:0;height:0;visibility:hidden;pointer-events:none';
    document.body.appendChild(s);
    var L = 1000;
    try { L = p.getTotalLength(); } catch (e) {}
    document.body.removeChild(s);
    return L;
  }

  function init(host) {
    var position = num(host, 'data-position', -1);
    var count = parseInt(host.getAttribute('data-count'), 10) || 36;
    var maxAlpha = num(host, 'data-max-alpha', 0.12);
    var widthScale = num(host, 'data-width-scale', 0.6);
    var accentEvery = parseInt(host.getAttribute('data-accent-every'), 10); if (isNaN(accentEvery)) accentEvery = 9;
    var shiftY = num(host, 'data-shift-y', 0);
    var mirror = host.getAttribute('data-mirror') !== '0';
    var fit = host.getAttribute('data-fit') || 'slice';
    var frameMs = 1000 / num(host, 'data-fps', 30);
    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    var canvas = document.createElement('canvas');
    canvas.style.cssText = 'position:absolute;left:0;top:0;width:100%;height:100%;display:block';
    host.appendChild(canvas);
    var ctx = canvas.getContext && canvas.getContext('2d');
    if (!ctx || typeof Path2D === 'undefined') return null;

    var items = [];
    for (var i = 0; i < count; i++) {
      var a = 380 - i * 5 * position;
      var d = 'M-' + a + ' -' + (189 + i * 6) +
        'C-' + a + ' -' + (189 + i * 6) + ' -' + (312 - i * 5 * position) + ' ' + (216 - i * 6) + ' ' + (152 - i * 5 * position) + ' ' + (343 - i * 6) +
        'C' + (616 - i * 5 * position) + ' ' + (470 - i * 6) + ' ' + (684 - i * 5 * position) + ' ' + (875 - i * 6) + ' ' + (684 - i * 5 * position) + ' ' + (875 - i * 6);
      items.push({
        path: new Path2D(d), L: pathLength(d),
        w: (0.5 + i * 0.03) * widthScale,
        a: 0.03 + (maxAlpha - 0.03) * (i / Math.max(1, count - 1)),
        accent: !!accentEvery && i % accentEvery === accentEvery - 1,
        dur: 20 + ((i * 7919) % 100) / 10,
        phase: ((i * 0.137) % 1) * 20
      });
    }

    var cw = 1, ch = 1, tNow = 7;
    function resize() {
      var r = host.getBoundingClientRect(), dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      cw = Math.max(1, Math.round(r.width * dpr)); ch = Math.max(1, Math.round(r.height * dpr));
      canvas.width = cw; canvas.height = ch;
      draw(tNow);
    }
    function draw(t) {
      tNow = t;
      var s = fit === 'meet' ? Math.min(cw / VBW, ch / VBH) : Math.max(cw / VBW, ch / VBH);
      var ox = (cw - VBW * s) / 2, oy = (ch - VBH * s) / 2 + shiftY * ch;
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, cw, ch);
      if (mirror) ctx.setTransform(-s, 0, 0, s, cw - ox, oy); else ctx.setTransform(s, 0, 0, s, ox, oy);
      for (var k = 0; k < items.length; k++) {
        var it = items[k], ph = ((t + it.phase) / it.dur) % 1;
        var len = 0.3 + 0.7 * ph, off = 1 - Math.abs(2 * ph - 1), op = 0.3 + 0.3 * off;
        ctx.lineWidth = it.w;
        ctx.strokeStyle = (it.accent ? ACCENT : INK) + (it.a * op).toFixed(4) + ')';
        ctx.setLineDash([len * it.L, it.L * 2]);
        ctx.lineDashOffset = -off * it.L;
        ctx.stroke(it.path);
      }
    }

    resize();
    var ro = window.ResizeObserver ? new ResizeObserver(function () { resize(); }) : null;
    if (ro) ro.observe(host);
    if (reduce) return { destroy: function () { if (ro) ro.disconnect(); } };

    var raf = 0, visible = true, t0 = performance.now(), last = 0;
    function loop(now) {
      raf = 0;
      if (!visible || document.hidden) return;
      /* decorative: skip frames while the page is scrolling so scroll never competes with it */
      if (now - last >= frameMs && now - scrollAt > 140) { last = now; draw((now - t0) / 1000 + 7); }
      raf = requestAnimationFrame(loop);
    }
    function start() { if (!raf) raf = requestAnimationFrame(loop); }
    function stop() { if (raf) { cancelAnimationFrame(raf); raf = 0; } }
    var io = window.IntersectionObserver ? new IntersectionObserver(function (e) {
      visible = e[0].isIntersecting; if (visible) start(); else stop();
    }, { threshold: 0 }) : null;
    if (io) io.observe(host);
    document.addEventListener('visibilitychange', function () { if (!document.hidden && visible) start(); });
    start();
    return { destroy: function () { stop(); if (io) io.disconnect(); if (ro) ro.disconnect(); } };
  }

  window.FlowLines = { init: init };
  function auto() { Array.prototype.forEach.call(document.querySelectorAll('[data-flow-lines]'), init); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', auto); else auto();
})();

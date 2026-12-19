/* AgentCall · enhancement layer
   Atmosphere, scroll progress, spotlight, magnetic buttons, start mark.
   Self-contained; uses the vendored GSAP when present. No layout reads in
   animation loops. Obeys the motion toggle and prefers-reduced-motion. */
(function () {
  "use strict";

  var doc = document;
  var root = doc.documentElement;
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
  var fine = window.matchMedia("(hover: hover) and (pointer: fine)");
  var toggle = doc.querySelector("[data-motion-toggle]");
  var hasGsap = !!window.gsap;
  var paused = false;
  var changeHandlers = [];

  function readPaused() {
    paused = !!(toggle && toggle.getAttribute("aria-pressed") === "true");
  }
  function isStill() { return reduce.matches || paused; }
  function onChange(fn) { changeHandlers.push(fn); }
  function notify() {
    for (var i = 0; i < changeHandlers.length; i++) changeHandlers[i]();
  }

  readPaused();
  root.classList.toggle("is-motion-paused", paused);
  root.classList.toggle("fx-still", reduce.matches);

  if (toggle && "MutationObserver" in window) {
    new MutationObserver(function () {
      var before = paused;
      readPaused();
      root.classList.toggle("is-motion-paused", paused);
      if (before !== paused) notify();
    }).observe(toggle, { attributes: true, attributeFilter: ["aria-pressed"] });
  }
  function onReduceChange() {
    root.classList.toggle("fx-still", reduce.matches);
    notify();
  }
  if (reduce.addEventListener) reduce.addEventListener("change", onReduceChange);
  else if (reduce.addListener) reduce.addListener(onReduceChange);

  /* 1 · Atmosphere: drifting blobs, pointer light, paper grain */

  function initAtmosphere() {
    if (doc.querySelector(".fx-bg")) return;
    var bg = doc.createElement("div");
    bg.className = "fx-bg";
    bg.setAttribute("aria-hidden", "true");
    bg.innerHTML =
      '<span class="fx-blob fx-blob--a"></span>' +
      '<span class="fx-blob fx-blob--b"></span>' +
      '<span class="fx-blob fx-blob--c"></span>' +
      '<span class="fx-light"></span>' +
      '<span class="fx-grain"></span>';
    doc.body.insertBefore(bg, doc.body.firstChild);
    var light = bg.querySelector(".fx-light");
    var queued = false, tx = -9999, ty = -9999;

    function paintPointer() {
      queued = false;
      if (tx < -9000) {
        light.classList.remove("is-on");
        return;
      }
      light.style.transform = "translate3d(" + tx + "px," + ty + "px,0)";
      light.classList.add("is-on");
    }
    function queuePointer() {
      if (!queued) { queued = true; window.requestAnimationFrame(paintPointer); }
    }

    if (fine.matches) {
      doc.addEventListener("pointermove", function (e) {
        if (e.pointerType && e.pointerType !== "mouse" && e.pointerType !== "pen") return;
        if (isStill()) return;
        /* Keep the start-card logo area clean: no pointer light behind it. */
        if (e.target && e.target.closest && e.target.closest(".start__card")) {
          tx = -9999; ty = -9999;
          queuePointer();
          return;
        }
        tx = e.clientX; ty = e.clientY;
        queuePointer();
      }, { passive: true });
      doc.addEventListener("pointerleave", function () {
        tx = -9999; ty = -9999;
        queuePointer();
      });
    }
    onChange(function () {
      if (isStill()) {
        tx = -9999; ty = -9999;
        paintPointer();
      }
    });
    paintPointer();
  }

  /* 2 · Scroll progress bar */

  function initProgress() {
    if (doc.querySelector(".fx-progress")) return;
    var bar = doc.createElement("div");
    bar.className = "fx-progress";
    bar.setAttribute("aria-hidden", "true");
    bar.innerHTML = "<i></i>";
    doc.body.appendChild(bar);
    var fill = bar.firstChild;
    var queued = false;
    function paint() {
      queued = false;
      var max = doc.documentElement.scrollHeight - window.innerHeight;
      var p = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      fill.style.transform = "scaleX(" + p.toFixed(4) + ")";
    }
    function queue() {
      if (!queued) { queued = true; window.requestAnimationFrame(paint); }
    }
    window.addEventListener("scroll", queue, { passive: true });
    window.addEventListener("resize", queue);
    paint();
  }

  /* 3 · Card spotlight (pointer only, transform-free) */

  function initSpotlights() {
    if (!fine.matches) return;
    var cards = doc.querySelectorAll(".tile");
    Array.prototype.forEach.call(cards, function (card) {
      card.classList.add("fx-spot");
      var rect = null, queued = false, mx = 0, my = 0;
      function paint() {
        queued = false;
        if (!rect) return;
        card.style.setProperty("--fx-mx", (mx - rect.left).toFixed(1) + "px");
        card.style.setProperty("--fx-my", (my - rect.top).toFixed(1) + "px");
      }
      function queue() {
        if (!queued) { queued = true; window.requestAnimationFrame(paint); }
      }
      card.addEventListener("pointerenter", function (e) {
        if (e.pointerType && e.pointerType !== "mouse" && e.pointerType !== "pen") return;
        rect = card.getBoundingClientRect();
        mx = e.clientX; my = e.clientY;
        card.classList.add("is-lit");
        queue();
      }, { passive: true });
      card.addEventListener("pointermove", function (e) {
        if (!rect) return;
        mx = e.clientX; my = e.clientY;
        queue();
      }, { passive: true });
      card.addEventListener("pointerleave", function () {
        card.classList.remove("is-lit");
        rect = null;
      });
      window.addEventListener("scroll", function () {
        if (rect) rect = card.getBoundingClientRect();
      }, { passive: true });
      window.addEventListener("resize", function () {
        if (card.classList.contains("is-lit")) rect = card.getBoundingClientRect();
      });
    });
  }

  /* 4 · Magnetic primary buttons */

  function initMagnets() {
    if (!fine.matches || !hasGsap) return;
    var els = doc.querySelectorAll(".button--primary");
    Array.prototype.forEach.call(els, function (el) {
      var qx = gsap.quickTo(el, "x", { duration: 0.4, ease: "power3.out" });
      var qy = gsap.quickTo(el, "y", { duration: 0.4, ease: "power3.out" });
      el.classList.add("fx-magnet");
      el.addEventListener("pointermove", function (e) {
        if (e.pointerType && e.pointerType !== "mouse" && e.pointerType !== "pen") return;
        if (isStill()) return;
        var r = el.getBoundingClientRect();
        var nx = (e.clientX - (r.left + r.width / 2)) / (r.width / 2);
        var ny = (e.clientY - (r.top + r.height / 2)) / (r.height / 2);
        qx(Math.max(-1, Math.min(1, nx)) * 3);
        qy(Math.max(-1, Math.min(1, ny)) * 2);
      });
      el.addEventListener("pointerleave", function () { qx(0); qy(0); });
    });
  }

  /* 5 · Start card · AgentCall mark
     4 animatable parts inside the original #i-logo geometry and transform:
     two swooshes (paths) and two violet dots (circles). */

  function initStartMark() {
    var card = doc.querySelector(".start__card");
    var mark = doc.querySelector("[data-start-mark]");
    if (!card || !mark) return;
    var svg = mark.querySelector("[data-start-svg]");
    var pathA = mark.querySelector('[data-sm-path="a"]');
    var pathB = mark.querySelector('[data-sm-path="b"]');
    var dotA = mark.querySelector('[data-sm-dot="a"]');
    var dotB = mark.querySelector('[data-sm-dot="b"]');
    if (!svg || !pathA || !pathB || !dotA || !dotB) return;
    var parts = [pathA, pathB, dotA, dotB];

    /* Dot centres in the 1024 viewBox, after the symbol's own transform. */
    var DOT_A = { x: 796.5, y: 315.9 };
    var DOT_B = { x: 225.0, y: 687.0 };
    var MID = { x: 510.77, y: 501.48 };

    var cardRect = null, markRect = null, inside = false;
    var assembled = !hasGsap || isStill();
    var answering = false;
    var answerTl = null, answerDelay = null, animTl = null;
    var quick = null;

    function q(prop, target, dur, ease) {
      return gsap.quickTo(target, prop, { duration: dur, ease: ease });
    }

    function settleStatic() {
      if (answerDelay) { answerDelay.kill(); answerDelay = null; }
      if (answerTl) { answerTl.kill(); answerTl = null; }
      if (animTl) { animTl.kill(); animTl = null; }
      answering = false;
      assembled = true;
      if (hasGsap) {
        gsap.killTweensOf(parts);
        gsap.killTweensOf(svg);
        gsap.set(parts, { clearProps: "transform,opacity,visibility" });
        gsap.set(svg, { clearProps: "transform" });
      }
    }

    function measure() {
      cardRect = card.getBoundingClientRect();
      markRect = svg.getBoundingClientRect();
    }

    function pull(px, py, cx, cy) {
      var R = 170, MAX = 40;
      var dx = px - cx, dy = py - cy;
      var d = Math.sqrt(dx * dx + dy * dy);
      if (d >= R || d < 0.001) return { x: 0, y: 0 };
      var f = (1 - d / R) * MAX;
      return { x: (dx / d) * f, y: (dy / d) * f };
    }

    function answer() {
      if (isStill() || answering || !assembled || !hasGsap) return;
      answering = true;
      gsap.killTweensOf(parts);
      gsap.killTweensOf(svg);
      var s = (markRect ? markRect.width : 300) / 1024;
      var dx = (MID.x - DOT_A.x) * s;
      var dy = (MID.y - DOT_A.y) * s;
      answerTl = gsap.timeline();
      answerTl
        .to(dotA, { x: dx, y: dy, duration: 0.42, ease: "power3.inOut", overwrite: "auto" }, 0)
        .to(dotB, { x: -dx, y: -dy, duration: 0.42, ease: "power3.inOut", overwrite: "auto" }, 0)
        .to([pathA, pathB], { x: 0, y: 0, duration: 0.3, ease: "power2.out" }, 0.42);
      answerDelay = gsap.delayedCall(1.02, function () {
        answerDelay = null;
        if (!hasGsap) return;
        gsap.to(parts, {
          x: 0, y: 0, duration: 0.85, ease: "elastic.out(1, 0.5)", overwrite: "auto",
          onComplete: function () {
            answering = false;
            answerTl = null;
            if (hasGsap) {
              gsap.set(svg, { rotationX: 0, rotationY: 0, transformPerspective: 900, transformOrigin: "50% 50%" });
            }
          }
        });
      });
    }

    card.addEventListener("pointerdown", function (e) {
      if (e.button !== undefined && e.button !== 0) return;
      if (e.target && e.target.closest && e.target.closest("a, button, input, textarea, select, summary, label")) return;
      answer();
    });

    /* Parallax tilt and magnetic dots on pointer move (mouse/pen). */
    if (fine.matches) {
      card.addEventListener("pointerenter", function (e) {
        if (e.pointerType && e.pointerType !== "mouse" && e.pointerType !== "pen") return;
        inside = true;
        measure();
      });
      card.addEventListener("pointermove", function (e) {
        if (!fine.matches || !inside || isStill() || answering || !assembled || !quick) return;
        if (!cardRect || !markRect) measure();
        if (!cardRect || !markRect) return;
        var nx = ((e.clientX - cardRect.left) / cardRect.width - 0.5) * 2;
        var ny = ((e.clientY - cardRect.top) / cardRect.height - 0.5) * 2;
        nx = Math.max(-1, Math.min(1, nx));
        ny = Math.max(-1, Math.min(1, ny));
        quick.tiltX(-ny * 5.5);
        quick.tiltY(nx * 7);
        quick.paX(nx * 9); quick.paY(ny * 7);
        quick.pbX(nx * 9); quick.pbY(ny * 7);
        var cA = { x: markRect.left + markRect.width * (DOT_A.x / 1024), y: markRect.top + markRect.height * (DOT_A.y / 1024) };
        var cB = { x: markRect.left + markRect.width * (DOT_B.x / 1024), y: markRect.top + markRect.height * (DOT_B.y / 1024) };
        var mA = pull(e.clientX, e.clientY, cA.x, cA.y);
        var mB = pull(e.clientX, e.clientY, cB.x, cB.y);
        quick.daX(nx * 16 + mA.x); quick.daY(ny * 13 + mA.y);
        quick.dbX(nx * 16 + mB.x); quick.dbY(ny * 13 + mB.y);
      }, { passive: true });
      card.addEventListener("pointerleave", function () {
        inside = false;
        if (!quick || answering || isStill()) return;
        quick.tiltX(0); quick.tiltY(0);
        quick.paX(0); quick.paY(0); quick.pbX(0); quick.pbY(0);
        if (hasGsap) {
          gsap.to([dotA, dotB], { x: 0, y: 0, duration: 0.9, ease: "elastic.out(1, 0.5)", overwrite: "auto" });
        }
      });
    }

    window.addEventListener("resize", function () {
      if (inside) measure();
    });
    window.addEventListener("scroll", function () {
      if (inside) measure();
    }, { passive: true });

    onChange(function () {
      if (isStill()) settleStatic();
      else if (hasGsap) gsap.set(svg, { transformPerspective: 900, transformOrigin: "50% 50%" });
    });

    if (!hasGsap || !window.ScrollTrigger) {
      assembled = true;
      return;
    }

    gsap.set(parts, { transformOrigin: "50% 50%" });

    quick = {
      tiltX: q("rotationX", svg, 0.55, "power2.out"),
      tiltY: q("rotationY", svg, 0.55, "power2.out"),
      paX: q("x", pathA, 0.55, "power3.out"),
      paY: q("y", pathA, 0.55, "power3.out"),
      pbX: q("x", pathB, 0.55, "power3.out"),
      pbY: q("y", pathB, 0.55, "power3.out"),
      daX: q("x", dotA, 0.45, "power3.out"),
      daY: q("y", dotA, 0.45, "power3.out"),
      dbX: q("x", dotB, 0.45, "power3.out"),
      dbY: q("y", dotB, 0.45, "power3.out")
    };

    if (isStill()) {
      assembled = true;
      return;
    }

    gsap.set(svg, { transformPerspective: 900, transformOrigin: "50% 50%" });

    /* Scroll-in: the four parts assemble once when the card is reached. */
    gsap.set(pathA, { x: -72, y: -44, rotation: -14, autoAlpha: 0 });
    gsap.set(pathB, { x: 76, y: 52, rotation: 12, autoAlpha: 0 });
    gsap.set(dotA, { x: 64, y: -58, scale: 0.2, autoAlpha: 0 });
    gsap.set(dotB, { x: -70, y: 56, scale: 0.2, autoAlpha: 0 });
    assembled = false;
    ScrollTrigger.create({
      trigger: "#start",
      start: "top 78%",
      once: true,
      onEnter: function () {
        if (isStill()) { settleStatic(); return; }
        animTl = gsap.to(parts, {
          x: 0, y: 0, rotation: 0, scale: 1, autoAlpha: 1,
          duration: 1.05, ease: "expo.out", stagger: 0.08,
          onComplete: function () { assembled = true; animTl = null; }
        });
      }
    });
  }

  initAtmosphere();
  initProgress();
  initSpotlights();
  initMagnets();
  initStartMark();
})();

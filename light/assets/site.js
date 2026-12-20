(function () {
  "use strict";

  var doc = document;
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
  var hasGsap = !!window.gsap;
  var hasST = !!window.ScrollTrigger;

  if (hasGsap && hasST) gsap.registerPlugin(ScrollTrigger);

  var frames = Array.prototype.slice.call(doc.querySelectorAll(".device__ui"));

  /* A deferred script can run after a same-origin iframe has already loaded,
     so check the frame document itself instead of relying on the load event
     or the parent's readyState. */
  function frameReady(frame) {
    if (!frame || !frame.getAttribute("src")) return false;
    try {
      var inner = frame.contentDocument;
      return Boolean(inner && inner.readyState === "complete" && inner.location.href !== "about:blank");
    } catch (err) {
      return false;
    }
  }

  frames.forEach(function (frame) {
    frame.addEventListener("load", function () {
      /* A frame without src loads about:blank first; only the real document
         counts as ready, or queued postMessage calls go nowhere. */
      if (frameReady(frame)) frame.dataset.ready = "1";
    });
    if (frameReady(frame)) frame.dataset.ready = "1";
    /* Under file:// contentDocument is blocked; ask an already loaded frame
       to announce itself instead. */
    if (frame.getAttribute("src") && frame.contentWindow) {
      try { frame.contentWindow.postMessage({ source: "agentcall-site", cmd: "ping" }, "*"); } catch (err) {}
    }
  });

  /* The incoming screen announces when it can take commands (load, and in
     answer to a ping). This works under file:// where contentDocument does not. */
  window.addEventListener("message", function (event) {
    var data = event.data;
    if (!data || data.source !== "agentcall-incoming" || data.event !== "ready") return;
    frames.forEach(function (frame) {
      if (frame.contentWindow === event.source) frame.dataset.ready = "1";
    });
  });

  function send(frame, cmd, arg) {
    if (!frame) return;
    var message = { source: "agentcall-site", cmd: cmd };
    if (arg !== undefined) message.id = arg;
    var post = function () {
      if (!frame.contentWindow) return;
      frame.contentWindow.postMessage(message, "*");
    };
    if (frame.dataset.ready || frameReady(frame)) post();
    else frame.addEventListener("load", post, { once: true });
  }

  function setStage(device, stage) {
    if (!device) return;
    var ongoing = stage === "ongoing";
    device.classList.toggle("is-ongoing", ongoing);
    device.classList.toggle("is-incoming", !ongoing);
    /* The ongoing phone is interactive, so it leaves the aria-hidden shell;
       the incoming frame (tabindex -1) is hidden from assistive tech then. */
    if (ongoing) device.removeAttribute("aria-hidden");
    else device.setAttribute("aria-hidden", "true");
    var inc = device.querySelector(".device__ui--incoming");
    if (inc) {
      if (ongoing) inc.setAttribute("aria-hidden", "true");
      else inc.removeAttribute("aria-hidden");
    }
    /* Keep the inactive in-document phone out of the tab order and a11y
       tree while its shell is aria-hidden. */
    var host = device.querySelector(".device__ui--ongoing");
    if (host) host.toggleAttribute("inert", !ongoing);
  }

  /* Fit the fixed 380 x 800 device into its slot, scaling only the whole unit. */
  var fits = Array.prototype.slice.call(doc.querySelectorAll(".device-fit"));
  function fitDevices() {
    var navEl = doc.querySelector("[data-nav]");
    var navH = navEl ? navEl.offsetHeight : 0;
    var byViewport = (window.innerHeight - navH - 64) / 800;
    fits.forEach(function (fit) {
      var slot = fit.querySelector(".device-slot");
      if (!slot) return;
      var s = Math.min(
        1,
        byViewport,
        fit.clientWidth / 380,
        fit.clientHeight > 0 ? fit.clientHeight / 800 : 1
      );
      if (!isFinite(s) || s <= 0) return;
      slot.style.setProperty("--s", String(Math.round(s * 10000) / 10000));
    });
  }
  fitDevices();
  if ("ResizeObserver" in window) {
    var fitObserver = new ResizeObserver(fitDevices);
    fits.forEach(function (fit) { fitObserver.observe(fit); });
  } else {
    window.addEventListener("resize", fitDevices);
  }

  /* Nav hairline ------------------------------------------------------ */

  var nav = doc.querySelector("[data-nav]");
  function onNavScroll() {
    if (!nav) return;
    nav.classList.toggle("is-scrolled", window.scrollY > 80);
  }
  window.addEventListener("scroll", onNavScroll, { passive: true });
  onNavScroll();

  /* Mobile section menu ------------------------------------------------ */

  var navMenu = doc.querySelector("[data-nav-menu]");
  var navSheet = doc.querySelector("[data-nav-sheet]");
  var navBrand = doc.querySelector(".nav__brand");
  var navCta = doc.querySelector(".nav__cta");
  var pageMain = doc.getElementById("main");
  var pageFooter = doc.querySelector(".footer");
  var navMQ = window.matchMedia("(max-width: 760px)");
  var navOpen = false;

  /* The intro covers the page for two seconds. Keep the page behind it out
     of the tab order until the doors finish or the visitor dismisses it. */
  var introRoot = doc.documentElement;
  var introTargets = [
    doc.querySelector(".skip-link"),
    doc.querySelector(".nav"),
    pageMain,
    pageFooter
  ].filter(Boolean);

  function introIsOpen() {
    return introRoot.classList.contains("intro-open");
  }
  var introOpenState = introIsOpen();

  function syncIntroInert() {
    var introOpen = introIsOpen();
    introTargets.forEach(function (el) {
      if (introOpen) {
        el.setAttribute("inert", "");
        return;
      }
      if (navOpen && (el === pageMain || el === pageFooter)) return;
      el.removeAttribute("inert");
    });
  }

  function syncIntroLifecycle() {
    var open = introIsOpen();
    if (open === introOpenState) return;
    introOpenState = open;
    applyIntroLifecycle(open);
  }

  syncIntroInert();
  if ("MutationObserver" in window) {
    new MutationObserver(function () {
      syncIntroInert();
      syncIntroLifecycle();
    }).observe(introRoot, {
      attributes: true,
      attributeFilter: ["class"]
    });
  }
  window.addEventListener("pageshow", function (event) {
    if (!event.persisted) return;
    syncIntroInert();
    syncIntroLifecycle();
  });

  function setNav(open, restoreFocus) {
    if (!navMenu || !navSheet) return;
    navOpen = open;
    navMenu.setAttribute("aria-expanded", open ? "true" : "false");
    navMenu.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    navSheet.dataset.open = open ? "true" : "false";
    navSheet.setAttribute("aria-hidden", open ? "false" : "true");
    if (open) navSheet.removeAttribute("inert");
    else navSheet.setAttribute("inert", "");
    doc.body.classList.toggle("nav-open", open);

    [pageMain, pageFooter, navBrand, navCta].forEach(function (el) {
      if (!el) return;
      if (open) el.setAttribute("inert", "");
      else el.removeAttribute("inert");
    });

    if (open) {
      var first = navSheet.querySelector("a[href]");
      if (first) first.focus();
    } else if (restoreFocus) {
      navMenu.focus();
    }
  }

  if (navMenu && navSheet) {
    navMenu.addEventListener("click", function () {
      setNav(!navOpen, false);
    });

    navSheet.addEventListener("click", function (e) {
      var link = e.target.closest && e.target.closest("a[href]");
      if (link) setNav(false, false);
    });

    doc.addEventListener("keydown", function (e) {
      if (!navOpen) return;
      if (e.key === "Escape") {
        e.preventDefault();
        setNav(false, true);
        return;
      }
      if (e.key !== "Tab") return;
      var items = Array.prototype.slice.call(navSheet.querySelectorAll("a[href], button:not([disabled])"));
      items.unshift(navMenu);
      if (!items.length) return;
      var first = items[0];
      var last = items[items.length - 1];
      if (e.shiftKey && doc.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && doc.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    });

    if (navMQ.addEventListener) {
      navMQ.addEventListener("change", function () {
        if (!navMQ.matches && navOpen) setNav(false, false);
      });
    }
  }

  /* Desktop scrollspy -------------------------------------------------- */

  var spyLinks = Array.prototype.slice.call(doc.querySelectorAll(".nav__links .nav__link"));
  var spySections = ["idea", "how", "features", "start", "faq"].map(function (id) {
    return doc.getElementById(id);
  }).filter(Boolean);
  var spyFrame = 0;

  function paintSpy() {
    spyFrame = 0;
    if (!spyLinks.length || !spySections.length) return;
    var mid = window.scrollY + window.innerHeight * 0.42;
    var current = "";
    spySections.forEach(function (section) {
      var top = section.getBoundingClientRect().top + window.scrollY;
      if (top <= mid) current = section.id;
    });
    spyLinks.forEach(function (link) {
      var isActive = link.getAttribute("href") === "#" + current;
      if (isActive) link.setAttribute("aria-current", "location");
      else link.removeAttribute("aria-current");
    });
  }
  function queueSpy() {
    if (!spyFrame) spyFrame = window.requestAnimationFrame(paintSpy);
  }
  if (spyLinks.length) {
    window.addEventListener("scroll", queueSpy, { passive: true });
    window.addEventListener("resize", queueSpy);
    paintSpy();
  }

  /* The How panel is hidden by CSS on narrow screens and with reduced
     motion. Only fetch its two live screens when the wide layout can use
     them; `send()` already queues messages until the frame loads. */
  var howFrames = Array.prototype.slice.call(doc.querySelectorAll("iframe[data-src]"));
  var howMQ = window.matchMedia("(min-width: 1024px) and (prefers-reduced-motion: no-preference)");
  var howWatched = false;

  function loadHowFrames() {
    howFrames.forEach(function (frame) {
      if (!frame.getAttribute("src")) frame.setAttribute("src", frame.getAttribute("data-src"));
    });
  }

  function armHowFrames() {
    if (!howMQ.matches || howWatched || !howFrames.length) return;
    var howSection = doc.getElementById("how");
    if (!howSection) return;
    howWatched = true;
    if ("IntersectionObserver" in window) {
      var io = new IntersectionObserver(function (entries) {
        if (entries[0].isIntersecting) {
          loadHowFrames();
          io.disconnect();
        }
      }, { rootMargin: "100% 0px" });
      io.observe(howSection);
    } else {
      loadHowFrames();
    }
  }
  armHowFrames();
  if (howMQ.addEventListener) {
    howMQ.addEventListener("change", function () {
      howWatched = false;
      armHowFrames();
    });
  }

  /* Call flow (single state machine) -----------------------------------
     One set of transitions drives both phones:
       incoming -> answering -> ongoing -> ended -> incoming (hero loop)
     The incoming screen is still ui/incoming.html (its ring and ANSWER
     animations are unchanged); the ongoing screen is the in-document phone
     engine (assets/phone.js), mounted once per phone. The How phone uses the
     same transitions, driven by scroll steps instead of timers. Pause keeps
     the remaining delay and the engine's remaining turn time, so resume
     continues from the same state. */

  var phoneIdleMs = 8000;       /* auto-advance waits until 8 s after the last interaction */

  var heroDevice = doc.querySelector('[data-device="hero"]');
  var heroIncoming = heroDevice && heroDevice.querySelector(".device__ui--incoming");
  var heroOngoingHost = heroDevice && heroDevice.querySelector(".device__ui--ongoing");
  var heroVisible = true;
  var heroEntranceReset = null;
  var heroEntrancePlay = null;
  var pageLoaded = doc.readyState === "complete";
  var cueLoop = null;
  var howPause = null;
  var howResume = null;
  var howPhone = null;

  var HERO_ANSWER_AT = 3000;    /* incoming rings before the answer gesture */
  var HERO_ANSWER_MS = 1300;    /* swipe + connect animation on the incoming screen */
  var HERO_ENDED_HOLD = 2500;   /* pause on the ended screen before the next call */
  var HERO_END_PRESS = 380;     /* beat before the scripted End press */

  function motionAllowed() { return !reduce.matches; }

  function makePhone(name, device, incoming, ongoingHost) {
    return {
      name: name, device: device, incoming: incoming, host: ongoingHost, engine: null,
      state: "idle", scenario: null, started: false, visible: true,
      timerId: 0, timerFn: null, timerDue: 0, timerLeft: 0
    };
  }
  function flowLater(phone, fn, ms) {
    flowClearTimer(phone);
    phone.timerFn = fn;
    phone.timerLeft = ms;
    phone.timerDue = performance.now() + ms;
    phone.timerId = window.setTimeout(function () {
      phone.timerId = 0;
      var run = phone.timerFn;
      phone.timerFn = null;
      if (run) run();
    }, ms);
  }
  function flowClearTimer(phone) {
    if (phone.timerId) {
      window.clearTimeout(phone.timerId);
      phone.timerId = 0;
    }
    phone.timerFn = null;
    phone.timerLeft = 0;
  }
  function flowPauseTimer(phone) {
    if (!phone.timerId) return;
    window.clearTimeout(phone.timerId);
    phone.timerId = 0;
    phone.timerLeft = Math.max(0, phone.timerDue - performance.now());
  }
  function flowResumeTimer(phone) {
    if (phone.timerId || !phone.timerFn) return;
    var left = Math.max(0, phone.timerLeft);
    var run = phone.timerFn;
    phone.timerDue = performance.now() + left;
    phone.timerId = window.setTimeout(function () {
      phone.timerId = 0;
      phone.timerFn = null;
      run();
    }, left);
  }

  /* Build the engine from the scenario tables so the phones, the incoming
     frame and the standalone UI all read the same story. */
  function createPhoneEngine(phone, scenarioId) {
    if (!window.AgentCallPhone || !phone || !phone.host) return null;
    var sc = window.AGENTCALL_SCENARIO ? window.AGENTCALL_SCENARIO(scenarioId) : null;
    if (!sc) return null;
    phone.scenario = scenarioId;
    var seeds = (window.AGENTCALL_THREAD_SEEDS && window.AGENTCALL_THREAD_SEEDS[scenarioId]) || [];
    phone.engine = window.AgentCallPhone.create(phone.host, {
      id: phone.name,
      agent: sc.agent,
      mark: "#phone-mark",
      turns: sc.turns.map(function (pair) { return { speaker: pair[0], text: pair[1] }; }),
      seconds: 84,
      decision: sc.decision,
      steps: ["Decision sent", "Agent resumed"],
      seed: seeds,
      ghostLines: ["Message " + sc.agent, "Type a reply", "Ask a question", "Say it another way"],
      onComplete: function () {
        if (phone === heroPhone) heroScriptComplete();
        else if (phone === howPhone) howScriptComplete();
      },
      onEnded: function (source) {
        if (phone === heroPhone) heroEngineEnded(source);
        else if (phone === howPhone) howEngineEnded(source);
      },
      onReplay: function () {
        if (phone === heroPhone) heroEngineReplayed();
        else if (phone === howPhone) howEngineReplayed();
      },
      onActivity: function () {
        if (phone === heroPhone) heroActivity();
      }
    });
    return phone.engine;
  }

  /* Shared transitions: used by the hero loop and the How steps. */
  function phoneSetScenario(phone, id) {
    if (!phone || !id) return;
    phone.scenario = id;
    send(phone.incoming, "scenario", id);
  }
  function phoneIncoming(phone, scenarioId) {
    flowClearTimer(phone);
    phone.state = "incoming";
    if (scenarioId) phoneSetScenario(phone, scenarioId);
    setStage(phone.device, "incoming");
    phone.device.classList.remove("is-dragging");
    if (phone.engine) phone.engine.idle();
    send(phone.incoming, "reset");
  }
  function phoneAnswer(phone) {
    phone.state = "answering";
    phone.device.classList.add("is-dragging");
    send(phone.incoming, "answer");
  }
  function phoneOngoing(phone) {
    phone.state = "ongoing";
    phone.device.classList.remove("is-dragging");
    setStage(phone.device, "ongoing");
    send(phone.incoming, "pause");
    if (phone.engine) phone.engine.start();
  }
  function phoneEnded(phone) {
    if (phone.engine) {
      phone.engine.end("script");
    } else {
      flowClearTimer(phone);
      phone.state = "ended";
      phone.device.classList.remove("is-dragging");
      setStage(phone.device, "ongoing");
    }
  }
  /* Resume only the screen that belongs to the current state. */
  function phoneResumeVisual(phone) {
    if (phone.state === "incoming" || phone.state === "answering") {
      send(phone.incoming, "resume");
      if (phone.state === "answering") phone.device.classList.add("is-dragging");
    } else if (phone.state === "ongoing" && phone.engine) {
      phone.engine.resume();
    }
  }
  /* Extra delay so auto-advance waits until the visitor has been idle for 8 s. */
  function idleWaitFor(phone, base) {
    var last = phone.engine ? phone.engine.lastActivity() : 0;
    var wait = base;
    if (last) wait = Math.max(wait, last + phoneIdleMs - performance.now());
    return Math.max(0, wait);
  }

  /* Hero phone ---------------------------------------------------------- */

  var heroPhone = makePhone("hero", heroDevice, heroIncoming, heroOngoingHost);
  createPhoneEngine(heroPhone, "delivery");

  function heroCanRun() {
    return !!heroDevice && heroPhone.started && heroPhone.visible && !doc.hidden && motionAllowed();
  }

  function heroScriptComplete() {
    if (!heroPhone || heroPhone.state !== "ongoing") return;
    scheduleHeroAutoEnd();
  }
  function scheduleHeroAutoEnd() {
    if (!heroPhone || heroPhone.state !== "ongoing" || !heroPhone.engine || !heroPhone.engine.isComplete()) return;
    flowLater(heroPhone, function () {
      if (heroPhone.state !== "ongoing" || !heroPhone.engine.isComplete()) return;
      var last = heroPhone.engine.lastActivity();
      if (last && performance.now() - last < phoneIdleMs) { scheduleHeroAutoEnd(); return; }
      if (!heroCanRun()) { scheduleHeroAutoEnd(); return; }
      heroPhone.engine.pressEnd();
    }, idleWaitFor(heroPhone, HERO_END_PRESS));
  }
  function scheduleHeroNext() {
    if (!heroPhone || heroPhone.state !== "ended") return;
    flowLater(heroPhone, function () {
      if (heroPhone.state !== "ended") return;
      var last = heroPhone.engine ? heroPhone.engine.lastActivity() : 0;
      if (last && performance.now() - last < phoneIdleMs) { scheduleHeroNext(); return; }
      if (!heroCanRun()) { scheduleHeroNext(); return; }
      heroEnterIncoming();
    }, idleWaitFor(heroPhone, HERO_ENDED_HOLD));
  }
  function heroActivity() {
    if (!heroPhone) return;
    if (heroPhone.state === "ongoing") {
      if (heroPhone.engine && heroPhone.engine.isComplete()) scheduleHeroAutoEnd();
    } else if (heroPhone.state === "ended") {
      scheduleHeroNext();
    }
  }
  function heroEngineEnded() {
    if (!heroPhone) return;
    flowClearTimer(heroPhone);
    heroPhone.state = "ended";
    heroPhone.device.classList.remove("is-dragging");
    setStage(heroPhone.device, "ongoing");
    scheduleHeroNext();
  }
  function heroEngineReplayed() {
    if (!heroPhone) return;
    flowClearTimer(heroPhone);
    heroPhone.state = "ongoing";
    heroPhone.device.classList.remove("is-dragging");
    setStage(heroPhone.device, "ongoing");
    if (!heroCanRun() && heroPhone.engine) heroPhone.engine.pause();
  }

  function heroEnterIncoming() {
    flowClearTimer(heroPhone);
    phoneIncoming(heroPhone, "delivery");
    if (!heroCanRun()) return;
    send(heroIncoming, "resume");
    flowLater(heroPhone, heroEnterAnswering, HERO_ANSWER_AT);
  }
  function heroEnterAnswering() {
    if (!heroCanRun() || heroPhone.state !== "incoming") return;
    phoneAnswer(heroPhone);
    flowLater(heroPhone, heroEnterOngoing, HERO_ANSWER_MS);
  }
  function heroEnterOngoing() {
    if (!heroCanRun() || heroPhone.state !== "answering") return;
    phoneOngoing(heroPhone);
    /* The engine calls heroScriptComplete() after the last line; the page then
       presses End. No guessed duration and no cross-frame message needed. */
  }

  function heroPause() {
    flowPauseTimer(heroPhone);
    if (heroPhone.state === "incoming" || heroPhone.state === "answering") {
      send(heroIncoming, "pause");
    }
    if (heroPhone.engine) heroPhone.engine.pause();
    if (heroDevice) heroDevice.classList.remove("is-dragging");
  }
  function heroResume() {
    if (!heroCanRun()) return;
    if (heroPhone.state === "idle") { heroEnterIncoming(); return; }
    phoneResumeVisual(heroPhone);
    /* A loop step that reached ENDED or COMPLETE while paused: reschedule. */
    if (!heroPhone.timerFn) {
      if (heroPhone.state === "ended") scheduleHeroNext();
      else if (heroPhone.state === "ongoing" && heroPhone.engine && heroPhone.engine.isComplete()) {
        scheduleHeroAutoEnd();
      }
    }
    flowResumeTimer(heroPhone);
  }
  function startHeroCycle() {
    if (!heroDevice) return;
    heroPhone.started = true;
    if (!heroCanRun()) return;
    if (heroPhone.state === "idle") heroEnterIncoming();
    else heroResume();
  }
  function stopHero() { heroPause(); }

  function resetHeroForIntro() {
    if (!heroPhone) return;
    flowClearTimer(heroPhone);
    heroPhone.started = false;
    heroPhone.state = "idle";
    if (heroPhone.engine) heroPhone.engine.idle();
    if (heroDevice) heroDevice.classList.remove("is-dragging");
    setStage(heroDevice, "incoming");
    send(heroIncoming, "pause");
    send(heroIncoming, "reset");
  }

  function maybeStartHero() {
    if (!heroDevice || reduce.matches || !pageLoaded || introIsOpen()) return;
    if (!heroPhone.started) startHeroCycle();
  }

  /* Hero motion starts only once the doors are gone, and restarts after a
     bfcache restore replays the splash. */
  function applyIntroLifecycle(open) {
    syncFaqPaging();
    if (open) {
      resetHeroForIntro();
      if (heroEntranceReset) heroEntranceReset();
      if (cueLoop) cueLoop.pause();
      return;
    }
    if (reduce.matches) return;
    if (heroEntrancePlay) heroEntrancePlay();
    if (cueLoop && heroVisible && !doc.hidden) cueLoop.play();
    maybeStartHero();
  }

  if (heroDevice) {
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          /* the call only runs while the device is at least a quarter visible */
          var nowVisible = entry.intersectionRatio >= 0.25;
          if (nowVisible !== heroPhone.visible) {
            heroPhone.visible = nowVisible;
            heroVisible = nowVisible;
            if (!nowVisible) heroPause();
            else if (heroPhone.started) heroResume();
          }
          if (cueLoop) {
            if (nowVisible && motionAllowed() && !introIsOpen()) cueLoop.play();
            else cueLoop.pause();
          }
        });
      }, { threshold: [0, 0.25] }).observe(heroDevice);
    }

    doc.addEventListener("visibilitychange", function () {
      if (doc.hidden) {
        heroPause();
        if (howPause) howPause();
      } else {
        if (heroPhone.started) heroResume();
        if (howResume) howResume();
        if (cueLoop && heroPhone.visible && motionAllowed() && !introIsOpen()) cueLoop.play();
      }
    });
  }

  /* Scene 3 · pinned device + active step ----------------------------- */

  function howScriptComplete() {
    /* Step 3 ends the call; step 2 keeps the last line until then. */
  }
  function howEngineEnded() {
    if (!howPhone) return;
    flowClearTimer(howPhone);
    howPhone.state = "ended";
    howPhone.device.classList.remove("is-dragging");
    setStage(howPhone.device, "ongoing");
  }
  function howEngineReplayed() {
    if (!howPhone) return;
    flowClearTimer(howPhone);
    howPhone.state = "ongoing";
    howPhone.device.classList.remove("is-dragging");
    setStage(howPhone.device, "ongoing");
    if (howPhone.engine && !howPhone.visible) howPhone.engine.pause();
  }

  function initHow() {
    if (!hasGsap || !hasST || reduce.matches) return;
    var section = doc.querySelector(".how");
    var panel = doc.querySelector(".how__panel");
    if (!section || !panel) return;
    var device = panel.querySelector('[data-device="stage"]');
    if (!device) return;
    var incoming = device.querySelector(".device__ui--incoming");
    var ongoingHost = device.querySelector(".device__ui--ongoing");
    var steps = Array.prototype.slice.call(panel.querySelectorAll(".how__step"));
    var phone = makePhone("how", device, incoming, ongoingHost);
    howPhone = phone;
    phone.started = true;
    createPhoneEngine(phone, "refund");
    var mode = "";
    var active = -1;

    // Scene 3 tells the refund story, so the call is set up front and only
    // replays when the ongoing step becomes active.
    send(incoming, "scenario", "refund");

    function howCanRun() { return phone.visible && !doc.hidden && motionAllowed(); }

    function howStartAnswer() {
      if (phone.state === "answering" || phone.state === "ongoing") return;
      if (howCanRun()) send(incoming, "resume");
      phoneAnswer(phone);
      if (!howCanRun()) send(incoming, "pause");
      flowLater(phone, howEnterOngoing, HERO_ANSWER_MS);
    }
    function howEnterOngoing() {
      if (phone.state !== "answering") return;
      if (!howCanRun()) return;
      phoneOngoing(phone);
    }

    function setMode(next) {
      if (next === mode) return;
      mode = next;
      if (next === "incoming") {
        phoneIncoming(phone, "refund");
        if (howCanRun()) send(incoming, "resume");
      } else if (next === "ongoing") {
        if (phone.state === "idle" || phone.state === "incoming" || phone.state === "ended") {
          /* Scrolling in from step 1, or back from step 3, starts with ANSWER. */
          phoneIncoming(phone, "refund");
          howStartAnswer();
        }
      } else if (next === "ended") {
        /* The ended summary is the final state, not motion: show it even
           when the loops are paused or reduced motion is on. */
        if (phone.state !== "ended") phoneEnded(phone);
      }
    }

    function setActive(index) {
      if (index === active) return;
      active = index;
      steps.forEach(function (step, i) {
        step.classList.toggle("is-active", i === index);
      });
    }

    steps.forEach(function (step, i) { step.classList.toggle("is-active", i === 0); });
    active = 0;

    howPause = function () {
      if (!phone) return;
      flowPauseTimer(phone);
      send(incoming, "pause");
      if (phone.engine) phone.engine.pause();
    };
    howResume = function () {
      if (!phone || !howCanRun()) return;
      if (phone.state === "incoming" || phone.state === "answering") send(incoming, "resume");
      else if (phone.state === "ongoing" && phone.engine) phone.engine.resume();
      flowResumeTimer(phone);
    };

    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (entries) {
        /* pause both screens unless the panel is at least a quarter visible */
        var nowVisible = entries[0].intersectionRatio >= 0.25;
        if (nowVisible === phone.visible) return;
        phone.visible = nowVisible;
        if (nowVisible && motionAllowed() && !doc.hidden) howResume();
        else howPause();
      }, { threshold: [0, 0.25] }).observe(panel);
    }

    var howTrigger = ScrollTrigger.create({
      trigger: section,
      start: "top top",
      end: "bottom bottom",
      onEnter: function () { setMode("incoming"); setActive(0); },
      onLeaveBack: function () { setMode("incoming"); setActive(0); },
      onLeave: function () { setMode("incoming"); setActive(0); },
      onUpdate: function (self) {
        var p = self.progress;
        if (p < 0.3) {
          setMode("incoming");
          setActive(0);
        } else if (p < 0.82) {
          setMode("ongoing");
          setActive(1);
        } else {
          setMode("ended");
          setActive(2);
        }
      }
    });

    return howTrigger;
  }

  var howTrigger = hasGsap ? initHow() : null;
  var ideaTrigger = null;


  /* Scene 2 · the three faces of a vertical cube ---------------------- */

  function initIdea() {
    var pin = doc.querySelector("[data-idea-pin]");
    var cube = doc.querySelector("[data-idea-cube]");
    if (!pin || !cube) return null;
    var faces = Array.prototype.slice.call(cube.querySelectorAll(".face"));
    var n = faces.length;
    if (!n) return null;
    var shades = faces.map(function (f) { return f.querySelector(".face__shade"); });
    var lines = faces.map(function (f) { return f.querySelectorAll(".mask-line > span"); });
    var TURN = 0.55;
    var STEP = 0.06;            /* scroll distance (in faces) that triggers a turn */
    var current = 0, turn = null, revealTl = [], shown = [], lastP = 0;

    function hide(i) {
      if (revealTl[i]) revealTl[i].kill();
      gsap.set(lines[i], { yPercent: 110 });
      shown[i] = false;
    }
    function show(i, delay) {
      if (revealTl[i]) revealTl[i].kill();
      gsap.set(lines[i], { yPercent: 110 });
      revealTl[i] = gsap.to(lines[i], { yPercent: 0, duration: 0.7, ease: "expo.out", stagger: 0.06, delay: delay || 0 });
      shown[i] = true;
    }
    faces.forEach(function (_, i) { hide(i); });

    function layout() {
      var depth = pin.offsetHeight || window.innerHeight;
      gsap.set(cube, { z: -depth / 2 });
      faces.forEach(function (f, i) {
        f.style.transform = "rotateX(" + (-i * 90) + "deg) translateZ(" + depth / 2 + "px)";
      });
    }
    function paint() {                        /* shade follows the REAL rotation */
      var rot = gsap.getProperty(cube, "rotationX");
      for (var i = 0; i < n; i++) {
        var a = Math.abs(Math.sin(((rot - i * 90) * Math.PI) / 180));
        if (shades[i]) shades[i].style.opacity = (a * 0.4).toFixed(3);
      }
    }
    function goTo(i) {
      current = i;
      if (!shown[i]) show(i, 0.3);            /* text lands as the face arrives */
      if (turn) turn.kill();
      turn = gsap.to(cube, {
        rotationX: i * 90, duration: TURN, ease: "power3.inOut", overwrite: true, force3D: true,
        onUpdate: paint,
        onComplete: function () {
          turn = null;
          faces.forEach(function (_, k) { if (k !== current) hide(k); });   /* re-reveal on the way back */
          paint();
        }
      });
    }

    /* ScrollTrigger stays quiet when a jump lands exactly on `start`, so the
       face text is also revealed by position once the pin fills the screen. */

    layout();
    var st = ScrollTrigger.create({
      trigger: pin, start: "top top", end: "+=" + (n - 1) * 100 + "%",
      pin: true, pinSpacing: true, anticipatePin: 1, refreshPriority: 1, invalidateOnRefresh: true,
      onRefreshInit: layout,
      onRefresh: function (self) {            /* restores the right face after resize / reload */
        var i = Math.round(self.progress * (n - 1));
        current = i; lastP = i; gsap.set(cube, { rotationX: i * 90 }); paint();
        if (self.isActive && !shown[i]) show(i, 0.05);
      },
      onToggle: function (self) { if (self.isActive && !shown[current]) show(current, 0.15); },
      onUpdate: function (self) {
        var p = self.progress * (n - 1), next = current;
        var moving = p - lastP;
        lastP = p;
        if (Math.abs(p - current) > 1) next = Math.round(p);          /* anchor / scrollbar jump */
        /* Turn on the first movement away from a stop, and only reverse when
           the scroll itself goes back (the snap glide keeps moving forward). */
        else if (moving > 0 && p > current + STEP) next = current + 1;
        else if (moving < 0 && p < current - STEP) next = current - 1;
        if (next !== current) goTo(next);
        /* Landing exactly on the first stop leaves the trigger inactive, so
           reveal by position as well as by toggle. */
        var y = self.scroll();
        if (y >= self.start - 1 && y <= self.end && !shown[current]) show(current, 0.05);
      }
    });
    gsap.set(cube, { rotationX: 0 }); paint();

    /* A jump that lands exactly on `start` leaves the trigger inactive and
       fires no toggle, so the first face would stay hidden. Reveal it by
       scroll position as well. */
    var revealOnScroll = function () {
      if (shown[current]) return;
      var y = window.scrollY;
      if (y >= st.start - 1 && y <= st.end + 1) show(current, 0.05);
    };
    window.addEventListener("scroll", revealOnScroll, { passive: true });
    st.revealOnScroll = revealOnScroll;
    if (st.isActive) show(0, 0.05);
    return st;
  }

  /* Section stops -------------------------------------------------------
     One list for paging, recomputed on every call so it follows layout:
     hero 0; the three cube faces; the three How steps; #features top;
     #start top; #faq top. Clamped to the real max scroll, de-duplicated. */

  function getStops() {
    var list = [0];
    if (ideaTrigger && ideaTrigger.end > ideaTrigger.start) {
      list.push(ideaTrigger.start, ideaTrigger.start + (ideaTrigger.end - ideaTrigger.start) * 0.5, ideaTrigger.end);
    }
    if (howTrigger && howTrigger.end > howTrigger.start) {
      var span = howTrigger.end - howTrigger.start;
      list.push(howTrigger.start, howTrigger.start + span * 0.55, howTrigger.start + span * 0.9);
    }
    var features = doc.querySelector("#features");
    if (features) list.push(features.getBoundingClientRect().top + window.scrollY);
    var close = doc.querySelector("#start");
    if (close) list.push(close.getBoundingClientRect().top + window.scrollY);
    var faq = doc.querySelector("#faq");
    if (faq) list.push(faq.getBoundingClientRect().top + window.scrollY);

    var max = hasST ? ScrollTrigger.maxScroll(window) : (doc.documentElement.scrollHeight - window.innerHeight);
    list.sort(function (a, b) { return a - b; });
    var clean = [];
    list.forEach(function (v) {
      var y = Math.round(Math.min(max, Math.max(0, v)));
      if (!clean.length || Math.abs(y - clean[clean.length - 1]) > 4) clean.push(y);
    });
    /* The old snap let you scroll freely past the last stop, which is how the
       footer is reached. Keep that: the end of the page is always a stop. */
    if (clean.length && max - clean[clean.length - 1] > 4) clean.push(Math.round(max));
    return clean;
  }

  var paging = null;
  function refreshPaging() {
    if (paging) paging.refresh();
    syncFaqPaging();
  }

  /* Scenes 1 and 2 · motion system ------------------------------------ */

  if (hasGsap) {
    var mm = gsap.matchMedia();

    mm.add("(prefers-reduced-motion: no-preference)", function () {
      /* Hero intro: lines, then sub and buttons, then the device. */
      var eyebrow = doc.querySelector(".hero__eyebrow");
      var hlines = doc.querySelectorAll(".hero__title .mask-line > span");
      var sub = doc.querySelector(".hero__sub");
      var actions = doc.querySelector(".hero__actions");
      var fit = doc.querySelector(".device-fit--hero");

      gsap.set(hlines, { yPercent: 110 });
      gsap.set([eyebrow, sub, actions], { autoAlpha: 0, y: 18 });
      gsap.set(fit, { autoAlpha: 0, y: 40 });

      var intro = gsap.timeline({ delay: 0.1, paused: true });
      intro
        .to(hlines, { yPercent: 0, duration: 0.9, ease: "expo.out", stagger: 0.08 }, 0)
        .to(eyebrow, { autoAlpha: 1, y: 0, duration: 0.6, ease: "power2.out" }, 0.05)
        .to([sub, actions], { autoAlpha: 1, y: 0, duration: 0.8, ease: "power2.out", stagger: 0.12 }, 0.55)
        .to(fit, { autoAlpha: 1, y: 0, duration: 1, ease: "expo.out" }, 0.85);

      heroEntranceReset = function () {
        gsap.set(hlines, { yPercent: 110 });
        gsap.set([eyebrow, sub, actions], { autoAlpha: 0, y: 18 });
        gsap.set(fit, { autoAlpha: 0, y: 40 });
        intro.pause(0);
      };
      heroEntrancePlay = function () { intro.play(0); };
      if (!introIsOpen()) intro.play(0);

      /* Faint rings behind the device drift slowly with the scroll. */
      gsap.to(".hero__rings", {
        yPercent: 9,
        ease: "none",
        scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true }
      });

      /* Scroll cue line: draws, resets. */
      var cueLine = doc.querySelector(".hero__cue-line i");
      if (cueLine) {
        cueLoop = gsap.timeline({ repeat: -1, repeatDelay: 0.4 });
        cueLoop
          .fromTo(cueLine, { scaleY: 0 }, { scaleY: 1, duration: 1.2, ease: "power2.inOut" })
          .to(cueLine, { opacity: 0, duration: 0.4, ease: "power1.out" }, "+=0.25")
          .set(cueLine, { scaleY: 0, opacity: 1 });
        cueLoop.pause();
        if (heroVisible && !introIsOpen()) cueLoop.play();
      }

      return function () {
        if (cueLoop) { cueLoop.kill(); cueLoop = null; }
        heroEntranceReset = null;
        heroEntrancePlay = null;
      };
    });

    /* Scene 2: the cube needs the wide, motion-friendly breakpoint. */
    mm.add("(min-width: 900px) and (prefers-reduced-motion: no-preference)", function () {
      ideaTrigger = initIdea();
      return function () {
        if (ideaTrigger) {
          if (ideaTrigger.revealOnScroll) {
            window.removeEventListener("scroll", ideaTrigger.revealOnScroll);
          }
          ideaTrigger.kill();
          ideaTrigger = null;
        }
      };
    });
  }

  /* Scene 5: the close rises out of its masks once, when it is reached. */
  if (hasGsap && !reduce.matches) {
    var riseIn = doc.querySelectorAll("#start .rise__in");
    if (riseIn.length) {
      gsap.set(riseIn, { yPercent: 110 });
      ScrollTrigger.create({
        trigger: "#start",
        start: "top 85%",
        once: true,
        onEnter: function () {
          gsap.to(riseIn, {
            yPercent: 0, duration: 0.8, ease: "expo.out", stagger: 0.07,
            onComplete: function () { riseIn.forEach(function (n) { n.style.willChange = "auto"; }); }
          });
        }
      });
    }
  }

  paging = window.AgentPaging ? window.AgentPaging.init({ getStops: getStops }) : null;
  if (paging) {
    paging.refresh();
    syncFaqPaging();
  }

  /* Anchors ------------------------------------------------------------
     Without `scroll-behavior: smooth`, anchor jumps need their own tween. */

  var scrollTween = null;
  function scrollToY(y, dur) {
    if (paging && paging.cancel) paging.cancel();
    if (scrollTween) scrollTween.kill();
    var o = { y: window.scrollY };
    scrollTween = gsap.to(o, {
      y: y, duration: dur || 0.9, ease: "power3.inOut",
      onUpdate: function () { window.scrollTo(0, o.y); },
      onComplete: function () { scrollTween = null; }
    });
  }
  ["wheel", "touchstart", "keydown"].forEach(function (ev) {
    window.addEventListener(ev, function () {
      if (scrollTween) { scrollTween.kill(); scrollTween = null; }
    }, { passive: true });
  });

  /* Questions ----------------------------------------------------------
     One answer at a time. Opening a new one closes the previous answer,
     lets the closed questions step back, and puts the open question just
     under the nav so the answer has the whole viewport. The pager is held
     off while that happens so it cannot snap the answer back out of view. */

  var faqList = doc.querySelector(".faq__list");
  var faqRevealFrame = 0;

  function paintFaqState() {
    if (!faqList) return;
    faqList.classList.toggle("is-open", !!faqList.querySelector(".faq__item[open]"));
  }

  function closeOtherFaqs(current) {
    if (!faqList) return;
    Array.prototype.forEach.call(faqList.querySelectorAll(".faq__item[open]"), function (item) {
      if (item !== current) item.open = false;
    });
  }

  function revealFaq(details) {
    if (!details || !details.open) return;
    var rect = details.getBoundingClientRect();
    var viewTop = parseFloat(window.getComputedStyle(details).scrollMarginTop) || 0;
    var viewBottom = window.innerHeight - 24;

    /* If any part is out of view, put the question just under the nav so the
       answer gets the whole viewport and no earlier question is half-clipped
       at the top edge. Fully visible items do not move. */
    if (rect.top >= viewTop && rect.bottom <= viewBottom) return;

    var target = window.scrollY + rect.top - viewTop;
    var max = doc.documentElement.scrollHeight - window.innerHeight;
    target = Math.max(0, Math.min(max, Math.round(target)));
    if (Math.abs(target - window.scrollY) < 4) return;

    if (paging && paging.hold) paging.hold(1800);
    if (hasGsap && !reduce.matches) scrollToY(target, 0.5);
    else window.scrollTo(0, target);
  }

  function queueFaqReveal(details) {
    if (!details || !details.open) return;
    if (faqRevealFrame) window.cancelAnimationFrame(faqRevealFrame);
    faqRevealFrame = window.requestAnimationFrame(function () {
      faqRevealFrame = 0;
      revealFaq(details);
    });
  }

  /* An answer taller than the viewport (short window, large zoom) needs
     normal wheel/touch scrolling, so the section pager stands down. */
  function syncFaqPaging() {
    if (!paging || !paging.suspend) return;
    if (introIsOpen()) {
      paging.suspend();
      return;
    }
    var open = faqList && faqList.querySelector(".faq__item[open]");
    var tooTall = false;
    if (open) {
      var viewTop = parseFloat(window.getComputedStyle(open).scrollMarginTop) || 0;
      tooTall = open.getBoundingClientRect().height > window.innerHeight - viewTop - 24;
    }
    if (tooTall) paging.suspend();
    else paging.resume();
  }

  if (faqList) {
    Array.prototype.forEach.call(faqList.querySelectorAll(".faq__item"), function (details) {
      details.addEventListener("toggle", function () {
        if (details.open) {
          closeOtherFaqs(details);
          queueFaqReveal(details);
          if (paging && paging.hold) paging.hold(1800);
        } else if (!faqList.querySelector(".faq__item[open]") && paging && paging.hold) {
          paging.hold(500);
        }
        paintFaqState();
        refreshPaging();
      });
    });
    paintFaqState();
  }

  function anchorY(id) {
    if (id === "top" || id === "") return 0;
    if (id === "main") return 0;
    if (id === "idea" && ideaTrigger) return ideaTrigger.start;
    if (id === "how" && howTrigger) return howTrigger.start;
    var el = doc.getElementById(id);
    if (!el) return null;
    /* Section stops land at the viewport edge (the sticky nav overlays their
       generous top padding). A FAQ item needs its summary clear of the nav. */
    var margin = el.tagName === "DETAILS" ? parseFloat(window.getComputedStyle(el).scrollMarginTop) || 0 : 0;
    return el.getBoundingClientRect().top + window.scrollY - margin;
  }

  function openDetailsFor(id) {
    var el = doc.getElementById(id);
    if (!el || !el.closest) return null;
    var details = el.closest("details");
    if (details && !details.open) details.open = true;
    return details;
  }

  /* Hash edits, reloads and shared links need the same reveal as a click. */
  function revealHashTarget() {
    var id = window.location.hash.slice(1);
    if (!id) return;
    try { id = decodeURIComponent(id); } catch (err) {}
    openDetailsFor(id);
    /* A same-document hash change never reaches the load handler; keep the
       pager from snapping away from the item while the reader arrives. */
    if (paging && paging.hold) paging.hold(1800);
  }
  revealHashTarget();
  window.addEventListener("hashchange", revealHashTarget);

  /* Custom anchor scrolling bypasses the browser's native focus move, so
     mirror it explicitly. Focus the target heading (or #main) to keep the
     next Tab inside the section the user chose. FAQ links focus the summary. */
  function focusAnchorTarget(id) {
    var el = doc.getElementById(id);
    if (!el) return;
    var target = el;
    if (id !== "main") {
      if (el.tagName === "DETAILS") {
        target = el.querySelector("summary") || el;
      } else {
        var headings = el.querySelectorAll("h1, h2, h3");
        for (var i = 0; i < headings.length; i++) {
          if (headings[i].getClientRects().length) { target = headings[i]; break; }
        }
        if (!target.hasAttribute("tabindex")) target.setAttribute("tabindex", "-1");
      }
    }
    try { target.focus({ preventScroll: true }); } catch (err) { target.focus(); }
  }

  doc.addEventListener("click", function (e) {
    if (!hasGsap) return;
    var a = e.target.closest && e.target.closest('a[href^="#"]');
    if (!a) return;
    var id = a.getAttribute("href").slice(1), y = anchorY(id);
    if (y === null) return;
    e.preventDefault();
    var details = openDetailsFor(id);
    if (details) queueFaqReveal(details);
    else {
      if (faqList) closeOtherFaqs(null);
      if (reduce.matches) window.scrollTo(0, y);
      else scrollToY(y);
    }
    if (paging && paging.hold) paging.hold(1400);
    focusAnchorTarget(id);
    try { history.replaceState(null, "", "#" + id); } catch (err) {}
  });

  /* Clipboard ---------------------------------------------------------
     Only offered when the API exists (secure contexts). The button starts
     hidden so no-JS and insecure deployments never show a dead control. */

  var copyButtons = doc.querySelectorAll("[data-copy]");
  if (copyButtons.length && navigator.clipboard && navigator.clipboard.writeText) {
    Array.prototype.forEach.call(copyButtons, function (button) {
      button.hidden = false;
      button.addEventListener("click", function () {
        var block = button.closest(".code-block");
        var code = block && block.querySelector("pre code");
        var status = block && block.querySelector(".code-copy__status");
        if (!code) return;

        function settle(label, message) {
          button.textContent = label;
          if (status) status.textContent = message;
          window.setTimeout(function () {
            button.textContent = "Copy";
            if (status) status.textContent = "";
          }, 2200);
        }

        function failed() {
          settle("Copy failed", "Copy failed. Select the commands and copy them manually.");
        }

        try {
          navigator.clipboard.writeText(code.textContent).then(function () {
            settle("Copied", "Copied to clipboard");
          }, failed);
        } catch (err) {
          failed();
        }
      });
    });
  }

  function refreshLayout() {
    fitDevices();
    if (hasST) ScrollTrigger.refresh();
    refreshPaging();
  }

  window.addEventListener("load", function () {
    pageLoaded = true;
    fitDevices();
    if (reduce.matches) {
      send(heroIncoming, "reset");
      send(heroIncoming, "pause");
      setStage(heroDevice, "incoming");
    } else {
      maybeStartHero();
    }
    if (hasST) ScrollTrigger.refresh();
    refreshPaging();
    var openFaq = doc.querySelector(".faq__item[open]");
    if (openFaq) queueFaqReveal(openFaq);
    if (window.location.hash && paging && paging.hold) paging.hold(1800);
  });

  /* Mobile CTA ---------------------------------------------------------
     Appears once the hero is gone and leaves before Get started arrives.
     CSS keeps it hidden above 760px, so the attribute stays harmless there. */

  var mobileCta = doc.querySelector("[data-mobile-cta]");
  if (mobileCta) {
    var heroSection = doc.querySelector(".hero");
    var startSection = doc.getElementById("start");
    var ctaFrame = 0;

    function paintMobileCta() {
      ctaFrame = 0;
      if (!heroSection || !startSection) return;
      var show = heroSection.getBoundingClientRect().bottom <= 0 &&
        startSection.getBoundingClientRect().top > window.innerHeight;
      mobileCta.hidden = !show;
      /* Keep one primary action on small screens: the sticky CTA replaces
         the nav button until Get started arrives. */
      doc.body.classList.toggle("has-mobile-cta", show);
    }
    function queueMobileCta() {
      if (!ctaFrame) ctaFrame = window.requestAnimationFrame(paintMobileCta);
    }

    window.addEventListener("scroll", queueMobileCta, { passive: true });
    window.addEventListener("resize", queueMobileCta);
    paintMobileCta();
  }

  var resizeTimer = 0;
  window.addEventListener("resize", function () {
    window.clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(refreshLayout, 160);
  });

  doc.fonts && doc.fonts.ready.then(function () {
    fitDevices();
    if (hasST) ScrollTrigger.refresh();
    refreshPaging();
    var openFaq = doc.querySelector(".faq__item[open]");
    if (openFaq) queueFaqReveal(openFaq);
  });

  if (reduce.addEventListener) {
    reduce.addEventListener("change", function () {
      if (reduce.matches) {
        flowClearTimer(heroPhone);
        heroPhone.started = false;
        heroPhone.state = "idle";
        phoneIncoming(heroPhone, null);
        send(heroIncoming, "pause");
        if (heroDevice) setStage(heroDevice, "incoming");
        if (howPause) howPause();
      } else {
        heroPhone.started = false;
        if (!introIsOpen() && pageLoaded) startHeroCycle();
        if (howResume) howResume();
      }
    });
  }

  /* Footer wordmark: a soft violet light follows the pointer and lifts the
     oversized watermark off the paper. Touch pointers and reduced motion
     leave the static print alone. */
  var footer = doc.querySelector('.footer');
  var footerGiant = doc.querySelector('[data-footer-spotlight]');
  var finePointer = window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  if (footer && footerGiant && finePointer && !reduce.matches) {
    var spotArea = null;
    var spotX = 0;
    var spotY = 0;
    var spotFrame = 0;

    function paintSpot() {
      spotFrame = 0;
      if (!spotArea) return;
      footerGiant.style.setProperty('--spot-x', (spotX - spotArea.left).toFixed(1) + 'px');
      footerGiant.style.setProperty('--spot-y', (spotY - spotArea.top).toFixed(1) + 'px');
    }
    function queueSpot() {
      if (!spotFrame) spotFrame = window.requestAnimationFrame(paintSpot);
    }
    function measureSpot() {
      spotArea = footerGiant.getBoundingClientRect();
    }

    footer.addEventListener('pointermove', function (e) {
      if (e.pointerType && e.pointerType !== 'mouse' && e.pointerType !== 'pen') return;
      if (!spotArea) measureSpot();
      spotX = e.clientX;
      spotY = e.clientY;
      footerGiant.classList.add('is-lit');
      queueSpot();
    }, { passive: true });

    footer.addEventListener('pointerleave', function () {
      footerGiant.classList.remove('is-lit');
      spotArea = null;
      if (spotFrame) {
        window.cancelAnimationFrame(spotFrame);
        spotFrame = 0;
      }
    });

    window.addEventListener('resize', function () {
      if (!spotArea) return;
      measureSpot();
      queueSpot();
    });
    window.addEventListener('scroll', function () {
      if (!spotArea) return;
      measureSpot();
      queueSpot();
    }, { passive: true });
  }

  window.agentcallSite = {
    send: send,
    startHero: startHeroCycle,
    stopHero: stopHero,
    setStage: setStage,
    getHeroState: function () {
      return {
        state: heroPhone.state, started: heroPhone.started, visible: heroPhone.visible,
        scenario: heroPhone.scenario, hasTimer: !!heroPhone.timerFn,
        phone: heroPhone.engine ? heroPhone.engine.getState() : null
      };
    },
    getHowState: function () {
      return howPhone ? {
        state: howPhone.state, started: howPhone.started, visible: howPhone.visible,
        scenario: howPhone.scenario, hasTimer: !!howPhone.timerFn,
        phone: howPhone.engine ? howPhone.engine.getState() : null
      } : null;
    }
  };
})();

/* AgentCall phone — ongoing-call engine, ported from the reference
   ongoing-call.html into the page's own document (plain script, works from file://).
   One implementation, two instances (hero and How), configured per phone:
   agent name, mark, TURNS (turns), starting seconds, decision, seed, callbacks. */
(function () {
  'use strict';

  var CELL = 3;
  var IDLE_ALPHA = 96;
  var ACTIVE_ALPHA = 236;
  var IDLE_AMBER = '#e8b04b';
  var AI_DOT = '#9a8bf2';
  var HUMAN_DOT = '#efe9df';
  var MUTED_DOT = '#6e737d';

  // 8×8 Bayer thresholds, row-major (same matrix as the reference).
  var BAYER = [
    0, 32, 8, 40, 2, 34, 10, 42,
    48, 16, 56, 24, 50, 18, 58, 26,
    12, 44, 4, 36, 14, 46, 6, 38,
    60, 28, 52, 20, 62, 30, 54, 22,
    3, 35, 11, 43, 1, 33, 9, 41,
    51, 19, 59, 27, 49, 17, 57, 25,
    15, 47, 7, 39, 13, 45, 5, 37,
    63, 31, 55, 23, 61, 29, 53, 21
  ];

  function clamp01(value) { return value < 0 ? 0 : value > 1 ? 1 : value; }

  function smoothstep(edge0, edge1, x) {
    var t = clamp01((x - edge0) / (edge1 - edge0));
    return t * t * (3 - 2 * t);
  }

  function formatDuration(total) {
    var minutes = Math.floor(total / 60);
    var seconds = total % 60;
    return minutes + ':' + (seconds < 10 ? '0' : '') + seconds;
  }

  function esc(text) {
    return String(text).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function markup(cfg) {
    var agent = esc(cfg.agent);
    var agentAttr = esc(cfg.agent);
    var p = esc(cfg.id);
    var first = cfg.turns[0];
    var stepHtml = (cfg.steps || []).map(function (label, i) {
      return '<li data-ended-step="' + (i === 0 ? 'sent' : 'resumed') + '"><span class="ended-tick" aria-hidden="true"><svg viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="m2.5 6.3 2.3 2.3 4.7-5"/></svg></span>' + esc(label) + '</li>';
    }).join('');
    return '' +
      '<div class="screen" role="group" aria-label="Ongoing call with ' + agentAttr + '">' +
        '<div class="statusbar" aria-hidden="true">' +
          '<span>9:41</span>' +
          '<span class="sysicons">' +
            '<svg width="14" height="11" viewBox="0 0 14 11" fill="currentColor"><rect x="0" y="7" width="2.2" height="4" rx=".6"/><rect x="3.6" y="5.2" width="2.2" height="5.8" rx=".6"/><rect x="7.2" y="3.2" width="2.2" height="7.8" rx=".6"/><rect x="10.8" y=".8" width="2.2" height="10.2" rx=".6"/></svg>' +
            '<svg width="14" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M2 8.5a15 15 0 0 1 20 0"/><path d="M5.5 12.5a10 10 0 0 1 13 0"/><path d="M9 16.5a5 5 0 0 1 6 0"/><circle cx="12" cy="20" r="1" fill="currentColor" stroke="none"/></svg>' +
            '<svg width="20" height="11" viewBox="0 0 24 12" fill="none"><rect x=".6" y=".6" width="20" height="10.8" rx="2.4" stroke="currentColor" stroke-opacity=".5"/><rect x="3" y="3" width="13" height="6" rx="1.2" fill="currentColor"/><path d="M22.5 4.2v3.6" stroke="currentColor" stroke-opacity=".5" stroke-linecap="round" stroke-width="1.6"/></svg>' +
          '</span>' +
        '</div>' +
        '<div class="app">' +
          '<canvas class="wave wave-top" data-wave="ai" width="360" height="180" aria-hidden="true"></canvas>' +
          '<canvas class="wave wave-bottom" data-wave="human" width="360" height="180" aria-hidden="true"></canvas>' +
          '<header class="callhead">' +
            '<svg class="mark" viewBox="0 0 1024 1024" aria-hidden="true"><use href="' + esc(cfg.mark || '#phone-mark') + '"/></svg>' +
            '<div class="who">' +
              '<p class="name">' + agent + '</p>' +
              '<p class="presence"><span class="presence-dot" data-dot></span><span data-presence>AI speaking</span></p>' +
            '</div>' +
            '<p class="duration" data-duration aria-hidden="true">' + formatDuration(cfg.seconds) + '</p>' +
          '</header>' +
          '<main class="live" data-live tabindex="-1">' +
            '<p class="prev" data-prev aria-hidden="true"></p>' +
            '<div class="now" data-now aria-live="polite" aria-atomic="true">' +
              '<p class="speaker" data-speaker>' + (first.speaker === 'ai' ? agent : 'You') + '</p>' +
              '<p class="caption" data-caption>' + esc(first.text) + '</p>' +
            '</div>' +
            '<div class="hidden-state" data-hidden-state>' +
              '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68"/><path d="M6.61 6.61A13.53 13.53 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61"/><path d="M9.88 9.88a3 3 0 1 0 4.24 4.24"/><path d="m2 2 20 20"/></svg>' +
              '<p>Transcript hidden</p><span>The call is still live.</span>' +
              '<button class="show-transcript" type="button" data-show-transcript>Show transcript</button>' +
            '</div>' +
          '</main>' +
          '<div class="replybar">' +
            '<form class="stage-composer" data-stage-composer hidden>' +
              '<div class="stage-field">' +
                '<span class="stage-ghost" data-stage-ghost aria-hidden="true">' + esc((cfg.ghostLines && cfg.ghostLines[0]) || ('Message ' + cfg.agent)) + '</span>' +
                '<textarea class="stage-input" data-stage-input rows="1" maxlength="400" enterkeyhint="send" autocomplete="off" autocapitalize="sentences" spellcheck="true" aria-label="Message ' + agentAttr + '"></textarea>' +
              '</div>' +
            '</form>' +
          '</div>' +
          '<div class="ended" data-ended hidden>' +
            '<div class="ended-copy" role="status">' +
              '<p class="ended-title">Call ended</p>' +
              '<p class="ended-duration">Duration <span data-ended-duration>' + formatDuration(cfg.seconds) + '</span></p>' +
              '<p class="ended-decision">' + esc(cfg.decision || '') + '</p>' +
              '<ul class="ended-steps" data-ended-steps>' + stepHtml + '</ul>' +
            '</div>' +
            '<button class="replay" type="button" data-replay>Replay</button>' +
          '</div>' +
          '<div class="controls" data-controls>' +
            '<button class="control" type="button" data-mute data-muted="false" aria-label="Mute AI voice">' +
              '<span class="disc">' +
                '<svg class="i-unmuted" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 4.7a.7.7 0 0 0-1.2-.5L6.4 7.6a1.4 1.4 0 0 1-1 .4H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.4a1.4 1.4 0 0 1 1 .4l3.4 3.4a.7.7 0 0 0 1.2-.5z"/><path d="M16 9a5 5 0 0 1 0 6"/><path d="M19.4 18.4a9 9 0 0 0 0-12.8"/></svg>' +
                '<svg class="i-muted" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 4.7a.7.7 0 0 0-1.2-.5L6.4 7.6a1.4 1.4 0 0 1-1 .4H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.4a1.4 1.4 0 0 1 1 .4l3.4 3.4a.7.7 0 0 0 1.2-.5z"/><line x1="22" x2="16" y1="9" y2="15"/><line x1="16" x2="22" y1="9" y2="15"/></svg>' +
              '</span>' +
              '<span data-mute-label>Mute</span>' +
            '</button>' +
            '<button class="control" type="button" data-audio aria-haspopup="dialog" aria-label="Audio output: Speaker">' +
              '<span class="disc">' +
                '<span class="audio-glyph" data-audio-glyph data-glyph-route="speaker">' +
                  '<svg class="g-earpiece" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 4h3l2 5-2 1.5a12 12 0 0 0 5.5 5.5L15 14l5 2v3a2 2 0 0 1-2 2A18 18 0 0 1 3 6a2 2 0 0 1 2-2z"/></svg>' +
                  '<svg class="g-speaker" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="8" y="3" width="8" height="18" rx="2"/><path d="M11 18h2"/><path d="M5 8.5a7 7 0 0 0 0 7"/><path d="M19 8.5a7 7 0 0 1 0 7"/></svg>' +
                  '<svg class="g-bluetooth" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m7 7 10 10-5 5V2l5 5L7 17"/></svg>' +
                '</span>' +
              '</span>' +
              '<span>Audio</span>' +
            '</button>' +
            '<button class="control" type="button" data-more aria-haspopup="dialog" aria-expanded="false" aria-label="More call options">' +
              '<span class="disc">' +
                '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="5" cy="12" r="1.7"/><circle cx="12" cy="12" r="1.7"/><circle cx="19" cy="12" r="1.7"/></svg>' +
              '</span>' +
              '<span>More</span>' +
            '</button>' +
            '<button class="control control-end" type="button" data-end aria-label="End call">' +
              '<span class="disc">' +
                '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M6.62 10.79c1.44 2.83 3.76 5.14 6.59 6.59l2.2-2.2c.27-.27.67-.36 1.02-.24 1.12.37 2.33.57 3.57.57.55 0 1 .45 1 1V20c0 .55-.45 1-1 1-9.39 0-17-7.61-17-17 0-.55.45-1 1-1h3.5c.55 0 1 .45 1 1 0 1.25.2 2.45.57 3.57.11.35.03.74-.25 1.02l-2.2 2.2z"/></svg>' +
              '</span>' +
              '<span>End</span>' +
            '</button>' +
          '</div>' +
        '</div>' +
        '<div class="sheet" data-sheet="more" role="dialog" aria-modal="true" aria-labelledby="' + p + '-options-title" hidden>' +
          '<div class="sheet-scrim" data-close-sheet></div>' +
          '<div class="sheet-panel">' +
            '<div class="sheet-handle" aria-hidden="true"></div>' +
            '<h3 id="' + p + '-options-title">Call options</h3>' +
            '<ul class="sheet-list">' +
              '<li><button class="sheet-row" type="button" data-open-composer>' +
                '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/></svg>' +
                '<span>Type a message</span>' +
                '<svg class="row-chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 6 6 6-6 6"/></svg>' +
              '</button></li>' +
              '<li><button class="sheet-row" type="button" data-open-audio aria-haspopup="dialog">' +
                '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 4.7a.7.7 0 0 0-1.2-.5L6.4 7.6a1.4 1.4 0 0 1-1 .4H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.4a1.4 1.4 0 0 1 1 .4l3.4 3.4a.7.7 0 0 0 1.2-.5z"/><path d="M16 9a5 5 0 0 1 0 6"/><path d="M19.4 18.4a9 9 0 0 0 0-12.8"/></svg>' +
                '<span>Audio output</span>' +
                '<span class="row-value" data-route-value>Speaker</span>' +
                '<svg class="row-chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 6 6 6-6 6"/></svg>' +
              '</button></li>' +
              '<li><button class="sheet-row" type="button" data-repeat>' +
                '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 12a9 9 0 1 0 3-6.7"/><path d="M3 4v5h5"/></svg>' +
                '<span>Repeat last line</span>' +
              '</button></li>' +
              '<li><button class="sheet-row" type="button" role="switch" aria-checked="true" data-transcript-toggle>' +
                '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/></svg>' +
                '<span>Transcript</span>' +
                '<span class="switch" aria-hidden="true"></span>' +
              '</button></li>' +
            '</ul>' +
          '</div>' +
        '</div>' +
        '<div class="sheet" data-sheet="audio" role="dialog" aria-modal="true" aria-labelledby="' + p + '-audio-title" hidden>' +
          '<div class="sheet-scrim" data-close-sheet></div>' +
          '<div class="sheet-panel">' +
            '<div class="sheet-handle" aria-hidden="true"></div>' +
            '<h3 id="' + p + '-audio-title">Audio output</h3>' +
            '<div class="sheet-list" role="radiogroup" aria-label="Audio output">' +
              '<button class="sheet-row route-row" type="button" role="radio" aria-checked="false" data-route="earpiece">' +
                '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 4h3l2 5-2 1.5a12 12 0 0 0 5.5 5.5L15 14l5 2v3a2 2 0 0 1-2 2A18 18 0 0 1 3 6a2 2 0 0 1 2-2z"/></svg>' +
                '<span class="route-copy"><span class="route-name">Phone earpiece</span><span class="route-sub">Private</span></span>' +
                '<svg class="route-check" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m20 6-11 11-5-5"/></svg>' +
              '</button>' +
              '<button class="sheet-row route-row" type="button" role="radio" aria-checked="true" data-route="speaker">' +
                '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 4.7a.7.7 0 0 0-1.2-.5L6.4 7.6a1.4 1.4 0 0 1-1 .4H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.4a1.4 1.4 0 0 1 1 .4l3.4 3.4a.7.7 0 0 0 1.2-.5z"/><path d="M16 9a5 5 0 0 1 0 6"/><path d="M19.4 18.4a9 9 0 0 0 0-12.8"/></svg>' +
                '<span class="route-copy"><span class="route-name">Speaker</span><span class="route-sub">Hands-free</span></span>' +
                '<svg class="route-check" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m20 6-11 11-5-5"/></svg>' +
              '</button>' +
              '<button class="sheet-row route-row" type="button" role="radio" aria-checked="false" data-route="bluetooth">' +
                '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 14v-2a8 8 0 0 1 16 0v2"/><rect x="2.5" y="14" width="4.5" height="7" rx="2"/><rect x="17" y="14" width="4.5" height="7" rx="2"/></svg>' +
                '<span class="route-copy"><span class="route-name">Pixel Buds Pro</span><span class="route-sub">Bluetooth · Connected</span></span>' +
                '<svg class="route-check" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m20 6-11 11-5-5"/></svg>' +
              '</button>' +
            '</div>' +
          '</div>' +
        '</div>' +
        '<div class="thread" data-thread role="dialog" aria-modal="true" aria-labelledby="' + p + '-thread-title" tabindex="-1" hidden>' +
          '<div class="thread-panel">' +
            '<div class="thread-handle" aria-hidden="true"></div>' +
            '<div class="thread-head">' +
              '<div class="thread-heading">' +
                '<p class="thread-title" id="' + p + '-thread-title">Conversation</p>' +
                '<p class="thread-sub" data-thread-sub>6 messages</p>' +
              '</div>' +
              '<button class="thread-close" type="button" data-close-thread aria-label="Close conversation">' +
                '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>' +
              '</button>' +
            '</div>' +
            '<div class="thread-scroll" data-thread-scroll><ol class="thread-list" data-thread-list></ol></div>' +
            '<button class="jump-live" type="button" data-jump-live hidden>' +
              '<span>Jump to live</span>' +
              '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 5v14"/><path d="m19 12-7 7-7-7"/></svg>' +
            '</button>' +
            '<form class="thread-compose" data-composer>' +
              '<input class="thread-input" data-thread-input type="text" placeholder="Message ' + agentAttr + '" aria-label="Message ' + agentAttr + '" autocomplete="off" enterkeyhint="send" maxlength="400">' +
              '<button class="send" type="submit" data-send aria-label="Send message" disabled>' +
                '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 19V5"/><path d="m5 12 7-7 7 7"/></svg>' +
              '</button>' +
            '</form>' +
          '</div>' +
        '</div>' +
      '</div>';
  }

  function create(host, cfg) {
    var agent = cfg.agent;
    var turns = cfg.turns.map(function (t) { return { speaker: t.speaker, text: t.text }; });
    var startSeconds = cfg.seconds;
    var seed = (cfg.seed || []).slice();
    var ghostLines = cfg.ghostLines || [
      'Message ' + agent,
      'Type a reply',
      'Ask a question',
      'Say it another way'
    ];
    var reduceQuery = window.matchMedia('(prefers-reduced-motion: reduce)');

    host.innerHTML = markup(cfg);
    var root = host;

    function q(sel) { return root.querySelector(sel); }
    function qa(sel) { return Array.prototype.slice.call(root.querySelectorAll(sel)); }

    var app = q('.app');
    var live = q('[data-live]');
    var prevEl = q('[data-prev]');
    var nowEl = q('[data-now]');
    var speakerEl = q('[data-speaker]');
    var captionEl = q('[data-caption]');
    var dotEl = q('[data-dot]');
    var presenceEl = q('[data-presence]');
    var durationEl = q('[data-duration]');
    var muteBtn = q('[data-mute]');
    var muteLabel = q('[data-mute-label]');
    var endBtn = q('[data-end]');
    var moreBtn = q('[data-more]');
    var controls = q('[data-controls]');
    var endedEl = q('[data-ended]');
    var endedDurationEl = q('[data-ended-duration]');
    var endedTitleEl = q('.ended-title');
    var endedStepEls = qa('[data-ended-step]');
    var replayBtn = q('[data-replay]');
    var moreSheet = q('[data-sheet="more"]');
    var audioSheet = q('[data-sheet="audio"]');
    var audioBtn = q('[data-audio]');
    var audioGlyph = q('[data-audio-glyph]');
    var routeRows = qa('[data-route]');
    var routeValueEl = q('[data-route-value]');
    var transcriptToggle = q('[data-transcript-toggle]');
    var showTranscriptBtn = q('[data-show-transcript]');
    var stageComposer = q('[data-stage-composer]');
    var stageInput = q('[data-stage-input]');
    var stageGhost = q('[data-stage-ghost]');
    var stageField = q('.stage-field');
    var threadEl = q('[data-thread]');
    var threadScroll = q('[data-thread-scroll]');
    var threadList = q('[data-thread-list]');
    var threadSub = q('[data-thread-sub]');
    var threadCloseBtn = q('[data-close-thread]');
    var threadInput = q('[data-thread-input]');
    var composerForm = q('[data-composer]');
    var sendBtn = q('[data-send]');
    var jumpBtn = q('[data-jump-live]');

    var state = {
      turn: 0,
      speaker: null,
      muted: false,
      ended: false,
      hidden: false,
      route: 'speaker',
      seconds: startSeconds,
      lastText: '',
      running: false,
      paused: false,
      complete: false,
      reduced: reduceQuery.matches,
      lastActivity: 0
    };

    var timers = [];
    var raf = 0;
    var lastFrame = 0;
    var clock = 0;
    var durationTimer = 0;
    var threadOpen = false;
    var threadTimer = 0;
    var threadFocusTimer = 0;
    var threadOpener = null;
    var composerOpen = false;
    var composerTimer = 0;
    var ghostTimer = 0;
    var ghostFadeTimer = 0;
    var ghostIndex = 0;
    var vanishRaf = 0;
    var vanishCanvas = null;
    var vanishRunning = false;

    /* Timers remember their due time so pause keeps the remaining delay
       and resume continues from the same point. */
    function later(fn, ms) {
      var task = { fn: fn, due: performance.now() + ms, remaining: ms, id: 0 };
      task.run = function () {
        var i = timers.indexOf(task);
        if (i >= 0) timers.splice(i, 1);
        task.id = 0;
        fn();
      };
      task.id = window.setTimeout(task.run, ms);
      timers.push(task);
      return task.id;
    }
    function clearTimers() {
      for (var i = 0; i < timers.length; i++) {
        if (timers[i].id) window.clearTimeout(timers[i].id);
      }
      timers = [];
    }
    function pauseTimers() {
      var now = performance.now();
      for (var i = 0; i < timers.length; i++) {
        var task = timers[i];
        if (!task.id) continue;
        window.clearTimeout(task.id);
        task.id = 0;
        task.remaining = Math.max(0, task.due - now);
      }
    }
    function resumeTimers() {
      var now = performance.now();
      for (var i = 0; i < timers.length; i++) {
        var task = timers[i];
        if (task.id) continue;
        task.due = now + task.remaining;
        task.id = window.setTimeout(task.run, task.remaining);
      }
    }

    // Voice field: one edge-anchored dither field per canvas.
    function VoiceField(canvas, side, rgb, fieldSeed) {
      this.canvas = canvas;
      this.side = side;
      this.rgb = rgb;
      this.seed = fieldSeed;
      this.tmp = document.createElement('canvas');
      this.env = 0;
      this.level = 0;
      this.phase = side === 'ai' ? 0.6 : 2.4;
      this.configure();
    }
    VoiceField.prototype.configure = function () {
      var dpr = Math.min(window.devicePixelRatio || 1, 2.5);
      this.dpr = dpr;
      this.canvas.width = Math.round(360 * dpr);
      this.canvas.height = Math.round(180 * dpr);
      this.ctx = this.canvas.getContext('2d');
      this.ctx.imageSmoothingEnabled = false;
      this.cols = Math.ceil(360 / CELL);
      this.rows = Math.ceil(180 / CELL);
      this.tmp.width = this.cols;
      this.tmp.height = this.rows;
      this.tmpCtx = this.tmp.getContext('2d');
      this.image = this.tmpCtx.createImageData(this.cols, this.rows);
    };
    VoiceField.prototype.step = function (dt, target) {
      var bodyTarget = target > 0.02 ? clamp01(0.55 + 0.45 * target) : 0;
      var bodyTau = bodyTarget > this.env ? 0.16 : 0.34;
      this.env += (bodyTarget - this.env) * (1 - Math.exp(-dt / bodyTau));
      var crestTau = target > this.level ? 0.05 : 0.12;
      this.level += (target - this.level) * (1 - Math.exp(-dt / crestTau));
      if (target === 0) {
        if (this.env < 0.001) this.env = 0;
        if (this.level < 0.001) this.level = 0;
      }
      this.phase += dt * (0.30 + 0.55 * this.env + 0.85 * this.level);
      this.render(this.env, this.level);
    };
    VoiceField.prototype.render = function (env, level) {
      if (level === undefined) level = env;
      var cols = this.cols;
      var rows = this.rows;
      var data = this.image.data;
      var isAi = this.side === 'ai';
      var idleBase = rows * (isAi ? 0.34 : 0.66);
      var loudBase = rows * (isAi ? 0.80 : 0.20);
      var base = idleBase + (loudBase - idleBase) * env;
      var amp = 0.9 + 9.2 * level;
      var alpha = Math.round(IDLE_ALPHA + (ACTIVE_ALPHA - IDLE_ALPHA) * env);
      var dir = isAi ? 1 : -1;
      var r = this.rgb[0];
      var g = this.rgb[1];
      var b = this.rgb[2];
      var fieldSeed = this.seed;
      var phase = this.phase;

      for (var cx = 0; cx < cols; cx++) {
        var u = cols > 1 ? cx / (cols - 1) : 0;
        var wave =
          Math.sin(u * 12.6 + phase * 1.15 + fieldSeed) * 0.54 +
          Math.sin(u * 20.9 - phase * 0.80 + fieldSeed * 2.1) * 0.26 +
          Math.sin(u * 33.4 + phase * 0.55 + fieldSeed * 0.7) * 0.12 +
          Math.sin(u * 47.0 - phase * 1.9 + fieldSeed * 2.6) * 0.08 * level;
        var boundary = base + dir * wave * amp;
        boundary = isAi ? Math.min(rows - 1, Math.max(1, boundary)) :
          Math.max(1, Math.min(rows - 1, boundary));
        var span = isAi ? boundary : rows - boundary;

        for (var cy = 0; cy < rows; cy++) {
          var d = isAi ? (boundary - cy) / span : (cy - boundary) / span;
          var cov = d <= 0 ? 0 : 0.06 + 0.88 * smoothstep(0, 0.62, d);
          var on = cov > BAYER[((cy & 7) << 3) | (cx & 7)] / 64;
          var index = (cy * cols + cx) << 2;
          data[index] = r;
          data[index + 1] = g;
          data[index + 2] = b;
          data[index + 3] = on ? alpha : 0;
        }
      }

      this.tmpCtx.putImageData(this.image, 0, 0);
      var ctx = this.ctx;
      var dpr = this.dpr;
      ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
      ctx.drawImage(this.tmp, 0, 0, cols, rows, 0, 0, cols * CELL * dpr, rows * CELL * dpr);
    };

    var thread = seed.slice();
    var aiField = new VoiceField(q('[data-wave="ai"]'), 'ai', [121, 103, 222], 0.8);
    var humanField = new VoiceField(q('[data-wave="human"]'), 'human', [239, 233, 223], 2.9);

    function speechLevel(t, fieldSeed) {
      var gate = smoothstep(-0.45, 0.2, Math.sin(t * 0.67 + fieldSeed * 1.7));
      var syllable = 0.5 + 0.5 * Math.sin(
        t * Math.PI * 8.2 + Math.sin(t * 1.15 + fieldSeed) * 1.6
      );
      var phrase = 0.62 + 0.38 * Math.sin(t * 0.33 + fieldSeed * 2.2);
      return clamp01(0.16 + 0.84 * gate * phrase * (0.3 + 0.7 * syllable));
    }

    function paintPresence() {
      if (state.ended) {
        dotEl.style.backgroundColor = MUTED_DOT;
        presenceEl.textContent = 'Call ended';
      } else if (state.speaker === 'ai') {
        dotEl.style.backgroundColor = state.muted ? IDLE_AMBER : AI_DOT;
        presenceEl.textContent = state.muted ? 'AI muted' : 'AI speaking';
      } else if (state.speaker === 'human') {
        dotEl.style.backgroundColor = HUMAN_DOT;
        presenceEl.textContent = 'Listening to you';
      } else {
        dotEl.style.backgroundColor = MUTED_DOT;
        presenceEl.textContent = 'Connected';
      }
      if (threadOpen) renderThread();
    }

    function paintTurn(index, animate) {
      var turn = turns[index];
      state.turn = index;
      prevEl.textContent = state.lastText;
      prevEl.style.opacity = state.lastText ? '0.45' : '0';
      speakerEl.textContent = turn.speaker === 'ai' ? agent : 'You';
      captionEl.textContent = turn.text;
      live.setAttribute('data-speaker', turn.speaker);
      state.lastText = turn.text;
      recordTurn(turn);
      if (animate && !state.reduced) {
        nowEl.classList.remove('swap');
        void nowEl.offsetWidth;
        nowEl.classList.add('swap');
      }
    }

    function turnDuration(turn) {
      var words = turn.text.trim().split(/\s+/).length;
      var wordsPerSecond = turn.speaker === 'ai' ? 2.55 : 3.05;
      return Math.min(5800, Math.max(2400, (words / wordsPerSecond) * 1000 + 950));
    }

    function clockLabel(at) {
      var total = 9 * 3600 + 40 * 60 + Math.round(at);
      var hours = Math.floor(total / 3600) % 24;
      var minutes = Math.floor(total / 60) % 60;
      var h12 = hours % 12 || 12;
      return h12 + ':' + (minutes < 10 ? '0' : '') + minutes;
    }

    function recordTurn(turn) {
      var last = thread[thread.length - 1];
      if (last && last.speaker === turn.speaker && last.text === turn.text) return;
      thread.push({ speaker: turn.speaker, text: turn.text, at: state.seconds });
      if (thread.length > 80) thread.shift();
      if (threadOpen) renderThread();
    }

    function isPinned() {
      return threadScroll.scrollHeight -
        threadScroll.scrollTop -
        threadScroll.clientHeight < 28;
    }
    function updateJump() { jumpBtn.hidden = !threadOpen || isPinned(); }

    function renderThread(forceScroll) {
      var stick = typeof forceScroll === 'boolean' ? forceScroll : isPinned();
      var anchor = threadScroll.scrollTop;
      threadList.textContent = '';
      for (var i = 0; i < thread.length; i++) {
        var message = thread[i];
        var isLive = !state.ended && state.speaker === message.speaker &&
          i === thread.length - 1;
        var item = document.createElement('li');
        item.className = 'msg';
        item.setAttribute('data-speaker', message.speaker);
        item.setAttribute('data-live', String(isLive));
        var meta = document.createElement('p');
        meta.className = 'msg-meta';
        if (isLive) {
          var dot = document.createElement('span');
          dot.className = 'msg-dot';
          meta.appendChild(dot);
        }
        var who = document.createElement('span');
        who.className = 'msg-who';
        who.textContent = message.speaker === 'ai' ? agent : 'You';
        var time = document.createElement('span');
        time.className = 'msg-time';
        time.textContent = clockLabel(message.at);
        meta.appendChild(who);
        meta.appendChild(time);
        var text = document.createElement('p');
        text.className = 'msg-text';
        text.textContent = message.text;
        item.appendChild(meta);
        item.appendChild(text);
        threadList.appendChild(item);
      }
      threadSub.textContent = thread.length + (thread.length === 1 ? ' message' : ' messages');
      if (stick) threadScroll.scrollTop = threadScroll.scrollHeight;
      else threadScroll.scrollTop = anchor;
      updateJump();
    }

    function openThread(options) {
      options = options || {};
      if (state.ended || threadOpen) return;
      if (composerOpen) closeComposer(true);
      threadOpen = true;
      threadOpener = options.opener || document.activeElement;
      threadEl.hidden = false;
      app.inert = true;
      renderThread(true);
      window.requestAnimationFrame(function () {
        if (threadOpen) threadEl.classList.add('open');
      });
      window.clearTimeout(threadFocusTimer);
      threadFocusTimer = window.setTimeout(function () {
        if (!threadOpen) return;
        if (options.compose) threadInput.focus({ preventScroll: true });
        else threadEl.focus({ preventScroll: true });
      }, 90);
    }

    function closeThread(instant) {
      if (!threadOpen) return;
      threadOpen = false;
      window.clearTimeout(threadTimer);
      window.clearTimeout(threadFocusTimer);
      threadEl.classList.remove('open');
      var finish = function () {
        threadEl.hidden = true;
        syncInert();
        var opener = threadOpener;
        threadOpener = null;
        if (opener && opener.focus) opener.focus({ preventScroll: true });
      };
      if (instant || state.reduced) finish();
      else threadTimer = window.setTimeout(finish, 280);
    }

    function sendMessage(raw) {
      if (state.ended || !state.running) return;
      var text = raw.trim().slice(0, 400);
      if (!text) return;
      clearTimers();
      state.complete = false;
      var previous = captionEl.textContent;
      thread.push({ speaker: 'human', text: text, at: state.seconds });
      state.lastText = text;
      prevEl.textContent = previous;
      prevEl.style.opacity = previous ? '0.45' : '0';
      speakerEl.textContent = 'You';
      captionEl.textContent = text;
      live.setAttribute('data-speaker', 'human');
      state.speaker = 'human';
      paintPresence();
      if (threadOpen) renderThread(true);
      if (state.reduced) { freezeStill(); return; }
      later(function () {
        state.speaker = null;
        paintPresence();
        later(function () {
          if (state.ended) return;
          startTurn(nextAiTurn(state.turn), false);
        }, 620);
      }, 1700);
    }

    function nextAiTurn(from) {
      for (var i = 1; i <= turns.length; i++) {
        var index = (from + i) % turns.length;
        if (turns[index].speaker === 'ai') return index;
      }
      return (from + 1) % turns.length;
    }

    function repeatLast() {
      if (state.ended || !state.running) return;
      var lastAi = null;
      for (var i = thread.length - 1; i >= 0; i--) {
        if (thread[i].speaker === 'ai') { lastAi = thread[i]; break; }
      }
      if (!lastAi) return;
      clearTimers();
      state.complete = false;
      var previous = captionEl.textContent;
      prevEl.textContent = previous;
      prevEl.style.opacity = previous ? '0.45' : '0';
      state.lastText = lastAi.text;
      speakerEl.textContent = agent;
      captionEl.textContent = lastAi.text;
      live.setAttribute('data-speaker', 'ai');
      state.speaker = 'ai';
      paintPresence();
      if (threadOpen) renderThread(true);
      if (state.reduced) { freezeStill(); return; }
      later(function () {
        state.speaker = null;
        paintPresence();
        later(function () {
          if (!state.ended) startTurn(nextAiTurn(state.turn), false);
        }, 620);
      }, 2400);
    }

    function startTurn(index, first) {
      clearTimers();
      if (state.ended || !state.running) return;
      var turn = turns[index];
      paintTurn(index, !first);
      state.speaker = turn.speaker;
      paintPresence();
      later(function () {
        state.speaker = null;
        paintPresence();
        if (index === turns.length - 1) {
          /* One pass through the script; the page presses End. */
          state.complete = true;
          if (cfg.onComplete) cfg.onComplete();
          return;
        }
        later(function () {
          if (state.ended || !state.running) return;
          startTurn((index + 1) % turns.length, false);
        }, 520);
      }, turnDuration(turn));
    }

    function frame(now) {
      if (state.reduced || state.paused) return;
      var dt = lastFrame ? Math.min(0.05, (now - lastFrame) / 1000) : 0.016;
      lastFrame = now;
      clock += dt;
      var aiTarget = 0;
      var humanTarget = 0;
      if (!state.ended) {
        if (state.speaker === 'ai' && !state.muted) aiTarget = speechLevel(clock, 0.8);
        if (state.speaker === 'human') humanTarget = speechLevel(clock, 2.9);
      }
      aiField.step(dt, aiTarget);
      humanField.step(dt, humanTarget);
      raf = window.requestAnimationFrame(frame);
    }

    function startDuration() {
      if (state.reduced || state.paused || durationTimer) return;
      durationTimer = window.setInterval(function () {
        if (state.ended || state.reduced || state.paused) return;
        state.seconds += 1;
        durationEl.textContent = formatDuration(state.seconds);
      }, 1000);
    }
    function stopDuration() {
      if (!durationTimer) return;
      window.clearInterval(durationTimer);
      durationTimer = 0;
    }

    function setMuted(muted) {
      state.muted = muted;
      muteBtn.setAttribute('data-muted', String(muted));
      muteLabel.textContent = muted ? 'Unmute' : 'Mute';
      muteBtn.setAttribute('aria-label', muted ? 'Unmute AI voice' : 'Mute AI voice');
      paintPresence();
    }

    function setTranscriptShown(shown) {
      state.hidden = !shown;
      live.classList.toggle('is-hidden', !shown);
      transcriptToggle.setAttribute('aria-checked', String(shown));
    }

    var openSheetEl = null;
    var sheetOpener = null;
    var sheetTimer = 0;
    var sheetFocusTimer = 0;

    function syncInert() { app.inert = !!openSheetEl || threadOpen; }

    function openSheet(el, focusEl) {
      window.clearTimeout(sheetTimer);
      window.clearTimeout(sheetFocusTimer);
      if (!openSheetEl) sheetOpener = document.activeElement;
      openSheetEl = el;
      el.hidden = false;
      if (el === moreSheet) moreBtn.setAttribute('aria-expanded', 'true');
      syncInert();
      window.requestAnimationFrame(function () {
        if (openSheetEl === el) el.classList.add('open');
      });
      sheetFocusTimer = window.setTimeout(function () {
        if (openSheetEl !== el) return;
        var target = focusEl || el.querySelector('.sheet-row');
        if (target) target.focus({ preventScroll: true });
      }, 80);
    }

    function closeSheet(instant) {
      var el = openSheetEl;
      if (!el) return;
      openSheetEl = null;
      window.clearTimeout(sheetTimer);
      window.clearTimeout(sheetFocusTimer);
      el.classList.remove('open');
      var finish = function () {
        el.hidden = true;
        if (el === moreSheet) moreBtn.setAttribute('aria-expanded', 'false');
        syncInert();
        if (!openSheetEl && !threadOpen && sheetOpener) {
          var opener = sheetOpener;
          sheetOpener = null;
          if (opener.focus) opener.focus({ preventScroll: true });
        }
      };
      if (instant || state.reduced) finish();
      else sheetTimer = window.setTimeout(finish, 260);
    }

    /* Stage composer ---------------------------------------------------- */
    var COMPOSER_MAX = 88;

    function sizeComposer() {
      stageInput.style.height = 'auto';
      var next = Math.max(22, Math.min(stageInput.scrollHeight, COMPOSER_MAX));
      stageInput.style.height = next + 'px';
      stageInput.style.overflowY = stageInput.scrollHeight > COMPOSER_MAX ? 'auto' : 'hidden';
    }
    function syncGhost() {
      var empty = stageInput.value.length === 0 && !vanishRunning;
      stageGhost.style.opacity = empty && composerOpen ? '1' : '0';
    }
    function rotateGhost() {
      if (state.reduced) { stopGhost(); return; }
      if (!composerOpen || vanishRunning || stageInput.value.length > 0 || document.hidden) return;
      stageGhost.style.opacity = '0';
      window.clearTimeout(ghostFadeTimer);
      ghostFadeTimer = window.setTimeout(function () {
        if (!composerOpen || vanishRunning) return;
        ghostIndex = (ghostIndex + 1) % ghostLines.length;
        stageGhost.textContent = ghostLines[ghostIndex];
        if (stageInput.value.length === 0) stageGhost.style.opacity = '1';
      }, 200);
    }
    function startGhost() {
      window.clearInterval(ghostTimer);
      ghostTimer = 0;
      if (state.reduced) return;
      ghostTimer = window.setInterval(rotateGhost, 4200);
    }
    function stopGhost() {
      window.clearInterval(ghostTimer);
      ghostTimer = 0;
      window.clearTimeout(ghostFadeTimer);
    }

    /* Send vanish ------------------------------------------------------- */
    function measureVanishLines(text, cs, width, lineHeight) {
      var mirror = document.createElement('div');
      mirror.setAttribute('aria-hidden', 'true');
      var s = mirror.style;
      s.position = 'absolute';
      s.top = '0';
      s.left = '-9999px';
      s.width = width + 'px';
      s.visibility = 'hidden';
      s.pointerEvents = 'none';
      s.margin = '0';
      s.padding = '0';
      s.border = '0';
      s.boxSizing = 'content-box';
      s.fontFamily = cs.fontFamily;
      s.fontSize = cs.fontSize;
      s.fontWeight = cs.fontWeight;
      s.fontStyle = cs.fontStyle;
      s.fontVariant = cs.fontVariant;
      s.letterSpacing = cs.letterSpacing;
      s.wordSpacing = cs.wordSpacing;
      s.direction = cs.direction;
      s.textTransform = cs.textTransform;
      s.textAlign = cs.textAlign;
      s.lineHeight = lineHeight + 'px';
      s.whiteSpace = 'pre-wrap';
      s.overflowWrap = 'break-word';
      s.wordBreak = 'normal';
      mirror.textContent = text;
      document.body.appendChild(mirror);
      var node = mirror.firstChild;
      var range = document.createRange();
      var lines = [];
      var current = '';
      var lastTop = null;
      for (var i = 0; i < text.length;) {
        if (text.charAt(i) === '\n') {
          lines.push(current); current = ''; lastTop = null; i += 1; continue;
        }
        var pair = text.charCodeAt(i) >= 0xD800 && text.charCodeAt(i) <= 0xDBFF;
        var step = pair ? 2 : 1;
        range.setStart(node, i);
        range.setEnd(node, Math.min(node.length, i + step));
        var rect = range.getBoundingClientRect();
        if (lastTop !== null && Math.abs(rect.top - lastTop) > 0.5) {
          lines.push(current); current = '';
        }
        current += text.slice(i, i + step);
        lastTop = rect.top;
        i += step;
      }
      lines.push(current);
      mirror.remove();
      return lines;
    }

    function removeVanishCanvas() {
      if (vanishCanvas) { vanishCanvas.remove(); vanishCanvas = null; }
      stageField.classList.remove('is-vanishing');
      stageField.classList.remove('is-settling');
    }
    function cancelVanish() {
      if (!vanishRunning && !vanishCanvas) {
        stageField.classList.remove('is-settling');
        return;
      }
      vanishRunning = false;
      if (vanishRaf) { window.cancelAnimationFrame(vanishRaf); vanishRaf = 0; }
      removeVanishCanvas();
      if (composerOpen) { sizeComposer(); syncGhost(); }
    }
    function finishVanish() {
      vanishRunning = false;
      vanishRaf = 0;
      removeVanishCanvas();
      if (composerOpen) {
        stageField.classList.add('is-settling');
        stageInput.style.height = '22px';
        stageInput.style.overflowY = 'hidden';
        syncGhost();
        window.setTimeout(function () { stageField.classList.remove('is-settling'); }, 240);
      }
    }
    function startVanish(text) {
      if (state.reduced) return false;
      var cs = window.getComputedStyle(stageInput);
      var dpr = Math.min(window.devicePixelRatio || 1, 3);
      var width = stageField.clientWidth;
      var height = stageField.clientHeight;
      var scrollTop = stageInput.scrollTop;
      var contentLeft = stageInput.offsetLeft + 14;
      var contentTop = stageInput.offsetTop;
      var contentWidth = Math.max(1, stageInput.clientWidth - 28);
      var contentHeight = Math.max(1, stageInput.clientHeight);
      var lineHeight = parseFloat(cs.lineHeight) || 22;
      var font = cs.fontStyle + ' ' + cs.fontVariant + ' ' + cs.fontWeight + ' ' +
        cs.fontSize + ' ' + cs.fontFamily;

      var canvas = document.createElement('canvas');
      canvas.className = 'stage-vanish';
      canvas.setAttribute('aria-hidden', 'true');
      canvas.width = Math.max(1, Math.round(width * dpr));
      canvas.height = Math.max(1, Math.round(height * dpr));
      canvas.style.width = width + 'px';
      canvas.style.height = height + 'px';

      var ctx = canvas.getContext('2d');
      if (!ctx) return false;
      ctx.scale(dpr, dpr);
      ctx.font = font;
      ctx.fillStyle = cs.color;
      ctx.textBaseline = 'alphabetic';

      var lines = measureVanishLines(text, cs, contentWidth, lineHeight);
      var metrics = ctx.measureText('Mg');
      var ascent = metrics.fontBoundingBoxAscent || metrics.actualBoundingBoxAscent || 15;
      var descent = metrics.fontBoundingBoxDescent || metrics.actualBoundingBoxDescent || 4;
      var baseline = contentTop - scrollTop + (lineHeight - ascent - descent) / 2 + ascent;
      ctx.save();
      ctx.beginPath();
      ctx.rect(contentLeft, contentTop, contentWidth, contentHeight);
      ctx.clip();
      for (var i = 0; i < lines.length; i++) {
        ctx.fillText(lines[i], contentLeft, baseline + i * lineHeight);
      }
      ctx.restore();

      var pixels = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
      var step = Math.max(1, Math.round(dpr));
      var particles = [];
      var maxX = 0;
      for (var y = 0; y < canvas.height; y += step) {
        for (var x = 0; x < canvas.width; x += step) {
          var index = (y * canvas.width + x) * 4;
          if (pixels[index + 3] <= 10) continue;
          var px = x / dpr;
          var py = y / dpr;
          particles.push({
            x: px, y: py, r: 1,
            color: 'rgba(' + pixels[index] + ',' + pixels[index + 1] + ',' +
              pixels[index + 2] + ',' + Math.round(pixels[index + 3] / 255 * 100) / 100 + ')'
          });
          if (px > maxX) maxX = px;
        }
      }
      if (!particles.length) return false;

      stageField.classList.remove('is-settling');
      stageGhost.style.opacity = '0';
      stageInput.value = '';
      stageField.appendChild(canvas);
      stageField.classList.add('is-vanishing');
      vanishCanvas = canvas;
      vanishRunning = true;
      stageInput.focus({ preventScroll: true });

      var pos = maxX;
      var last = 0;
      function vanishFrame(now) {
        if (!vanishRunning) return;
        var delta = last ? Math.min(48, now - last) : 16.67;
        last = now;
        var scale = delta / 16.67;
        pos -= 8 * scale;
        var next = [];
        for (var i = 0; i < particles.length; i++) {
          var particle = particles[i];
          if (particle.x < pos) { next.push(particle); continue; }
          if (particle.r <= 0.06) continue;
          particle.x += (Math.random() > 0.5 ? 1 : -1) * scale;
          particle.y += (Math.random() > 0.5 ? 1 : -1) * scale;
          particle.r -= (0.045 + Math.random() * 0.045) * scale;
          if (particle.r <= 0.06) continue;
          next.push(particle);
        }
        particles = next;
        ctx.clearRect(pos, 0, width - pos, height);
        for (var j = 0; j < particles.length; j++) {
          var item = particles[j];
          if (item.x <= pos) continue;
          ctx.fillStyle = item.color;
          ctx.fillRect(item.x, item.y, item.r, item.r);
        }
        if (pos > 0) vanishRaf = window.requestAnimationFrame(vanishFrame);
        else finishVanish();
      }
      vanishRaf = window.requestAnimationFrame(vanishFrame);
      return true;
    }

    function openComposer() {
      if (state.ended) return;
      cancelVanish();
      composerOpen = true;
      window.clearTimeout(composerTimer);
      stageComposer.hidden = false;
      app.classList.add('is-composing');
      sizeComposer();
      syncGhost();
      window.requestAnimationFrame(function () {
        if (composerOpen) stageComposer.classList.add('open');
      });
      stageInput.focus({ preventScroll: true });
      startGhost();
    }
    function closeComposer(instant) {
      if (!composerOpen) return;
      composerOpen = false;
      stopGhost();
      cancelVanish();
      if (document.activeElement === stageInput) stageInput.blur();
      stageComposer.classList.remove('open');
      app.classList.remove('is-composing');
      var finish = function () {
        stageComposer.hidden = true;
        stageInput.style.height = '';
        stageInput.style.overflowY = '';
      };
      window.clearTimeout(composerTimer);
      if (instant || state.reduced) finish();
      else composerTimer = window.setTimeout(finish, 220);
    }
    function submitComposer() {
      if (state.ended) return;
      var text = stageInput.value;
      if (!text.trim()) return;
      sendMessage(text);
      if (!startVanish(text)) {
        stageInput.value = '';
        sizeComposer();
        syncGhost();
        stageInput.focus({ preventScroll: true });
      }
    }
    function dismissSheetForComposer() {
      var el = openSheetEl;
      if (el) {
        openSheetEl = null;
        sheetOpener = null;
        window.clearTimeout(sheetTimer);
        window.clearTimeout(sheetFocusTimer);
        el.classList.remove('open');
        el.hidden = true;
        if (el === moreSheet) moreBtn.setAttribute('aria-expanded', 'false');
        syncInert();
      }
      openComposer();
    }

    function openAudioSheet() {
      var selected = audioSheet.querySelector('[aria-checked="true"]');
      if (openSheetEl === moreSheet) {
        window.clearTimeout(sheetTimer);
        window.clearTimeout(sheetFocusTimer);
        moreSheet.classList.remove('open');
        moreSheet.hidden = true;
        moreBtn.setAttribute('aria-expanded', 'false');
        openSheetEl = null;
        openSheet(audioSheet, selected);
        sheetOpener = moreBtn;
        return;
      }
      openSheet(audioSheet, selected);
    }

    var ROUTE_LABELS = {
      earpiece: 'Phone earpiece',
      speaker: 'Speaker',
      bluetooth: 'Pixel Buds Pro'
    };
    var ROUTE_SHORT = { earpiece: 'Earpiece', speaker: 'Speaker', bluetooth: 'Bluetooth' };

    function setRoute(route) {
      if (!ROUTE_LABELS[route]) return;
      state.route = route;
      for (var i = 0; i < routeRows.length; i++) {
        routeRows[i].setAttribute(
          'aria-checked',
          String(routeRows[i].getAttribute('data-route') === route)
        );
      }
      audioGlyph.setAttribute('data-glyph-route', route);
      audioBtn.setAttribute('aria-label', 'Audio output: ' + ROUTE_LABELS[route]);
      routeValueEl.textContent = ROUTE_SHORT[route];
    }

    function handleRouteKeys(event) {
      if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;
      var current = routeRows.indexOf(document.activeElement);
      if (current < 0) return;
      event.preventDefault();
      var step = event.key === 'ArrowDown' ? 1 : -1;
      var next = (current + step + routeRows.length) % routeRows.length;
      routeRows[next].focus();
      setRoute(routeRows[next].getAttribute('data-route'));
    }

    function trapFocus(container, event) {
      if (event.key !== 'Tab') return;
      var focusable = Array.prototype.slice.call(
        container.querySelectorAll('button:not([disabled]), input:not([disabled])')
      ).filter(function (el) { return el.offsetParent !== null; });
      if (!focusable.length) return;
      var first = focusable[0];
      var last = focusable[focusable.length - 1];
      if (event.shiftKey && (document.activeElement === first || document.activeElement === container)) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }

    /* Controls and listeners -------------------------------------------- */
    muteBtn.addEventListener('click', function () { setMuted(!state.muted); });
    moreBtn.addEventListener('click', function () { openSheet(moreSheet); });
    audioBtn.addEventListener('click', openAudioSheet);
    moreSheet.querySelector('[data-open-audio]').addEventListener('click', openAudioSheet);
    moreSheet.querySelector('[data-repeat]').addEventListener('click', function () {
      closeSheet(false);
      repeatLast();
    });
    moreSheet.querySelector('[data-close-sheet]').addEventListener('click', function () { closeSheet(false); });
    audioSheet.querySelector('[data-close-sheet]').addEventListener('click', function () { closeSheet(false); });
    audioSheet.addEventListener('keydown', function (event) {
      handleRouteKeys(event);
      trapFocus(audioSheet, event);
    });
    moreSheet.addEventListener('keydown', function (event) { trapFocus(moreSheet, event); });
    for (var r = 0; r < routeRows.length; r++) {
      routeRows[r].addEventListener('click', function (event) {
        setRoute(event.currentTarget.getAttribute('data-route'));
        window.setTimeout(function () {
          if (openSheetEl === audioSheet) closeSheet(false);
        }, 160);
      });
    }

    root.addEventListener('keydown', function (event) {
      if (event.key !== 'Escape') return;
      if (threadOpen) {
        event.preventDefault();
        closeThread(false);
      } else if (openSheetEl) {
        event.preventDefault();
        closeSheet(false);
      }
    });

    moreSheet.querySelector('[data-open-composer]').addEventListener('click', dismissSheetForComposer);
    stageComposer.addEventListener('submit', function (event) {
      event.preventDefault();
      submitComposer();
    });
    stageInput.addEventListener('input', function () {
      cancelVanish();
      sizeComposer();
      syncGhost();
    });
    stageInput.addEventListener('keydown', function (event) {
      if (event.key !== 'Enter' || event.shiftKey || event.isComposing || event.keyCode === 229) return;
      event.preventDefault();
      submitComposer();
    });
    stageInput.addEventListener('blur', function () {
      window.setTimeout(function () {
        if (!composerOpen) return;
        if (stageInput.value.length === 0 && document.activeElement !== stageInput) {
          closeComposer(false);
        }
      }, 140);
    });

    live.addEventListener('click', function (event) {
      if (state.hidden || event.target.closest('button')) return;
      openThread({ opener: live });
    });
    threadCloseBtn.addEventListener('click', function () { closeThread(false); });
    threadEl.addEventListener('keydown', function (event) { trapFocus(threadEl, event); });
    threadScroll.addEventListener('scroll', updateJump);
    jumpBtn.addEventListener('click', function () {
      threadScroll.scrollTo({
        top: threadScroll.scrollHeight,
        behavior: state.reduced ? 'auto' : 'smooth'
      });
    });
    composerForm.addEventListener('submit', function (event) {
      event.preventDefault();
      if (sendBtn.disabled) return;
      var value = threadInput.value;
      threadInput.value = '';
      sendBtn.disabled = true;
      sendMessage(value);
      threadInput.focus({ preventScroll: true });
    });
    threadInput.addEventListener('input', function () {
      sendBtn.disabled = threadInput.value.trim().length === 0;
    });
    transcriptToggle.addEventListener('click', function () {
      setTranscriptShown(transcriptToggle.getAttribute('aria-checked') !== 'true');
    });
    showTranscriptBtn.addEventListener('click', function () { setTranscriptShown(true); });

    function freezeStill() {
      clearTimers();
      if (raf) { window.cancelAnimationFrame(raf); raf = 0; }
      aiField.phase = 0.9;
      humanField.phase = 3.4;
      var aiOn = !state.ended && state.speaker === 'ai' && !state.muted;
      var humanOn = !state.ended && state.speaker === 'human';
      aiField.env = aiOn ? 0.86 : 0.05;
      humanField.env = humanOn ? 0.86 : 0.05;
      aiField.level = aiField.env;
      humanField.level = humanField.env;
      aiField.render(aiField.env, aiField.level);
      humanField.render(humanField.env, humanField.level);
    }
    function resumeMotion() {
      if (state.reduced || state.paused) return;
      lastFrame = 0;
      if (!raf) raf = window.requestAnimationFrame(frame);
    }

    function paintEndedSteps(instant) {
      for (var i = 0; i < endedStepEls.length; i++) endedStepEls[i].classList.remove('is-in');
      if (!endedStepEls.length) return;
      var immediate = instant || state.reduced || state.paused;
      if (immediate) {
        for (var j = 0; j < endedStepEls.length; j++) endedStepEls[j].classList.add('is-in');
        return;
      }
      later(function () { if (state.ended && endedStepEls[0]) endedStepEls[0].classList.add('is-in'); }, 180);
      for (var k = 1; k < endedStepEls.length; k++) {
        (function (el, delay) {
          later(function () { if (state.ended) el.classList.add('is-in'); }, delay);
        })(endedStepEls[k], 520 + k * 320);
      }
    }

    function syncEndedCopy() {
      endedTitleEl.textContent = 'Call ended';
      endedDurationEl.textContent = formatDuration(state.seconds);
    }

    function endCall(source, instant) {
      if (state.ended) return;
      state.ended = true;
      state.speaker = null;
      state.running = false;
      state.paused = false;
      state.complete = false;
      clearTimers();
      stopDuration();
      if (composerOpen) closeComposer(true);
      if (threadOpen) closeThread(true);
      if (openSheetEl) closeSheet(true);
      endedEl.hidden = false;
      syncEndedCopy();
      app.classList.add('is-ended');
      controls.classList.add('is-ended');
      endBtn.classList.remove('is-pressing');
      paintPresence();
      freezeStill();
      paintEndedSteps(instant);
      if (source !== 'script' && !state.reduced) {
        try { replayBtn.focus({ preventScroll: true }); } catch (err) {}
      }
      if (cfg.onEnded) cfg.onEnded(source || 'user');
    }

    /* Scripted press of End: animate the press, then end the call. */
    function pressEnd() {
      if (state.ended || !state.running) return;
      endBtn.classList.add('is-pressing');
      later(function () {
        endBtn.classList.remove('is-pressing');
        endCall('script');
      }, 240);
    }

    function resetOverlays() {
      if (composerOpen) closeComposer(true);
      if (threadOpen) closeThread(true);
      if (openSheetEl) closeSheet(true);
      cancelVanish();
      stopGhost();
      window.clearTimeout(composerTimer);
      window.clearTimeout(threadTimer);
      window.clearTimeout(threadFocusTimer);
    }

    function resetState() {
      clearTimers();
      stopDuration();
      if (raf) { window.cancelAnimationFrame(raf); raf = 0; }
      resetOverlays();
      state.ended = false;
      state.paused = false;
      state.complete = false;
      state.seconds = startSeconds;
      state.lastText = '';
      state.speaker = null;
      thread = seed.slice();
      threadInput.value = '';
      sendBtn.disabled = true;
      stageInput.value = '';
      stageGhost.textContent = ghostLines[0];
      ghostIndex = 0;
      for (var e = 0; e < endedStepEls.length; e++) endedStepEls[e].classList.remove('is-in');
      durationEl.textContent = formatDuration(state.seconds);
      endedEl.hidden = true;
      app.classList.remove('is-ended');
      controls.classList.remove('is-ended');
      endBtn.classList.remove('is-pressing');
    }

    /* Static first frame: shown while the phone is hidden or reduced. */
    function idle() {
      resetState();
      state.running = false;
      paintTurn(0, false);
      state.speaker = turns[0].speaker;
      paintPresence();
      freezeStill();
    }

    function start() {
      resetState();
      state.running = true;
      if (state.reduced) {
        paintTurn(0, false);
        state.speaker = turns[0].speaker;
        paintPresence();
        freezeStill();
        return;
      }
      startDuration();
      startTurn(0, true);
      resumeMotion();
    }

    function replay() {
      resetState();
      state.running = true;
      if (state.reduced) {
        paintTurn(0, false);
        state.speaker = turns[0].speaker;
        paintPresence();
        freezeStill();
      } else {
        startDuration();
        startTurn(0, true);
        resumeMotion();
      }
      if (cfg.onReplay) cfg.onReplay();
    }

    function pause() {
      if (state.ended || !state.running || state.paused) return;
      state.paused = true;
      stopDuration();
      pauseTimers();
      if (raf) { window.cancelAnimationFrame(raf); raf = 0; }
    }

    function resume() {
      if (state.ended || state.reduced || !state.running || !state.paused) return;
      state.paused = false;
      startDuration();
      resumeTimers();
      resumeMotion();
    }

    function handleMotionChange() {
      state.reduced = reduceQuery.matches;
      if (state.reduced) {
        if (vanishRunning) cancelVanish();
        if (composerOpen) stopGhost();
        if (!state.ended && state.running) {
          state.speaker = turns[state.turn].speaker;
          paintPresence();
        }
        stopDuration();
        if (raf) { window.cancelAnimationFrame(raf); raf = 0; }
        freezeStill();
      } else if (state.running && !state.ended && !state.paused) {
        state.lastText = state.turn > 0 ? turns[state.turn - 1].text : '';
        paintTurn(state.turn, true);
        state.speaker = turns[state.turn].speaker;
        paintPresence();
        startTurn(state.turn, true);
        startDuration();
        resumeMotion();
      }
    }

    var resizeTimer = 0;
    window.addEventListener('resize', function () {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(function () {
        aiField.configure();
        humanField.configure();
        if (state.reduced || state.paused || state.ended) {
          aiField.render(aiField.env, aiField.level);
          humanField.render(humanField.env, humanField.level);
        }
      }, 180);
    });

    endBtn.addEventListener('click', function () { endCall('user'); });
    replayBtn.addEventListener('click', replay);

    if (reduceQuery.addEventListener) reduceQuery.addEventListener('change', handleMotionChange);
    else if (reduceQuery.addListener) reduceQuery.addListener(handleMotionChange);

    /* Any direct interaction counts as user activity; the page pauses its
       auto-advance until the visitor has been idle for about 8 s. */
    function markActivity() {
      state.lastActivity = performance.now();
      if (cfg.onActivity) cfg.onActivity();
    }
    ['pointerdown', 'keydown', 'input', 'click'].forEach(function (type) {
      root.addEventListener(type, markActivity, true);
    });

    setRoute(state.route);

    var api = {
      host: host,
      idle: idle,
      start: start,
      pause: pause,
      resume: resume,
      end: function (source) { endCall(source || 'script'); },
      pressEnd: pressEnd,
      replay: replay,
      isRunning: function () { return state.running && !state.paused; },
      isComplete: function () { return state.complete; },
      isEnded: function () { return state.ended; },
      lastActivity: function () { return state.lastActivity; },
      holdTurn: function (index) {
        if (index < 0 || index >= turns.length) return;
        clearTimers();
        state.ended = false;
        state.running = false;
        endedEl.hidden = true;
        app.classList.remove('is-ended');
        controls.classList.remove('is-ended');
        state.lastText = index > 0 ? turns[index - 1].text : turns[turns.length - 1].text;
        paintTurn(index, false);
        state.speaker = turns[index].speaker;
        paintPresence();
        if (state.reduced || state.paused) freezeStill();
        else resumeMotion();
      },
      setMuted: setMuted,
      setRoute: setRoute,
      openConversation: function (compose) { openThread({ compose: !!compose, opener: live }); },
      closeConversation: function () { closeThread(true); },
      openComposer: openComposer,
      closeComposer: function () { closeComposer(true); },
      getComposer: function () {
        return {
          open: composerOpen,
          value: stageInput.value,
          height: Math.round(stageField.getBoundingClientRect().height),
          inputHeight: Math.round(stageInput.getBoundingClientRect().height),
          scrollTop: stageInput.scrollTop,
          scrollHeight: stageInput.scrollHeight,
          clientHeight: stageInput.clientHeight,
          scrollable: stageInput.scrollHeight > stageInput.clientHeight,
          vanishing: vanishRunning
        };
      },
      sendMessage: sendMessage,
      repeatLast: repeatLast,
      getThread: function () { return thread.slice(); },
      getState: function () {
        return {
          turn: state.turn,
          speaker: state.speaker,
          muted: state.muted,
          ended: state.ended,
          seconds: state.seconds,
          route: state.route,
          running: state.running,
          paused: state.paused,
          complete: state.complete,
          caption: captionEl.textContent,
          prev: prevEl.textContent,
          duration: durationEl.textContent,
          presence: presenceEl.textContent,
          agent: agent
        };
      }
    };

    window.agentcallPhones = window.agentcallPhones || {};
    window.agentcallPhones[cfg.id] = api;

    idle();
    return api;
  }

  window.AgentCallPhone = { create: create };
})();

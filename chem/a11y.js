/* asl.cool/chem: motion controls and keyboard access for every page (2026-12-10).
   1. ⏸ Pause motion / ▶ Play motion + ↺ Replay: one shared control in the title bar of any page that moves.
      Pausing freezes SVG animations (pauseAnimations), CSS animations (html.still) and every requestAnimationFrame loop
      (the wrapper below holds the callbacks until Play). Replay starts the SVG animations from the beginning.
   2. Reduce motion (the device setting): pictures start still, on their finished frame, with ▶ Play motion to watch.
      Hands-on labs keep working (their motion only happens when you act), CSS animations are cut short.
   3. Keyboard: anything clickable that is not a button or link (a picture part, a card) gets tabindex, role="button"
      and Enter / Space. */
(function () {
  'use strict';
  var C = window.Chem;
  var reduce = false; try { reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) {}
  var played = false, still = false, held = [], raf = window.requestAnimationFrame ? window.requestAnimationFrame.bind(window) : null, rafCalls = 0;
  if (raf) {
    window.requestAnimationFrame = function (cb) {
      rafCalls++;
      if (still) { held.push(cb); return -held.length; }
      return raf(cb);
    };
    var caf = window.cancelAnimationFrame ? window.cancelAnimationFrame.bind(window) : function () {};
    window.cancelAnimationFrame = function (id) { if (id < 0) held[-id - 1] = null; else caf(id); };
  }
  document.head.insertAdjacentHTML('beforeend', '<style>html.still *,html.still *::before,html.still *::after{animation-play-state:paused!important}' +
    '@media (prefers-reduced-motion:reduce){*,*::before,*::after{animation-duration:.01ms!important;animation-iteration-count:1!important;transition-duration:.01ms!important;scroll-behavior:auto!important}}' +
    '.motionctl{display:inline-flex;gap:6px;margin-left:auto;align-self:center}.motionctl .btn{font-size:13.5px;padding:5px 10px}.levelhead{flex-wrap:wrap}' +
    '[data-kb]:focus-visible{outline:3px solid #f5c537;outline-offset:2px}</style>');

  function animSvgs(root) { return [].filter.call((root || document).querySelectorAll('svg'), function (s) { return s.querySelector('animate,animateTransform,animateMotion') && typeof s.pauseAnimations === 'function'; }); }
  function freeze(svg, toEnd) { try { if (toEnd) svg.setCurrentTime(60); svg.pauseAnimations(); } catch (e) {} svg.setAttribute('data-still', '1'); }
  function svgHeld() { return still || (reduce && !played); }
  function setStill(on) {
    still = on; if (!on) played = true;
    document.documentElement.classList.toggle('still', on);
    animSvgs().forEach(function (s) { try { if (on) s.pauseAnimations(); else { s.unpauseAnimations(); s.removeAttribute('data-still'); } } catch (e) {} });
    if (!on && raf) { var h = held; held = []; h.forEach(function (cb) { if (cb) raf(cb); }); }
    paintCtl();
  }
  function replay() {
    animSvgs().forEach(function (s) { try { s.setCurrentTime(0); s.unpauseAnimations(); s.removeAttribute('data-still'); } catch (e) {} });
    played = true; if (still) setStill(false); else paintCtl();
  }
  function paintCtl() {
    document.querySelectorAll('.motionctl [data-mo]').forEach(function (b) { b.innerHTML = svgHeld() ? '▶ Play motion' : '⏸ Pause motion'; b.setAttribute('aria-pressed', String(svgHeld())); });
  }
  /* put the control in the title bar once the page shows something moving */
  function addCtl(stage) {
    var head = stage.querySelector('.levelhead'); if (!head || head.querySelector('.motionctl')) return;
    var moving = animSvgs(stage).length || rafCalls > 0 || [].some.call(stage.querySelectorAll('*'), function (el) { var a = getComputedStyle(el).animationName; return a && a !== 'none'; });
    if (!moving) return;
    var d = document.createElement('span'); d.className = 'motionctl';
    d.innerHTML = '<button class="btn small" type="button" data-mo aria-pressed="false"></button>' + (animSvgs(stage).length ? '<button class="btn small" type="button" data-rp>↺ Replay</button>' : '');
    var blurb = head.querySelector('.blurb'); if (blurb) head.insertBefore(d, blurb); else head.appendChild(d);
    d.querySelector('[data-mo]').onclick = function () { if (svgHeld()) { played = true; if (still) setStill(false); else replay(); } else setStill(true); };
    var rp = d.querySelector('[data-rp]'); if (rp) rp.onclick = replay;
    paintCtl();
  }
  var KB = /^(BUTTON|A|INPUT|SELECT|TEXTAREA|LABEL|SUMMARY|DETAILS|OPTION)$/;
  function keyboard(root) {
    root.querySelectorAll('*').forEach(function (el) {
      if (el.onclick == null || el.hasAttribute('data-kb') || KB.test(el.tagName) || el.closest('button,a')) return;
      el.setAttribute('data-kb', '1');
      if (!el.hasAttribute('tabindex')) el.setAttribute('tabindex', '0');
      if (!el.hasAttribute('role')) el.setAttribute('role', 'button');
      el.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); el.click ? el.click() : el.dispatchEvent(new MouseEvent('click', { bubbles: true })); } });
    });
  }
  function sweep() {
    var stage = document.getElementById('stage') || document.querySelector('main') || document.body;
    if (svgHeld()) animSvgs(stage).forEach(function (s) { if (!s.hasAttribute('data-still')) freeze(s, true); });
    keyboard(document.body);
    addCtl(stage);
  }
  var t = null;
  function soon() { if (t) return; t = setTimeout(function () { t = null; sweep(); }, 120); }
  new MutationObserver(soon).observe(document.body, { childList: true, subtree: true });
  /* a new page: un-pause (unless the device asks for less motion) and count fresh motion */
  addEventListener('hashchange', function () { rafCalls = 0; played = false; if (still && !reduce) setStill(false); setTimeout(sweep, 900); setTimeout(sweep, 2500); });
  setTimeout(sweep, 900);
  C.motion = { still: function () { return still; }, set: setStill, replay: replay };
})();

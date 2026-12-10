/* asl.cool student kit (2026-12-10, Stage 1 of Colleen's Universal Design plan).
   KIT.announce(text)   tell screen readers something (polite).
   Feedback panels (.k-fb or a site's .fb) are announced by themselves when they appear.
   KIT.spot             save and restore a student's place, on this device only (no sign-in, nothing sent anywhere). */
(function () {
  var live;
  function region() {
    if (live) return live;
    live = document.createElement('div'); live.className = 'k-sr'; live.setAttribute('aria-live', 'polite'); live.setAttribute('role', 'status');
    document.body.appendChild(live); return live;
  }
  function announce(text) {
    var r = region(); r.textContent = '';
    setTimeout(function () { r.textContent = String(text || '').replace(/\s+/g, ' ').trim().slice(0, 600); }, 60);
  }
  // Announce new feedback panels anywhere on the page (works for every game without changing each one).
  var seen = typeof WeakSet === 'function' ? new WeakSet() : null;
  function scan(node) {
    if (!node || node.nodeType !== 1) return;
    var list = node.matches && node.matches('.k-fb,.fb') ? [node] : [].slice.call(node.querySelectorAll ? node.querySelectorAll('.k-fb,.fb') : []);
    list.forEach(function (el) { if (seen && seen.has(el)) return; if (seen) seen.add(el); if (el.closest('[data-k-quiet]')) return; announce(el.innerText || el.textContent); });
  }
  function watch() {
    if (!window.MutationObserver) return;
    new MutationObserver(function (ms) { ms.forEach(function (m) { [].forEach.call(m.addedNodes, scan); }); }).observe(document.body, { childList: true, subtree: true });
  }
  // Save my spot: one small record per site, kept in this browser.
  function spot(site) {
    var K = 'kit-spot-' + site;
    return {
      save: function (o) { try { o.at = Date.now(); localStorage.setItem(K, JSON.stringify(o)); } catch (e) {} },
      get: function () { try { return JSON.parse(localStorage.getItem(K) || 'null'); } catch (e) { return null; } },
      clear: function () { try { localStorage.removeItem(K); } catch (e) {} }
    };
  }
  window.KIT = { announce: announce, spot: spot };
  if (document.body) watch(); else document.addEventListener('DOMContentLoaded', watch);
})();

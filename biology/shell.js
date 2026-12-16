/* Reading options (text size, spaced-out text), shared by every page of this site. Saved on this device. */
(function () {
  var RK = 'aslcool-biology-read', ZS = [0.9, 1, 1.15, 1.3, 1.5], rs = { z: 1, sp: false };
  try { var sv = JSON.parse(localStorage.getItem(RK)); if (sv) rs = { z: ZS.indexOf(sv.z) >= 0 ? sv.z : 1, sp: !!sv.sp }; } catch (e) {}
  var btn = document.getElementById('rdbtn'), pan = document.getElementById('rdpanel'); if (!btn || !pan) return;
  function apply() {
    document.documentElement.style.setProperty('--rz', rs.z);
    document.body.classList.toggle('spaced', rs.sp);
    document.getElementById('rdz').textContent = Math.round(rs.z * 100) + '%';
    document.getElementById('rdsp').checked = rs.sp;
    try { localStorage.setItem(RK, JSON.stringify(rs)); } catch (e) {}
  }
  btn.onclick = function () { var open = pan.hasAttribute('hidden'); if (open) pan.removeAttribute('hidden'); else pan.setAttribute('hidden', ''); btn.setAttribute('aria-expanded', open ? 'true' : 'false'); };
  pan.querySelectorAll('[data-z]').forEach(function (b) { b.onclick = function () { var i = ZS.indexOf(rs.z) + (+b.getAttribute('data-z')); rs.z = ZS[Math.max(0, Math.min(ZS.length - 1, i))]; apply(); }; });
  document.getElementById('rdsp').onchange = function () { rs.sp = this.checked; apply(); };
  apply();
})();

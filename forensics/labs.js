/* asl.cool/forensics — Hands-on Labs (2026-12-13, Colleen + ChatGPT interactive plan).
   Package It (Lesson 2.5): match evidence to the teacher's six containers; Level 2 adds wet clothing; Level 3 is the full procedure
   (gloves, marker and photo, collect, package, label, seal, chain of custody). Drag the item OR click a container (keyboard works).
   Develop a Print (Lesson 4.7): one print, drawn in code from a seed, stays the SAME print from latent to developed to photographed to lifted.
   The teacher's rules win (her chart, her development colors); reasonable real-lab alternatives are accepted and labeled.
   Pictures: img/lab/ (made for asl.cool; sources in forensics-materials/lab-assets). Progress: this browser only. */
(function () {
  var FS = window.FS = window.FS || {};
  FS.labs = FS.labs || {};
  var KEY = 'aslcool-forensics-labs-v1';
  var DB = {}; try { DB = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { DB = {}; }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(DB)); } catch (e) {} }
  var calm = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  var IMG = 'img/lab/';
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function txt(h) { var d = document.createElement('div'); d.innerHTML = h; return d.textContent.replace(/\s+/g, ' ').trim(); }
  function spk(h, label) { return '<button class="k-spk" type="button" data-say="' + esc(txt(h)) + '" aria-label="Read aloud">🔊 <span>' + (label || 'Read Aloud') + '</span></button>'; }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function say(root, msg) { var l = root.querySelector('.lb-live'); if (!l) return; l.textContent = ''; setTimeout(function () { l.textContent = msg; }, 40); }
  function sm(a, b, x) { var t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); }

  var CSS = [
    '.lb{position:relative}.lb-live{position:absolute;left:-9999px;width:1px;height:1px;overflow:hidden}',
    '.lb-top{display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin:0 0 12px}.lb-prog{font-weight:800;color:var(--k-mute);font-size:15px;margin-right:auto}',
    '.lb-steps{display:flex;gap:6px;list-style:none;padding:0;margin:0 0 14px;flex-wrap:wrap}',
    '.lb-steps li{padding:4px 10px;border-radius:999px;background:var(--k-surface2);color:var(--k-mute);font-size:14px;font-weight:700;border:1px solid var(--k-line)}',
    '.lb-steps li.on{background:var(--k-accent);color:var(--k-accent-ink);border-color:var(--k-accent)}.lb-steps li.done{background:var(--k-good-bg);color:var(--k-good-ink);border-color:var(--k-good)}',
    '.lb-levels{display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:12px;margin:12px 0}',
    '.lb-lv{text-align:left;background:var(--k-surface2);border:2px solid var(--k-line);border-radius:12px;padding:14px 16px;cursor:pointer;color:var(--k-ink);min-height:44px}',
    '.lb-lv:hover,.lb-lv:focus-visible{border-color:var(--k-accent);background:var(--k-accent-soft)}.lb-lv b{display:block;font-size:19px}.lb-lv small{display:block;color:var(--k-mute);font-size:15px;margin-top:4px;line-height:1.4}',
    '.lb-lv .lb-best{display:inline-block;margin-top:8px;font-size:14px;font-weight:800;color:var(--k-good-ink)}',
    '.lb-q{font-size:var(--k-t-q);font-weight:800;margin:0 0 8px;line-height:1.3}',
    '.lb-opts{display:grid;gap:8px;margin:10px 0}',
    '.lb-opt{text-align:left;background:var(--k-surface2);border:2px solid var(--k-line);border-radius:10px;padding:10px 14px;min-height:44px;cursor:pointer;color:var(--k-ink);font-size:17px;line-height:1.35}',
    '.lb-opt:hover,.lb-opt:focus-visible{border-color:var(--k-accent)}.lb-opt.good{border-color:var(--k-good);background:var(--k-good-bg)}.lb-opt.bad{border-color:var(--k-bad);background:var(--k-bad-bg)}',
    '.lb-opt[disabled]{cursor:default}',
    '.lb-check label{display:flex;gap:12px;align-items:center;padding:8px 12px;border:2px solid var(--k-line);border-radius:10px;margin:6px 0;cursor:pointer;min-height:44px;background:var(--k-surface2)}',
    '.lb-check input{width:22px;height:22px;accent-color:var(--k-accent);flex:none}.lb-check label.good{border-color:var(--k-good)}.lb-check label.bad{border-color:var(--k-bad)}',
    '.lb-fb{margin-top:12px;border-radius:12px;padding:12px 14px;border:2px solid;animation:lbin .25s ease-out}',
    '.lb-fb.ok{background:var(--k-good-bg);border-color:var(--k-good)}.lb-fb.no{background:var(--k-bad-bg);border-color:var(--k-bad)}.lb-fb.alt{background:var(--k-warn-bg);border-color:var(--k-warn)}',
    '.lb-fb b.h{display:block;font-size:18px;margin-bottom:4px}.lb-fb.ok b.h{color:var(--k-good-ink)}.lb-fb.no b.h{color:var(--k-bad-ink)}.lb-fb.alt b.h{color:var(--k-warn-ink)}',
    '.lb-fb p{margin:4px 0;color:var(--k-ink)}.lb-fb .k-spk{margin-top:6px}',
    '.lb-row{display:flex;gap:8px;flex-wrap:wrap;margin-top:12px;align-items:center}',
    '.lb-note{color:var(--k-mute);font-size:15px;margin:6px 0}',
    '.lb-beyond{display:inline-block;font-size:12px;font-weight:800;color:var(--k-warn-ink);background:var(--k-warn-bg);border-radius:6px;padding:1px 6px;margin-left:4px}',
    '@keyframes lbin{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}',
    '@keyframes lbshake{0%,100%{transform:translateX(0)}20%{transform:translateX(-7px)}60%{transform:translateX(7px)}}',
    '@keyframes lbgulp{0%{transform:scale(1)}40%{transform:scale(1.1)}100%{transform:scale(1)}}',
    '@keyframes lbpulse{0%,100%{box-shadow:0 0 0 0 rgba(245,197,55,.0)}50%{box-shadow:0 0 0 6px rgba(245,197,55,.45)}}',
    '@keyframes lbdrip{0%{transform:translateY(0);opacity:1}100%{transform:translateY(22px);opacity:0}}',
    '@keyframes lbtape{from{transform:scaleX(0)}to{transform:scaleX(1)}}@keyframes lbink{to{stroke-dashoffset:0}}',
    '@keyframes lbflash{0%{opacity:.95}100%{opacity:0}}@keyframes lbdrop{from{opacity:0;transform:translateY(-14px) rotate(-6deg)}to{opacity:1}}',
    '@keyframes lbfume{0%{transform:translateY(30px) scale(.8);opacity:0}30%{opacity:.55}100%{transform:translateY(-140px) scale(1.6);opacity:0}}',
    '@keyframes lbwave{0%{transform:translateX(-6px)}50%{transform:translateX(6px)}100%{transform:translateX(-6px)}}',
    /* Package It */
    '.pk-stage{display:grid;grid-template-columns:minmax(210px,290px) 1fr;gap:16px;align-items:start}@media(max-width:760px){.pk-stage{grid-template-columns:1fr}}',
    '.pk-item{background:var(--k-surface2);border:2px dashed var(--k-accent);border-radius:14px;padding:12px;text-align:center;touch-action:none;cursor:grab;user-select:none;-webkit-user-select:none}',
    '.pk-item.drag{opacity:.35}.pk-item svg{width:150px;height:150px;display:block;margin:0 auto}.pk-item h3{margin:4px 0;font-size:21px}',
    '.pk-tag{display:inline-block;padding:2px 9px;border-radius:6px;font-size:14px;font-weight:800;background:rgba(74,176,245,.18);color:#bfe3ff}.pk-tag.wet{background:rgba(74,176,245,.32)}',
    '.pk-hint{font-size:14px;color:var(--k-mute);margin:8px 0 0}',
    '.pk-shelf{display:grid;grid-template-columns:repeat(3,1fr);gap:10px}@media(max-width:480px){.pk-shelf{grid-template-columns:repeat(2,1fr)}}',
    '.pk-c{position:relative;display:flex;flex-direction:column;align-items:center;gap:2px;background:var(--k-surface2);border:2px solid var(--k-line);border-radius:12px;padding:8px 6px;cursor:pointer;color:var(--k-ink);font-weight:800;font-size:15px;min-height:44px}',
    '.pk-c img{width:100%;max-width:118px;aspect-ratio:1;object-fit:contain;pointer-events:none;filter:drop-shadow(0 6px 6px rgba(0,0,0,.35))}',
    '.pk-c:hover,.pk-c.hot,.pk-c:focus-visible{border-color:var(--k-accent);background:var(--k-accent-soft)}',
    '.pk-c.good{border-color:var(--k-good);background:var(--k-good-bg);animation:lbgulp .5s}.pk-c.alt{border-color:var(--k-warn);background:var(--k-warn-bg);animation:lbgulp .5s}',
    '.pk-c.bad{border-color:var(--k-bad);animation:lbshake .45s}.pk-c.show{border-color:var(--k-accent);animation:lbpulse 1.2s 3}',
    '.pk-seal{position:absolute;left:10%;width:80%;top:36%;height:34px;pointer-events:none}',
    '.pk-seal rect{transform-origin:0 50%;animation:lbtape .35s ease-out both}.pk-seal path{stroke-dasharray:260;stroke-dashoffset:260;animation:lbink .8s .35s ease-out forwards}',
    '.pk-dry{display:flex;align-items:center;gap:10px;margin-top:10px;width:100%;justify-content:center}',
    '.pk-drip{animation:lbdrip 1.3s infinite}.pk-air{animation:lbwave 1.2s infinite}',
    '.lb-ghost{position:fixed;z-index:60;pointer-events:none;width:120px;height:120px;filter:drop-shadow(0 10px 16px rgba(0,0,0,.55))}',
    '.pk-pack{position:relative;height:270px;max-width:340px;margin:6px auto 0;border-radius:14px;background:radial-gradient(ellipse at 50% 92%,rgba(255,255,255,.10),rgba(255,255,255,0) 60%),var(--k-surface2);border:1px solid var(--k-line);overflow:hidden}',
    '.pk-pack img,.pk-pack .pk-fr{position:absolute;left:50%;bottom:16px;transform:translateX(-50%);max-width:none;pointer-events:none;filter:drop-shadow(0 8px 10px rgba(0,0,0,.45))}',
    '.pk-pack .pk-ghost{position:absolute;left:50%;top:6px;width:92px;height:92px;margin-left:-46px;pointer-events:none}',
    '.pk-pack .pk-cap{left:50%;bottom:auto;top:0}',
    '.pk-pack .pk-seal{left:50%;top:auto;transform:translateX(-50%);height:30px}',
    '.pk-pack .pk-cap2{position:absolute;left:0;right:0;bottom:4px;text-align:center;font-size:13px;font-weight:800;color:var(--k-mute)}',
    '.pk-res li{margin:6px 0}.pk-score{font-size:26px;font-weight:900;margin:4px 0 8px}',
    /* Develop a Print */
    '.fp-wrap{display:grid;grid-template-columns:minmax(260px,400px) 1fr;gap:18px;align-items:start}@media(max-width:820px){.fp-wrap{grid-template-columns:1fr}}',
    '.fp-bench{position:relative;background:#07080f;border-radius:14px;overflow:hidden;touch-action:none;user-select:none;-webkit-user-select:none;max-width:400px;margin:0 auto;width:100%}',
    '.fp-bench canvas{display:block;width:100%;height:auto}',
    '.fp-tool{position:absolute;width:90px;height:90px;pointer-events:none;left:0;top:0;transform:translate(-20%,-85%);display:none;filter:drop-shadow(0 6px 8px rgba(0,0,0,.6))}',
    '.fp-flash{position:absolute;inset:0;background:#fff;opacity:0;pointer-events:none}.fp-flash.go{animation:lbflash .55s ease-out}',
    '.fp-fumes{position:absolute;inset:0;pointer-events:none;overflow:hidden}.fp-fumes i{position:absolute;bottom:-40px;width:120px;height:120px;border-radius:50%;filter:blur(18px);animation:lbfume 2.4s linear infinite}',
    '.fp-tape{position:absolute;left:8%;width:84%;top:-60%;height:56%;background:linear-gradient(180deg,rgba(230,240,255,.28),rgba(230,240,255,.18));border:1px solid rgba(255,255,255,.35);border-radius:4px;pointer-events:none;transition:top .7s ease,left .8s ease,transform .8s ease;box-shadow:0 0 0 1px rgba(0,0,0,.2)}',
    '.fp-lab{position:absolute;left:8px;top:8px;background:rgba(0,0,0,.6);color:#fff;font-size:13px;font-weight:800;padding:3px 8px;border-radius:6px;pointer-events:none}',
    '.fp-drop{position:absolute;left:50%;top:50%;width:46px;height:46px;margin:-23px;border-radius:50%;pointer-events:none;background:radial-gradient(circle at 35% 30%,rgba(255,255,255,.95),rgba(120,180,255,.75) 45%,rgba(40,90,170,.75));transition:all 1.4s ease}',
    '.fp-tray{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:8px;margin:8px 0}',
    '.fp-pick{display:flex;flex-direction:column;align-items:flex-start;gap:2px;text-align:left;background:var(--k-surface2);border:2px solid var(--k-line);border-radius:10px;padding:8px 12px;min-height:44px;cursor:pointer;color:var(--k-ink);font-weight:800;font-size:16px}',
    '.fp-pick small{font-weight:600;color:var(--k-mute);font-size:13px}.fp-pick:hover,.fp-pick:focus-visible{border-color:var(--k-accent)}.fp-pick.tried{opacity:.75}',
    '.fp-surfs{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:10px;margin:10px 0}',
    '.fp-surf{background:var(--k-surface2);border:2px solid var(--k-line);border-radius:12px;padding:8px;cursor:pointer;color:var(--k-ink);text-align:left;min-height:44px}',
    '.fp-surf .fp-th{position:relative;display:block}.fp-surf canvas{width:100%;height:86px;border-radius:8px;display:block;margin-bottom:6px}.fp-surf .fp-th img{position:absolute;right:4px;top:-6px;height:96px;width:auto;filter:drop-shadow(0 4px 6px rgba(0,0,0,.5));pointer-events:none}.fp-surf b{display:block}.fp-surf small{color:var(--k-mute);font-size:13px}',
    '.fp-surf:hover,.fp-surf:focus-visible{border-color:var(--k-accent)}.fp-surf .lb-best{font-size:13px;color:var(--k-good-ink);font-weight:800}',
    '.fp-photos{display:flex;gap:10px;flex-wrap:wrap;margin:8px 0}.fp-photos figure{margin:0;animation:lbdrop .45s ease-out}',
    '.fp-photos img{width:120px;background:#fff;padding:5px 5px 18px;border-radius:3px;box-shadow:0 6px 12px rgba(0,0,0,.45);transform:rotate(-2deg)}.fp-photos figcaption{font-size:12px;color:var(--k-mute);text-align:center}',
    '.fp-card{width:200px;animation:lbdrop .6s ease-out;margin:8px 0}.fp-card canvas{width:100%;border-radius:6px;box-shadow:0 8px 16px rgba(0,0,0,.5)}',
    '.fp-meter{height:10px;background:var(--k-surface2);border-radius:6px;overflow:hidden;margin:8px 0;border:1px solid var(--k-line)}.fp-meter i{display:block;height:100%;width:0;background:var(--k-accent);transition:width .2s}',
    '@media (prefers-reduced-motion: reduce){.lb *{animation:none!important;transition:none!important}}'
  ].join('');
  function css() { if (document.getElementById('lb-css')) return; var s = document.createElement('style'); s.id = 'lb-css'; s.textContent = CSS; document.head.appendChild(s); }
  FS.labCss = css; // the scene labs share these styles

  /* ================= PACKAGE IT ================= */
  var CONT = {
    vial: { name: 'Glass vial', img: 'container-glass-vial-closed.png', use: 'A glass vial is for <b>liquids</b>, like liquid blood: it seals tight and will not leak.' },
    baggie: { name: 'Plastic baggie', img: 'container-plastic-baggie-sealed.png', use: 'A plastic baggie is for <b>drugs</b>, like pills and powder.' },
    box: { name: 'Padded locked box', img: 'container-locked-box-closed.png', use: 'A padded locked box is for a <b>gun</b>: it holds it still, protects prints, and stays locked.' },
    can: { name: 'Metal paint can', img: 'container-paint-can-sealed.png', use: 'A sealed metal paint can is for <b>arson ash</b>: the fumes of an accelerant cannot escape.' },
    bag: { name: 'Paper bag', img: 'container-paper-bag-open.png', use: 'A paper bag is for <b>dry clothing</b>: paper breathes, so mold does not grow.' },
    bindle: { name: 'Bindle', img: 'container-bindle-folded.png', use: 'A bindle (a folded paper packet) is for <b>tiny trace evidence</b> like hair and fibers.' }
  };
  var CORDER = ['vial', 'baggie', 'box', 'can', 'bag', 'bindle'];
  var ITEMS = [
    { id: 'blood', lv: 1, name: 'Liquid blood sample', tag: 'Liquid', art: 'blood', ok: 'vial', desc: 'A small tube of liquid blood collected at the scene.',
      why: 'Liquid blood goes in a <b>glass vial</b>. It seals tight, so nothing leaks or soaks through.',
      no: { bag: 'Liquid would soak right through paper.', bindle: 'Liquid would soak through the paper, and a bindle is for tiny dry things.', baggie: 'A baggie can leak or tear. Your teacher matches liquid blood with a sealed glass vial.' } },
    { id: 'pills', lv: 1, name: 'Loose pills', tag: 'Drugs', art: 'pills', ok: 'baggie', desc: 'A handful of loose pills found on a kitchen counter.',
      why: 'Drugs like pills go in a <b>plastic baggie</b>.',
      alt: { vial: 'Real labs sometimes put a few pills in a small container like a vial. On your teacher’s chart, drugs go in a <b>plastic baggie</b>.' } },
    { id: 'powder', lv: 1, name: 'White powder', tag: 'Drugs', art: 'powder', ok: 'baggie', desc: 'A small pile of an unknown white powder on a folded paper.',
      why: 'Drugs like powder go in a <b>plastic baggie</b>.',
      alt: { vial: 'A small glass vial is also used for powders in real labs. On your teacher’s chart, drugs go in a <b>plastic baggie</b>.' } },
    { id: 'gun', lv: 1, name: 'Handgun', tag: 'Weapon', art: 'gun', ok: 'box', desc: 'A handgun found under a car seat. An officer has already made it safe.',
      why: 'A gun goes in a <b>padded locked box</b>. It holds the gun still so prints are not rubbed off, and the lock keeps anyone from tampering with it.',
      alt: { bag: 'Some departments package a gun in a sturdy paper bag or a cardboard gun box. On your teacher’s chart, a gun goes in a <b>padded locked box</b>.' } },
    { id: 'ash', lv: 1, name: 'Ash from a fire', tag: 'Arson debris', art: 'ash', ok: 'can', desc: 'Burnt debris and ash from the spot where a fire started.',
      why: 'Arson ash goes in a <b>sealed metal paint can</b>. It seals tight, so the fumes of an accelerant (a fuel like gasoline) stay in until the lab tests them.',
      no: { bag: 'Fumes escape through paper, so the lab could miss the accelerant.', baggie: 'Fumes can escape plastic, and some fuels react with it. Use a sealed metal can.', bindle: 'Fumes escape through paper.' } },
    { id: 'shirt', lv: 1, name: 'T-shirt (dry)', tag: 'Clothing · dry', art: 'shirt', ok: 'bag', desc: 'A dry T-shirt found on a bedroom floor.',
      why: 'Dry clothing goes in a <b>paper bag</b>. Paper breathes, so moisture escapes and mold does not grow.',
      no: { baggie: 'Plastic traps moisture. Mold can grow and ruin blood and DNA on the shirt.' } },
    { id: 'hair', lv: 1, name: 'One hair', tag: 'Trace', art: 'hair', ok: 'bindle', trace: 'one', desc: 'A single hair found on a pillow.',
      why: 'Hair goes in a <b>bindle</b>, a folded paper packet that keeps tiny evidence from getting lost.' },
    { id: 'fibers', lv: 1, name: 'A few fibers', tag: 'Trace', art: 'fibers', ok: 'bindle', trace: 'few', desc: 'A few loose blue fibers on a chair.',
      why: 'Fibers go in a <b>bindle</b>, the folded paper packet for tiny trace evidence.' },
    { id: 'wetshirt', lv: 2, wet: true, name: 'T-shirt (wet)', tag: 'Clothing · wet', art: 'shirt', ok: 'bag', desc: 'A T-shirt soaked with rainwater.',
      why: 'Wet clothing is <b>air-dried first</b>, then packed in a <b>paper bag</b>.',
      no: { baggie: 'Plastic traps the water. Mold grows and can ruin blood and DNA.' } },
    { id: 'wetjeans', lv: 2, wet: true, name: 'Jeans (wet)', tag: 'Clothing · wet', art: 'jeans', ok: 'bag', desc: 'A pair of jeans left out in the rain.',
      why: 'Wet clothing is <b>air-dried first</b>, then packed in a <b>paper bag</b>.',
      no: { baggie: 'Plastic traps the water, and mold can ruin the evidence.' } },
    { id: 'gasash', lv: 2, name: 'Ash that smells like gasoline', tag: 'Arson debris', art: 'ash', ok: 'can', desc: 'Ash from a fire that still smells like gasoline.',
      why: 'The gasoline smell means an <b>accelerant</b> may be there. A <b>sealed metal paint can</b> keeps those fumes in for the lab.',
      no: { bag: 'The gasoline fumes would escape through paper before the lab could test them.', baggie: 'Fumes can escape plastic, and gasoline can react with it.' } }
  ];
  function itemById(id) { for (var i = 0; i < ITEMS.length; i++) if (ITEMS[i].id === id) return ITEMS[i]; return null; }

  function art(kind, wet) {
    var s = '<svg viewBox="0 0 160 160" aria-hidden="true">', i;
    if (kind === 'blood') s += '<rect x="66" y="22" width="28" height="18" rx="4" fill="#5b6070"/><rect x="62" y="38" width="36" height="98" rx="16" fill="rgba(220,235,255,.25)" stroke="#cfd8ea" stroke-width="3"/><path d="M65 84h30v36a15 15 0 0 1-30 0z" fill="#7d1022"/><ellipse cx="80" cy="84" rx="15" ry="3" fill="#a3182f"/><rect x="69" y="46" width="5" height="70" rx="2" fill="rgba(255,255,255,.35)"/>';
    if (kind === 'pills') { var P = [[52, 70], [80, 60], [106, 74], [66, 96], [96, 100], [120, 96], [44, 104]]; P.forEach(function (p, k) { s += '<ellipse cx="' + p[0] + '" cy="' + p[1] + '" rx="' + (k % 3 ? 13 : 11) + '" ry="11" fill="#f4f4f0" stroke="#b8bcc8" stroke-width="2"/><path d="M' + (p[0] - 8) + ' ' + p[1] + 'h16" stroke="#c9ccd6" stroke-width="2"/>'; }); }
    if (kind === 'powder') s += '<path d="M20 118l60-30 60 30-60 30z" fill="rgba(240,240,232,.55)" stroke="#d7d4c4" stroke-width="2"/><path d="M50 118c10-26 50-30 62 0z" fill="#fbfbf8"/><path d="M60 116c8-14 30-16 40 0" fill="none" stroke="#dcdccf" stroke-width="2"/>';
    if (kind === 'gun') s += '<g fill="none" stroke="#c2c7dc" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"><path d="M22 56h104v20H64l-8 6"/><path d="M58 76l-10 50h22l8-32h10"/><path d="M78 94c0 10 8 14 16 10"/><path d="M126 60h8"/></g>';
    if (kind === 'ash') { s += '<path d="M18 130c10-30 34-44 62-44s52 14 62 44z" fill="#6f6f76"/>'; for (i = 0; i < 12; i++) s += '<rect x="' + (34 + (i * 37) % 92) + '" y="' + (96 + (i * 13) % 26) + '" width="' + (10 + i % 3 * 5) + '" height="7" rx="2" fill="#1d1d22" transform="rotate(' + (i * 29 % 50 - 25) + ' 80 110)"/>'; s += '<path d="M40 126h80" stroke="#9a9aa2" stroke-width="3" stroke-dasharray="3 6"/>'; }
    if (kind === 'shirt' && !wet) return s + '<image href="' + IMG + 'evidence-tshirt-folded.png" x="0" y="0" width="160" height="160"/></svg>';
    if (kind === 'shirt') s += '<path d="M54 26l-34 18 12 26 14-6v70h68V64l14 6 12-26-34-18c-4 10-14 14-26 14s-22-4-26-14z" fill="' + (wet ? '#4f5869' : '#8f95a3') + '" stroke="#c6cad6" stroke-width="2"/>';
    if (kind === 'jeans') s += '<path d="M50 24h60l8 112H90L80 64 70 136H42z" fill="' + (wet ? '#22385e' : '#3d5a8a') + '" stroke="#9fb4d8" stroke-width="2"/><path d="M50 36h60" stroke="#9fb4d8" stroke-width="2"/>';
    if (kind === 'hair' || kind === 'fibers') s += '<image href="' + IMG + 'evidence-' + kind + '.png" x="0" y="0" width="160" height="160"/>';
    if (wet) for (i = 0; i < 4; i++) s += '<path class="pk-drip" style="animation-delay:' + (i * 0.3) + 's" d="M' + (62 + i * 12) + ' 138c-3 5-3 8 0 9 3-1 3-4 0-9z" fill="#7cc4ff"/>';
    return s + '</svg>';
  }
  var STEPS3 = ['Gloves', 'Document', 'Collect', 'Package', 'Label', 'Seal', 'Custody'];
  var LABEL_OK = ['Case number', 'Item number', 'What the item is', 'Where it was found', 'Date and time collected', 'Who collected it'];
  var LABEL_NO = ['The suspect’s name', 'Whether it proves guilt', 'The lab results'];

  function pkHome(el) {
    css(); DB.pk = DB.pk || { best: {} }; var run = DB.pk.run;
    var lv = [
      [1, 'Level 1: Match it', 'Six items. Drag each one into the right container, or click the container.'],
      [2, 'Level 2: Wet or dry?', 'Wet clothing must be air-dried first. Six items, some wet.'],
      [3, 'Level 3: Full procedure', 'Gloves, marker and photo, collect, package, label, seal, and sign the chain of custody. Four items.']];
    var h = '<div class="lb"><div class="lb-live" aria-live="polite"></div><p>Your teacher’s chart matches each kind of evidence with one container. Pick a level. There is no timer, and you can try again as many times as you like.</p>';
    if (run && run.i < run.ids.length) h += '<div class="lb-row" style="margin:0 0 8px"><button class="k-btn k-primary" type="button" data-go="resume">Resume Level ' + run.lv + ' (item ' + (run.i + 1) + ' of ' + run.ids.length + ')</button></div>';
    h += '<div class="lb-levels">' + lv.map(function (x) { var b = DB.pk.best[x[0]]; return '<button class="lb-lv" type="button" data-lv="' + x[0] + '"><b>' + x[1] + '</b><small>' + x[2] + '</small>' + (b != null ? '<span class="lb-best">✓ Best: ' + b + '</span>' : '') + '</button>'; }).join('') + '</div>';
    h += '<p class="lb-note">The containers come from your teacher’s evidence chart. When a real lab might also do something reasonable, it counts, and you will see your teacher’s answer too.</p></div>';
    el.innerHTML = h;
    el.querySelectorAll('[data-lv]').forEach(function (b) { b.onclick = function () { pkNew(el, +b.getAttribute('data-lv')); }; });
    var r = el.querySelector('[data-go=resume]'); if (r) r.onclick = function () { pkItem(el); };
  }
  function pkNew(el, lv) {
    var pool = ITEMS.filter(function (x) { return x.lv <= lv; }), ids;
    if (lv === 1) ids = shuffle(pool).slice(0, 6);
    else { var wet = shuffle(pool.filter(function (x) { return x.wet; })).slice(0, 2), rest = shuffle(pool.filter(function (x) { return !x.wet; })); ids = shuffle(wet.concat(rest.slice(0, lv === 3 ? 2 : 4))); }
    DB.pk.run = { lv: lv, ids: ids.map(function (x) { return x.id; }), i: 0, score: 0, miss: [] }; save(); pkItem(el);
  }
  function pkItem(el) {
    var run = DB.pk.run, it = itemById(run.ids[run.i]); if (!it) return pkHome(el);
    var st = { it: it, dried: !it.wet, missed: false, step: run.lv === 3 ? 0 : 3, done: false };
    var h = '<div class="lb"><div class="lb-live" aria-live="polite"></div><div class="lb-top"><span class="lb-prog">Level ' + run.lv + ' · Item ' + (run.i + 1) + ' of ' + run.ids.length + '</span>' +
      '<button class="k-btn k-tertiary" type="button" data-go="levels">All levels</button></div>';
    if (run.lv === 3) h += '<ol class="lb-steps" aria-label="Steps">' + STEPS3.map(function (s, i) { return '<li data-st="' + i + '">' + (i + 1) + '. ' + s + '</li>'; }).join('') + '</ol>';
    h += '<div class="pk-stage"><div><div class="pk-item" id="pkItem"><div class="pk-art">' + art(it.art, it.wet) + '</div><h3>' + esc(it.name) + '</h3><span class="pk-tag' + (it.wet ? ' wet' : '') + '">' + esc(it.tag) + '</span><p class="lb-note" style="margin:8px 0 0">' + esc(it.desc) + '</p></div>' +
      '<div class="lb-row">' + spk(it.name + '. ' + it.desc) + '</div></div><div id="pkWork"></div></div><div id="pkFb"></div></div>';
    el.innerHTML = h;
    el.querySelector('[data-go=levels]').onclick = function () { pkHome(el); };
    st.el = el; pkStep(st);
  }
  function setSteps(st) { st.el.querySelectorAll('.lb-steps li').forEach(function (li, i) { li.className = i < st.step ? 'done' : i === st.step ? 'on' : ''; }); }
  function fb(st, kind, head, body, extra) {
    var box = st.el.querySelector('#pkFb');
    box.innerHTML = '<div class="lb-fb ' + kind + '" role="status"><b class="h">' + head + '</b>' + body + '<div class="lb-row">' + spk(head + ' ' + body) + (extra || '') + '</div></div>';
    say(st.el, txt(head + ' ' + body));
    return box;
  }
  function nextBtn(st, label) {
    var box = st.el.querySelector('#pkFb .lb-row'); var b = document.createElement('button'); b.className = 'k-btn k-primary'; b.type = 'button'; b.textContent = label || 'Next';
    box.insertBefore(b, box.firstChild); setTimeout(function () { b.focus(); }, 30); return b;
  }
  function pkStep(st) {
    if (st.step === 3) return pkShelf(st);
    var it = st.it, w = st.el.querySelector('#pkWork'), q, opts;
    setSteps(st); st.el.querySelector('#pkFb').innerHTML = '';
    if (st.step === 0) { q = 'Before you touch the ' + it.name.toLowerCase() + ', what do you do first?'; opts = [['Put on gloves', 1, 'Gloves keep your own DNA, prints, and skin cells off the evidence.'], ['Pick it up right away so it does not get lost', 0, 'Touching it now adds your prints and DNA, and it moves before it is photographed.'], ['Wipe it clean so it is easier to see', 0, 'Wiping destroys prints, DNA, and trace evidence.']]; }
    if (st.step === 1) { q = 'What happens before the item is moved?'; opts = [['Place a numbered marker next to it and photograph it', 1, 'This is See the scene: every item is photographed where it was found, with its marker, before anything moves.'], ['Move it into better light, then photograph it', 0, 'Moving it first loses where it was found. Photograph it exactly where it is.'], ['Write it down later at the station', 0, 'Memory fades and changes. Notes and photos happen right away, at the scene.']]; }
    if (st.step === 2) {
      if (it.trace === 'one' || it.trace === 'few') { q = 'How do you collect ' + (it.trace === 'one' ? 'one hair you can see' : 'a few fibers you can see') + '?'; opts = [['With forceps (tweezers)', 1, 'Forceps pick up a single hair or fiber you can see without crushing it.'], ['With clear lifting tape', 2, 'Tape lifts are also used for hairs and fibers, especially on cloth. Forceps are the usual choice for one you can see.'], ['With the evidence vacuum', 0, 'A vacuum is for many tiny fibers on carpets and seats. For ones you can see, use forceps.'], ['With your bare fingers, carefully', 0, 'Bare fingers add your DNA and skin cells. Always use gloves and a tool.']]; }
      else { q = 'How do you pick up the ' + it.name.toLowerCase() + '?'; opts = [['Carefully, with gloved hands, touching as little as possible', 1, 'Gloved hands, and as little touching as possible, so prints and DNA stay on the item.'], ['With the evidence vacuum', 0, 'The vacuum is for many tiny fibers, not for a whole item.'], ['Quickly with bare hands, since it is already photographed', 0, 'Bare hands always add your DNA and prints. Gloves stay on.']]; }
    }
    if (st.step === 4) return pkLabel(st);
    if (st.step === 5) { q = 'Now seal the package with evidence tape. Where do your initials and the date go?'; opts = [['Across the tape, crossing onto the package on both sides', 1, 'If anyone opens it, the writing breaks and no longer lines up, so tampering shows.'], ['On the tape only, in the middle', 0, 'The writing must cross the edges of the tape onto the package, so a broken seal shows.'], ['Nowhere: writing on the tape can damage the evidence', 0, 'Writing goes on the outside of the package, not on the evidence. Initials and the date across the seal show who sealed it and when.']]; }
    if (st.step === 6) { q = 'You hand the package to the detective who will take it to the lab. What happens now?'; opts = [['Both of you sign the chain of custody log with names, date, and time', 1, 'Every handoff is written down, so there is no gap. An unbroken chain of custody lets the evidence be used in court.'], ['Hand it over. Only the lab needs to sign', 0, 'A handoff nobody signed is a gap in the chain of custody. The defense can argue someone tampered with it.'], ['Keep it in your car overnight, then sign in the morning', 0, 'Unrecorded time is a gap in the chain. The judge may not allow the evidence.']]; }
    var order = shuffle(opts);
    w.innerHTML = (st.step >= 5 && st.packHtml ? '<div class="pk-pack" role="img" aria-label="The packaged item">' + st.packHtml + '</div>' : '') + '<p class="lb-q">' + esc(q) + '</p><div class="lb-opts">' + order.map(function (o, i) { return '<button class="lb-opt" type="button" data-i="' + i + '">' + esc(o[0]) + '</button>'; }).join('') + '</div>' + spk(q + ' ' + order.map(function (o) { return o[0]; }).join('. '), 'Read the question');
    w.querySelectorAll('.lb-opt').forEach(function (b) { b.onclick = function () {
      var o = order[+b.getAttribute('data-i')];
      if (o[1]) { b.classList.add('good'); w.querySelectorAll('.lb-opt').forEach(function (x) { x.disabled = true; });
        fb(st, o[1] === 2 ? 'alt' : 'ok', o[1] === 2 ? '✓ Also correct' : '✓ Right', '<p>' + o[2] + '</p>');
        if (st.step === 5 && st.c) { var pk = w.querySelector('.pk-pack'); if (pk) sealOn(pk, st.c).then(function () { st.packHtml = pk.innerHTML; }); }
        if (st.step === 6) { var run = DB.pk.run; nextBtn(st, run.i + 1 >= run.ids.length ? 'See Results' : 'Next Item').onclick = function () { finishItem(st); }; }
        else nextBtn(st, 'Next step').onclick = function () { st.step++; pkStep(st); }; }
      else { st.missed = true; b.classList.add('bad'); b.disabled = true; fb(st, 'no', '✗ Not quite: “' + esc(o[0]) + '”', '<p>' + o[2] + '</p><p>Try another choice.</p>'); }
    }; });
  }
  function pkLabel(st) {
    var w = st.el.querySelector('#pkWork'); setSteps(st); st.el.querySelector('#pkFb').innerHTML = '';
    var all = shuffle(LABEL_OK.concat(LABEL_NO));
    w.innerHTML = '<p class="lb-q">Fill in the label. Tick everything that belongs on an evidence label.</p><div class="lb-check">' + all.map(function (x, i) { return '<label><input type="checkbox" data-x="' + esc(x) + '"> ' + esc(x) + '</label>'; }).join('') + '</div><div class="lb-row"><button class="k-btn k-primary" type="button" id="pkChk">Check Answer</button>' + spk('Tick everything that belongs on an evidence label. ' + all.join('. '), 'Read the choices') + '</div>';
    w.querySelector('#pkChk').onclick = function () {
      var miss = [], extra = [];
      w.querySelectorAll('input').forEach(function (c) { var x = c.getAttribute('data-x'), good = LABEL_OK.indexOf(x) >= 0; c.parentNode.className = c.checked === good ? (good ? 'good' : '') : 'bad'; if (good && !c.checked) miss.push(x); if (!good && c.checked) extra.push(x); });
      if (!miss.length && !extra.length) { w.querySelectorAll('input').forEach(function (c) { c.disabled = true; }); w.querySelector('#pkChk').remove();
        fb(st, 'ok', '✓ Right', '<p>A label tells the case number, item number, what it is, where it was found, the date and time, and who collected it.</p>'); nextBtn(st, 'Next step').onclick = function () { st.step++; pkStep(st); }; return; }
      st.missed = true;
      fb(st, 'no', '✗ Not quite', (miss.length ? '<p><b>Missing:</b> ' + esc(miss.join(', ')) + '.</p>' : '') + (extra.length ? '<p><b>Does not belong:</b> ' + esc(extra.join(', ')) + '. A label describes the item and who collected it. It never accuses anyone or reports results.</p>' : '') + '<p>Change your ticks and check again.</p>');
    };
  }
  function pkShelf(st) {
    var it = st.it, run = DB.pk.run, w = st.el.querySelector('#pkWork'); setSteps(st); st.el.querySelector('#pkFb').innerHTML = '';
    var h = '<p class="lb-q">' + (run.lv === 3 ? 'Package it.' : 'Which container?') + '</p><div class="pk-shelf" role="group" aria-label="Containers">' + CORDER.map(function (c) { return '<button class="pk-c" type="button" data-c="' + c + '"><img src="' + IMG + CONT[c].img + '" alt="">' + esc(CONT[c].name) + '</button>'; }).join('') + '</div>';
    if (run.lv > 1) h += '<div class="pk-dry"><button class="k-btn k-secondary" type="button" id="pkDry">💨 Air-dry it first</button></div>';
    h += '<p class="pk-hint">Drag the item onto a container, or click a container.</p>';
    w.innerHTML = h;
    w.querySelectorAll('.pk-c').forEach(function (b) { b.onclick = function () { choose(b.getAttribute('data-c')); }; });
    var dry = w.querySelector('#pkDry'); if (dry) dry.onclick = function () {
      if (st.done) return;
      if (!it.wet) { fb(st, 'no', 'It does not need drying', '<p>Only <b>wet clothing</b> is air-dried before packaging. The ' + esc(it.name.toLowerCase()) + ' can be packaged as it is.</p>'); return; }
      if (st.dried) return;
      st.dried = true; dry.disabled = true; dry.innerHTML = '<span class="pk-air">💨</span> Drying…';
      var a = st.el.querySelector('.pk-art');
      setTimeout(function () { a.innerHTML = art(it.art, false); st.el.querySelector('.pk-tag').textContent = it.tag.replace('wet', 'dried'); dry.textContent = '✓ Air-dried'; fb(st, 'ok', '✓ Dried', '<p>Wet clothing is spread out to <b>air-dry</b> first (never in a hot dryer, which can damage the evidence). Now package it.</p>'); }, calm ? 0 : 1400);
    };
    drag(st, choose);
    function choose(c) {
      if (st.done) return; var b = w.querySelector('[data-c=' + c + ']'), why = CONT[c].use;
      w.querySelectorAll('.pk-c').forEach(function (x) { x.classList.remove('bad', 'show'); });
      if (c === it.ok && !st.dried) { st.missed = true; b.classList.add('bad');
        fb(st, 'no', '✗ Right container, but not yet', '<p>' + (it.art === 'jeans' ? 'These jeans are' : 'This shirt is') + ' <b>wet</b>. Sealed wet, it grows mold, and mold can ruin blood and DNA. <b>Air-dry it first</b>, then use the paper bag.</p>');
        var d = w.querySelector('#pkDry'); if (d) d.classList.add('show'); return; }
      if (c === it.ok || (it.alt && it.alt[c])) {
        st.done = true; var alt = c !== it.ok;
        var svg = st.el.querySelector('.pk-art svg'), stage = document.createElement('div'); stage.className = 'pk-pack'; stage.setAttribute('role', 'img'); stage.setAttribute('aria-label', 'The ' + it.name.toLowerCase() + ' goes into the ' + CONT[c].name.toLowerCase() + ', and it is closed' + (run.lv === 3 ? '.' : ' and sealed.'));
        b.classList.add(alt ? 'alt' : 'good');
        w.querySelectorAll('.pk-shelf,.pk-hint,.pk-dry').forEach(function (x) { x.style.display = 'none'; }); w.querySelector('.lb-q').textContent = 'Packaging it…';
        w.appendChild(stage); st.c = c; say(st.el, 'Packaging it in the ' + CONT[c].name.toLowerCase() + '.');
        var itemSvg = svg.outerHTML; svg.style.visibility = 'hidden';
        packAnim(stage, c, itemSvg, run.lv < 3).then(function () {
          w.querySelector('.lb-q').textContent = run.lv === 3 ? 'Packaged. Next, the label.' : 'Packaged and sealed.'; st.packHtml = stage.innerHTML;
          if (alt) fb(st, 'alt', '✓ Also accepted: ' + esc(CONT[c].name), '<p>' + it.alt[c] + '</p>');
          else fb(st, 'ok', '✓ Right: ' + esc(CONT[c].name), '<p>' + it.why + '</p>');
          var last = run.i + 1 >= run.ids.length;
          nextBtn(st, run.lv === 3 ? 'Next step' : last ? 'See Results' : 'Next Item').onclick = function () { if (run.lv === 3) { st.step = 4; st.done = false; pkStep(st); } else finishItem(st); };
        });
        return;
      }
      st.missed = true; b.classList.add('bad');
      var right = w.querySelector('[data-c=' + it.ok + ']'); right.classList.add('show');
      fb(st, 'no', '✗ Not the ' + esc(CONT[c].name.toLowerCase()), '<p>' + ((it.no && it.no[c]) || why) + '</p><p><b>Your teacher’s answer:</b> ' + it.why + '</p><p>Now put it in the ' + esc(CONT[it.ok].name.toLowerCase()) + '.</p>');
    }
  }
  function finishItem(st) {
    var run = DB.pk.run; if (!st.missed) run.score++; else run.miss.push(st.it.id);
    run.i++; save();
    if (run.i >= run.ids.length) return pkResults(st.el); pkItem(st.el);
  }
  function pkResults(el) {
    var run = DB.pk.run, n = run.ids.length, lv = run.lv; DB.pk.best[lv] = Math.max(+(String(DB.pk.best[lv] || '0').split(' ')[0]) || 0, run.score) + ' of ' + n;
    var miss = run.miss.map(itemById).filter(Boolean); DB.pk.run = null; save();
    var h = '<div class="lb pk-res"><div class="lb-live" aria-live="polite"></div><h3 style="margin:0">Level ' + lv + ' results</h3><p class="pk-score">' + run.score + ' of ' + n + ' right on the first try</p>';
    if (miss.length) h += '<p><b>Review these:</b></p><ul>' + miss.map(function (it) { return '<li><b>' + esc(it.name) + '</b> → ' + esc(CONT[it.ok].name) + (it.wet ? ' (air-dried first)' : '') + '. ' + it.why + '</li>'; }).join('') + '</ul>';
    else h += '<p>Every item was right on the first try.</p>';
    var nextLv = lv < 3 ? lv + 1 : 0, rec = miss.length ? '<button class="k-btn k-primary" type="button" data-lv="' + lv + '">Try Again</button>' + (nextLv ? '<button class="k-btn k-secondary" type="button" data-lv="' + nextLv + '">Level ' + nextLv + '</button>' : '') : (nextLv ? '<button class="k-btn k-primary" type="button" data-lv="' + nextLv + '">Go to Level ' + nextLv + '</button><button class="k-btn k-secondary" type="button" data-lv="' + lv + '">Play Again</button>' : '<button class="k-btn k-primary" type="button" data-lv="3">Play Again</button>');
    h += '<div class="lb-row">' + rec + '<button class="k-btn k-tertiary" type="button" data-go="levels">All levels</button></div></div>';
    el.innerHTML = h; say(el, run.score + ' of ' + n + ' right on the first try.');
    el.querySelectorAll('[data-lv]').forEach(function (b) { b.onclick = function () { pkNew(el, +b.getAttribute('data-lv')); }; });
    el.querySelector('[data-go=levels]').onclick = function () { pkHome(el); };
  }
  /* Packing animations (2026-12-13, ChatGPT batch E1): open container, the item drops in, it closes, then evidence tape and initials.
     Each set keeps one shared scale so its frames line up; everything sits on the same bottom line. */
  var PK = 'img/lab/pack/';
  var PACK = {
    bag: { s: 0.7, frames: [['paper-bag-open', 210, 344], ['paper-bag-fold-one', 211, 294], ['paper-bag-fold-two', 208, 276]], sealed: ['paper-bag-sealed', 210, 274], tape: [0.83, 150, 1] },
    vial: { s: 0.6, open: ['containers-vial-open', 182, 280], closed: ['containers-vial-closed', 193, 354], cap: ['containers-vial-cap', 165, 102], capAt: 0.74, tape: [0.73, 120] },
    can: { s: 0.72, open: ['containers-can-open', 265, 288], closed: ['containers-can-closed', 265, 288], cap: ['containers-can-lid', 262, 165], capAt: 0.6, tape: [0.8, 210] },
    box: { s: 0.62, open: ['case-open', 275, 356], closed: ['case-closed', 285, 246], tape: [0.52, 190] },
    baggie: { s: 0.62, open: ['../container-plastic-baggie-open', 360, 360], closed: ['../container-plastic-baggie-sealed', 360, 360], tape: [0.8, 150] }
  };
  function pimg(f, sc, extra) { var i = document.createElement('img'); i.src = (f[0].indexOf('../') === 0 ? 'img/lab/' + f[0].slice(3) : PK + f[0]) + '.png'; i.alt = ''; i.width = Math.round(f[1] * sc); i.height = Math.round(f[2] * sc); i.style.width = i.width + 'px'; i.style.height = i.height + 'px'; if (extra) i.className = extra; return i; }
  function anim(el, kf, ms, ease) { return new Promise(function (res) { if (calm || !el.animate) { var last = kf[kf.length - 1]; for (var k in last) if (k !== 'offset') el.style[k] = last[k]; return res(); } var a = el.animate(kf, { duration: ms, easing: ease || 'ease-in-out', fill: 'forwards' }); a.onfinish = function () { res(); }; }); }
  function wait(ms) { return new Promise(function (res) { setTimeout(res, calm ? 0 : ms); }); }
  function swap(stage, old, nu) { stage.appendChild(nu); nu.style.opacity = calm ? 1 : 0; return anim(nu, [{ opacity: 0 }, { opacity: 1 }], 220).then(function () { if (old && old.parentNode) old.remove(); return nu; }); }
  function tapeOn(stage, at, width, inkOnly) {
    var h = stage.clientHeight || 270, d = document.createElement('div'); d.className = 'pk-seal'; d.style.width = width + 'px'; d.style.bottom = Math.round(16 + at - 15) + 'px';
    d.innerHTML = '<svg viewBox="0 0 200 34" width="100%" height="100%" preserveAspectRatio="none">' + (inkOnly ? '' : '<rect x="0" y="6" width="200" height="22" fill="#d42b2b" opacity=".92"/>') + '<path d="M30 26c6-20 10 6 16-12s8 14 14 0 4-8 10 4M90 28c4-18 12-16 10 0M108 26l14-20M126 26c10-18 16-8 8 0s14-6 20-12" fill="none" stroke="#111" stroke-width="3" stroke-linecap="round"/></svg>';
    stage.appendChild(d); return wait(1150);
  }
  function sealOn(stage, c) {
    var P = PACK[c]; if (c === 'bindle') return tapeOn(stage, 104, 96);
    if (c === 'bag') { var cur = stage.querySelector('img'); return swap(stage, cur, pimg(P.sealed, P.s)).then(function () { return tapeOn(stage, Math.round(P.sealed[2] * P.s * P.tape[0]), P.tape[1], true); }); }
    var top = (P.closed || P.open); return tapeOn(stage, Math.round(top[2] * P.s * P.tape[0]), P.tape[1]);
  }
  function bindleSvg() {
    return '<svg class="pk-fr" viewBox="0 0 200 200" width="230" height="230" style="bottom:4px" aria-hidden="true"><g id="bdV">' +
      '<rect id="bdT" x="30" y="30" width="140" height="46.7" fill="#f2f1ea" stroke="#cfcdc2"/><rect x="30" y="76.7" width="140" height="46.6" fill="#f7f6f0" stroke="#cfcdc2"/><rect id="bdB" x="30" y="123.3" width="140" height="46.7" fill="#f2f1ea" stroke="#cfcdc2"/></g>' +
      '<g id="bdH" style="opacity:0"><rect id="bdL" x="30" y="76.7" width="46.7" height="46.6" fill="#e9e8df" stroke="#c4c2b6"/><rect x="76.7" y="76.7" width="46.6" height="46.6" fill="#efeee6" stroke="#c4c2b6"/><rect id="bdR" x="123.3" y="76.7" width="46.7" height="46.6" fill="#e9e8df" stroke="#c4c2b6"/></g></svg>';
  }
  function fold(el, origin, ms) { el.style.transformBox = 'fill-box'; el.style.transformOrigin = origin; return anim(el, [{ transform: 'scale(1,1)' }, { transform: /^(left|right)/.test(origin) ? 'scale(-1,1)' : 'scale(1,-1)', filter: 'brightness(.92)' }], ms); }
  function packAnim(stage, c, itemSvg, doSeal) {
    stage.innerHTML = '<span class="pk-cap2">Packaging: ' + esc(CONT[c].name.toLowerCase()) + '</span>'; var P = PACK[c], base;
    if (c === 'bindle') { stage.insertAdjacentHTML('beforeend', bindleSvg()); }
    else { base = pimg(P.frames ? P.frames[0] : P.open, P.s); stage.appendChild(base); }
    var mouth = c === 'bindle' ? 120 : Math.round((P.frames ? P.frames[0][2] : P.open[2]) * P.s * (c === 'box' ? 0.22 : 0.7));
    var g = document.createElement('div'); g.className = 'pk-ghost'; g.innerHTML = itemSvg; stage.appendChild(g);
    var drop = (stage.clientHeight || 270) - 16 - mouth - 60;
    return anim(g, [{ transform: 'translateY(-110px) scale(1)', opacity: 0 }, { transform: 'translateY(0) scale(1)', opacity: 1, offset: 0.3 }, { transform: 'translateY(' + drop + 'px) scale(.45)', opacity: 0 }], 900, 'ease-in').then(function () {
      g.remove();
      if (c === 'bag') return wait(150).then(function () { return swap(stage, base, pimg(P.frames[1], P.s)); }).then(function (n) { return wait(250).then(function () { return swap(stage, n, pimg(P.frames[2], P.s)); }); });
      if (c === 'vial' || c === 'can') {
        var cap = pimg(P.cap, P.s, 'pk-cap'), stop = (stage.clientHeight || 270) - 16 - Math.round(P.open[2] * P.s * P.capAt) - cap.height;
        cap.style.marginLeft = (-cap.width / 2) + 'px'; cap.style.transform = 'none'; stage.appendChild(cap);
        return anim(cap, [{ transform: 'translateY(-' + cap.height + 'px)' }, { transform: 'translateY(' + stop + 'px)' }], 650, 'cubic-bezier(.3,1.3,.6,1)').then(function () { return c === 'vial' ? anim(cap, [{ transform: 'translateY(' + stop + 'px) rotate(0)' }, { transform: 'translateY(' + (stop + 4) + 'px) rotate(-8deg)' }, { transform: 'translateY(' + (stop + 6) + 'px) rotate(0)' }], 380) : wait(80); })
          .then(function () { return swap(stage, base, pimg(P.closed, P.s)); }).then(function () { cap.remove(); });
      }
      if (c === 'box') return wait(120).then(function () { return anim(base, [{ transform: 'translateX(-50%) scaleY(1)' }, { transform: 'translateX(-50%) scaleY(.72)' }], 260); }).then(function () { return swap(stage, base, pimg(P.closed, P.s)); });
      if (c === 'baggie') return wait(150).then(function () { return swap(stage, base, pimg(P.closed, P.s)); });
      var T = stage.querySelector('#bdT'), B = stage.querySelector('#bdB');
      return fold(T, 'center bottom', 340).then(function () { return fold(B, 'center top', 340); }).then(function () {
        stage.querySelector('#bdV').style.opacity = 0; stage.querySelector('#bdH').style.opacity = 1;
        return fold(stage.querySelector('#bdL'), 'right center', 300);
      }).then(function () { return fold(stage.querySelector('#bdR'), 'left center', 300); });
    }).then(function () { return doSeal ? sealOn(stage, c) : null; });
  }
  function seal(b) {
    if (calm) return; var s = document.createElement('div'); s.className = 'pk-seal';
    s.innerHTML = '<svg viewBox="0 0 200 34" width="100%" height="100%" preserveAspectRatio="none"><rect x="0" y="6" width="200" height="22" fill="#d42b2b" opacity=".9"/><path d="M30 26c6-20 10 6 16-12s8 14 14 0 4-8 10 4M90 28c4-18 12-16 10 0M108 26l14-20M126 26c10-18 16-8 8 0s14-6 20-12" fill="none" stroke="#111" stroke-width="3" stroke-linecap="round"/></svg>';
    b.appendChild(s);
  }
  function fly(from, to, done) {
    if (calm || !from || !to || !from.getBoundingClientRect || !document.body.animate) return done();
    var a = from.getBoundingClientRect(), z = to.getBoundingClientRect(), g = document.createElement('div');
    g.className = 'lb-ghost'; g.innerHTML = from.outerHTML; g.style.left = a.left + 'px'; g.style.top = a.top + 'px'; g.style.width = a.width + 'px'; g.style.height = a.height + 'px';
    document.body.appendChild(g); from.style.visibility = 'hidden';
    var dx = z.left + z.width / 2 - (a.left + a.width / 2), dy = z.top + z.height * 0.4 - (a.top + a.height / 2);
    var an = g.animate([{ transform: 'translate(0,0) scale(1)', opacity: 1 }, { transform: 'translate(' + dx * 0.6 + 'px,' + (dy * 0.6 - 60) + 'px) scale(.7)', opacity: 1, offset: 0.6 }, { transform: 'translate(' + dx + 'px,' + dy + 'px) scale(.25)', opacity: 0 }], { duration: 650, easing: 'ease-in' });
    an.onfinish = function () { g.remove(); done(); };
  }
  function drag(st, choose) {
    var card = st.el.querySelector('#pkItem'), g = null, sx = 0, sy = 0, moved = false, hot = null;
    function over(x, y) { var e = document.elementFromPoint(x, y); return e && e.closest ? e.closest('.pk-c') : null; }
    card.addEventListener('pointerdown', function (e) {
      if (st.done || st.step !== 3) return; sx = e.clientX; sy = e.clientY; moved = false;
      card.setPointerCapture && card.setPointerCapture(e.pointerId);
      function mv(ev) {
        if (!moved && Math.abs(ev.clientX - sx) + Math.abs(ev.clientY - sy) < 6) return;
        if (!moved) { moved = true; g = document.createElement('div'); g.className = 'lb-ghost'; g.innerHTML = card.querySelector('svg').outerHTML; document.body.appendChild(g); card.classList.add('drag'); }
        g.style.left = (ev.clientX - 60) + 'px'; g.style.top = (ev.clientY - 60) + 'px';
        var o = over(ev.clientX, ev.clientY); if (o !== hot) { if (hot) hot.classList.remove('hot'); hot = o; if (hot) hot.classList.add('hot'); }
      }
      function up(ev) {
        card.removeEventListener('pointermove', mv); card.removeEventListener('pointerup', up); card.removeEventListener('pointercancel', up);
        if (g) g.remove(); g = null; card.classList.remove('drag'); if (hot) hot.classList.remove('hot');
        var o = moved ? over(ev.clientX, ev.clientY) : null; hot = null;
        if (o) choose(o.getAttribute('data-c'));
        else if (!moved) { var f = st.el.querySelector('.pk-c'); if (f) f.focus(); say(st.el, 'Now choose a container.'); }
      }
      card.addEventListener('pointermove', mv); card.addEventListener('pointerup', up); card.addEventListener('pointercancel', up);
    });
  }

  /* ================= DEVELOP A PRINT ================= */
  var W = 360, H = 440;
  var SURF = {
    glass: { name: 'Drinking glass', por: false, dark: true, pic: 'surface-drinking-glass-clean.png', blurb: 'Smooth glass, held in front of a black card' },
    phone: { name: 'Phone screen', por: false, dark: true, pic: 'surface-smartphone.png', blurb: 'Smooth, dark glass' },
    can: { name: 'Metal soda can', por: false, dark: false, pic: 'surface-soda-can-clean.png', blurb: 'Smooth, shiny metal' },
    door: { name: 'Painted door', por: false, dark: true, blurb: 'Smooth, dark green paint' },
    paper: { name: 'Letter', por: true, dark: false, pic: 'surface-envelope-with-paper.png', blurb: 'A paper letter in an envelope' },
    box: { name: 'Cardboard box', por: true, dark: false, blurb: 'Cardboard' }
  };
  var SORDER = ['glass', 'phone', 'can', 'door', 'paper', 'box'];
  var METH = {
    black: { name: 'Black powder', sub: 'Brush on', kind: 'powder', col: [18, 18, 22], tool: 'tool-powder-brush.png' },
    gray: { name: 'Gray powder', sub: 'Brush on', kind: 'powder', col: [214, 216, 222], tool: 'tool-powder-brush.png' },
    magnetic: { name: 'Magnetic powder', sub: 'Magnet wand', kind: 'powder', col: [22, 22, 26], tool: 'tool-magnetic-wand-loaded.png', beyond: true, clean: true },
    glue: { name: 'Superglue fuming', sub: 'Cyanoacrylate', kind: 'glue', col: [246, 246, 240] },
    ninhydrin: { name: 'Ninhydrin', sub: 'Spray', kind: 'spray', col: [128, 42, 158] },
    iodine: { name: 'Iodine fuming', sub: 'Fuming tank', kind: 'iodine', col: [186, 124, 34] },
    silver: { name: 'Silver nitrate', sub: 'Spray + UV light', kind: 'silver', col: [26, 20, 26] },
    light: { name: 'Forensic light', sub: 'Blue light', kind: 'light', col: [140, 215, 255], beyond: true, tool: 'tool-light-source.png' }
  };
  var MORDER = ['black', 'gray', 'magnetic', 'glue', 'ninhydrin', 'iodine', 'silver', 'light'];
  function judge(s, m) {
    var S = SURF[s], M = METH[m], por = S.por;
    if (m === 'black' || m === 'gray') {
      if (por) return { ok: 0, q: 0.3, smear: true, msg: 'In your class, powder dusting is for <b>nonporous</b> surfaces. Paper soaked up the sweat, so the powder sticks everywhere and the print comes out weak and smudged. For paper, use <b>ninhydrin</b>, <b>iodine fuming</b>, or <b>silver nitrate</b>.' };
      var good = (m === 'black') !== S.dark;
      return { ok: 1, q: good ? 1 : 0.22, msg: good ? 'Powder dusting is for <b>nonporous</b> surfaces like this one. ' + (m === 'black' ? 'Black powder shows up on a light surface.' : 'Gray powder shows up on a dark surface.') : 'The method is right for a nonporous surface, but ' + (m === 'black' ? 'black powder on a dark surface' : 'gray powder on a light surface') + ' is hard to see. Pick the powder that <b>contrasts</b> with the surface: ' + (S.dark ? 'gray' : 'black') + '.', contrast: !good };
    }
    if (m === 'magnetic') return por ? { ok: 2, q: 0.85, msg: '<b>Beyond your class:</b> real labs do use magnetic powder on some paper, because no bristles touch the print. On your test, paper prints are developed with <b>ninhydrin</b>, <b>iodine fuming</b>, or <b>silver nitrate</b>.' } : { ok: 2, q: S.dark ? 0.25 : 0.95, msg: '<b>Beyond your class:</b> magnetic powder is a gentle kind of powder dusting: a magnet holds the iron powder, so no bristles touch the print. On your test, this counts as powder dusting.' + (S.dark ? ' Black magnetic powder is still hard to see on a dark surface.' : '') };
    if (m === 'glue') return por ? { ok: 0, q: 0.12, msg: 'In your class, superglue (cyanoacrylate) fuming is for <b>nonporous</b> surfaces like glass, metal, and plastic. On paper, the sweat has soaked in, so you get almost nothing. For paper, use <b>ninhydrin</b>, <b>iodine fuming</b>, or <b>silver nitrate</b>.' } : { ok: 1, q: S.dark ? 1 : 0.5, msg: 'Superglue fumes stick to the sweat and oil and harden into <b>white</b> ridges. It works on <b>nonporous</b> surfaces like this one.' + (S.dark ? '' : ' White ridges are hard to see on a light surface, so real labs often photograph them against a dark background or dust them afterward.') };
    if (m === 'ninhydrin' || m === 'iodine' || m === 'silver') {
      var nm = M.name;
      if (!por) return { ok: 0, q: 0.08, msg: 'In your class, ' + nm.toLowerCase() + ' is for <b>porous</b> surfaces like paper and cardboard, where the sweat has soaked in. On a smooth ' + S.name.toLowerCase() + ', it runs off. For this surface, use <b>powder</b> or <b>superglue fuming</b>.' };
      return { ok: 1, q: 1, msg: m === 'ninhydrin' ? 'Ninhydrin reacts with the <b>amino acids</b> in sweat on a <b>porous</b> surface and turns the print <b>purple</b> (Ruhemann’s purple).' : m === 'iodine' ? 'Iodine fumes turn the print <b>brown-yellow</b> on a <b>porous</b> surface, but the color <b>fades</b> fast, so it must be photographed right away.' : 'Silver nitrate reacts with the <b>salt</b> in sweat on a <b>porous</b> surface. The print turns <b>dark</b> under <b>UV light</b>.' };
    }
    return { ok: 2, q: 0.7, msg: '<b>Beyond your class:</b> a forensic light makes some prints glow, especially after they are treated with a dye or special powder. Real labs use it to find and photograph prints. On your test, use the methods from class.' };
  }
  function rng(seed) { var s = (seed >>> 0) || 7; return function () { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return (s % 100000) / 100000; }; }
  function makePrint(seed) {
    var r = rng(seed), types = ['loop', 'loop', 'whorl', 'arch'], type = types[Math.floor(r() * 4)], dir = r() < 0.5 ? 1 : -1;
    var M = new Float32Array(W * H), cx = W / 2, cy = H * 0.5, rx = W * 0.36, ry = H * 0.4, per = 9;
    var ccx = cx + dir * (r() * 10 - 2), ccy = cy - 6 + r() * 16, ex = ccx + dir * rx * 2.2, ey = ccy + ry * 0.55, gaps = [], i;
    for (i = 0; i < 46; i++) gaps.push([cx + (r() * 2 - 1) * rx * 0.9, cy + (r() * 2 - 1) * ry * 0.9, 2 + r() * 3.5]);
    var ph0 = r() * 6, vx = ex - ccx, vy = ey - ccy, vl = vx * vx + vy * vy;
    for (var y = 0; y < H; y++) for (var x = 0; x < W; x++) {
      var u = (x - cx) / rx, v = (y - cy) / ry, e = u * u + v * v; if (e > 1) continue;
      var wx = x + 2.6 * Math.sin(y / 19 + ph0) + 1.6 * Math.sin(x / 31), wy = y + 2.2 * Math.sin(x / 24 + ph0);
      var arch = (wy + (type === 'arch' ? 42 : 30) * Math.exp(-Math.pow((wx - cx) / (rx * 0.62), 2)) * (wy < cy + 40 ? 1 : 0.4)) / per, ph = arch;
      if (type !== 'arch') {
        var dc;
        if (type === 'loop') { var t = Math.max(0, Math.min(1, ((wx - ccx) * vx + (wy - ccy) * vy) / vl)), px = ccx + t * vx - wx, py = ccy + t * vy - wy; dc = Math.sqrt(px * px + py * py); }
        else dc = Math.sqrt((wx - ccx) * (wx - ccx) + (wy - ccy) * (wy - ccy) / 1.25);
        var k = sm(per * 4.6, per * 7.2, dc); ph = (dc / per) * (1 - k) + arch * k;
      }
      var rid = 0.5 + 0.5 * Math.cos(2 * Math.PI * ph), val = sm(0.42, 0.72, rid) * sm(1, 0.82, e) * (0.72 + 0.28 * Math.sin(x / 37 + y / 53 + ph0));
      for (var g = 0; g < gaps.length; g++) { var dx = x - gaps[g][0], dy = y - gaps[g][1], d2 = dx * dx + dy * dy, rr = gaps[g][2]; if (d2 < rr * rr) val *= Math.sqrt(d2) / rr; }
      M[y * W + x] = val;
    }
    return M;
  }
  function paintSurface(ctx, s, w, h) {
    var sx = w / W, i, g;
    ctx.save(); ctx.scale(sx, h / H);
    if (s === 'glass') { ctx.fillStyle = '#121318'; ctx.fillRect(0, 0, W, H); g = ctx.createLinearGradient(0, 0, W, H); g.addColorStop(0, 'rgba(170,200,225,.16)'); g.addColorStop(0.45, 'rgba(170,200,225,.05)'); g.addColorStop(0.5, 'rgba(255,255,255,.14)'); g.addColorStop(0.56, 'rgba(170,200,225,.05)'); g.addColorStop(1, 'rgba(170,200,225,.12)'); ctx.fillStyle = g; ctx.fillRect(20, 0, W - 40, H); ctx.strokeStyle = 'rgba(200,225,245,.35)'; ctx.lineWidth = 3; ctx.strokeRect(20, -4, W - 40, H + 8); }
    if (s === 'can') { g = ctx.createLinearGradient(0, 0, W, 0); [['#7c838b', 0], ['#dfe3e8', 0.22], ['#a8aeb5', 0.45], ['#f2f4f6', 0.62], ['#8b9199', 1]].forEach(function (c) { g.addColorStop(c[1], c[0]); }); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 0.08; for (i = 0; i < W; i += 3) { ctx.fillStyle = i % 2 ? '#000' : '#fff'; ctx.fillRect(i, 0, 1, H); } ctx.globalAlpha = 1; }
    if (s === 'phone') { ctx.fillStyle = '#05060a'; ctx.fillRect(0, 0, W, H); g = ctx.createLinearGradient(0, 0, W, H); g.addColorStop(0, 'rgba(255,255,255,.07)'); g.addColorStop(0.4, 'rgba(255,255,255,0)'); g.addColorStop(0.55, 'rgba(255,255,255,.05)'); g.addColorStop(1, 'rgba(255,255,255,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); }
    if (s === 'door') { ctx.fillStyle = '#1f3a2d'; ctx.fillRect(0, 0, W, H); ctx.strokeStyle = 'rgba(0,0,0,.35)'; ctx.lineWidth = 8; ctx.strokeRect(34, 30, W - 68, H - 60); ctx.strokeStyle = 'rgba(255,255,255,.07)'; ctx.lineWidth = 3; ctx.strokeRect(42, 38, W - 84, H - 76); }
    if (s === 'paper') { ctx.fillStyle = '#f5f3ec'; ctx.fillRect(0, 0, W, H); ctx.strokeStyle = 'rgba(90,140,210,.35)'; ctx.lineWidth = 1.2; for (i = 40; i < H; i += 24) { ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(W, i); ctx.stroke(); } ctx.strokeStyle = 'rgba(220,80,90,.45)'; ctx.beginPath(); ctx.moveTo(52, 0); ctx.lineTo(52, H); ctx.stroke(); }
    if (s === 'box') { ctx.fillStyle = '#b98f5e'; ctx.fillRect(0, 0, W, H); ctx.fillStyle = 'rgba(255,255,255,.05)'; for (i = 0; i < W; i += 14) ctx.fillRect(i, 0, 6, H); }
    if (s === 'paper' || s === 'box') { var R = rng(5); ctx.fillStyle = 'rgba(0,0,0,.05)'; for (i = 0; i < 900; i++) ctx.fillRect(R() * W, R() * H, 1.4, 1.4); }
    ctx.restore();
  }

  function fpHome(el) {
    css(); DB.fp = DB.fp || { done: {} };
    var h = '<div class="lb"><div class="lb-live" aria-live="polite"></div><p>Someone touched one of these. The print is <b>latent</b> (hidden): it is made of sweat and oil, so you cannot see it yet. Pick a surface to start. The same print stays with you through every step.</p><div class="fp-surfs">' +
      SORDER.map(function (s) { var d = DB.fp.done[s]; return '<button class="fp-surf" type="button" data-s="' + s + '"><span class="fp-th"><canvas width="180" height="86" aria-hidden="true"></canvas>' + (SURF[s].pic ? '<img src="' + IMG + SURF[s].pic + '" alt="">' : '') + '</span><b>' + esc(SURF[s].name) + '</b><small>' + esc(SURF[s].blurb) + '</small>' + (d ? '<br><span class="lb-best">✓ Developed with ' + esc(METH[d].name.toLowerCase()) + '</span>' : '') + '</button>'; }).join('') + '</div></div>';
    el.innerHTML = h;
    el.querySelectorAll('.fp-surf').forEach(function (b) { var c = b.querySelector('canvas'); paintSurface(c.getContext('2d'), b.getAttribute('data-s'), 180, 86); b.onclick = function () { fpRun(el, b.getAttribute('data-s')); }; });
  }
  function fpRun(el, s) {
    var S = SURF[s], seed = Math.floor(Math.random() * 1e9), M = makePrint(seed), base = document.createElement('canvas'); base.width = W; base.height = H; paintSurface(base.getContext('2d'), s, W, H);
    var C = new Float32Array(W * H), N = new Float32Array(W * H); var R = rng(seed + 11); for (var i = 0; i < N.length; i++) N[i] = R();
    var st = { el: el, s: s, M: M, C: C, N: N, base: base, meth: null, g: 0, uv: false, light: null, lifted: 0, photos: 0, tried: {}, phase: 'look', firstOk: true };
    var h = '<div class="lb"><div class="lb-live" aria-live="polite"></div><div class="lb-top"><span class="lb-prog">' + esc(S.name) + '</span><button class="k-btn k-tertiary" type="button" data-go="surf">Pick another surface</button></div>' +
      '<ol class="lb-steps" aria-label="Steps">' + ['Look', 'Pick a method', 'Develop', 'Photograph', 'Lift'].map(function (x, i) { return '<li data-st="' + i + '">' + (i + 1) + '. ' + x + '</li>'; }).join('') + '</ol>' +
      '<div class="fp-wrap"><div><div class="fp-bench" id="fpBench"><canvas width="' + W + '" height="' + H + '" role="img" aria-label="The ' + esc(S.name.toLowerCase()) + ' up close"></canvas><img class="fp-tool" alt=""><div class="fp-fumes"></div><div class="fp-tape"></div><div class="fp-flash"></div><span class="fp-lab" hidden></span></div>' +
      '<div class="fp-photos" id="fpPhotos" aria-label="Photos you took"></div><div id="fpCard"></div></div><div id="fpSide"></div></div></div>';
    el.innerHTML = h; el.querySelector('[data-go=surf]').onclick = function () { stopAll(st); fpHome(el); };
    st.cv = el.querySelector('#fpBench canvas'); st.ctx = st.cv.getContext('2d'); st.img = st.ctx.createImageData(W, H);
    st.layer = document.createElement('canvas'); st.layer.width = W; st.layer.height = H;
    draw(st); bench(st); fpLook(st);
  }
  function steps(st, n) { st.el.querySelectorAll('.lb-steps li').forEach(function (li, i) { li.className = i < n ? 'done' : i === n ? 'on' : ''; if (i === 4 && st.meth && METH[st.meth].kind !== 'powder') li.style.display = 'none'; }); }
  function side(st, html) { var s = st.el.querySelector('#fpSide'); s.innerHTML = html; return s; }
  function sfb(st, kind, head, body) { var b = st.el.querySelector('#fpFb'); if (!b) return; b.innerHTML = '<div class="lb-fb ' + kind + '" role="status"><b class="h">' + head + '</b>' + body + '<div class="lb-row">' + spk(head + ' ' + body) + '</div></div>'; say(st.el, txt(head + ' ' + body)); }
  function fpLook(st) {
    steps(st, 0); var S = SURF[st.s];
    var sd = side(st, '<p class="lb-q">Look closely. Can you see a fingerprint?</p><div class="lb-opts"><button class="lb-opt" type="button" data-a="1">Yes, I can see it</button><button class="lb-opt" type="button" data-a="0">No, it is hidden</button></div><div id="fpFb"></div>');
    sd.querySelectorAll('.lb-opt').forEach(function (b) { b.onclick = function () {
      sd.querySelectorAll('.lb-opt').forEach(function (x) { x.disabled = true; }); b.classList.add(b.getAttribute('data-a') === '0' ? 'good' : 'bad');
      sfb(st, 'ok', b.getAttribute('data-a') === '0' ? '✓ Right: it is latent' : 'Look again: there is nothing to see', '<p>A <b>latent</b> print is made of sweat and oil from the skin, so it stays hidden until it is developed. (A <b>patent</b> print can be seen, like one in paint. A <b>plastic</b> print is pressed into something soft.)</p>');
      var n = document.createElement('div'); n.innerHTML = '<p class="lb-q" style="margin-top:14px">Is the ' + esc(S.name.toLowerCase()) + ' porous or nonporous?</p><p class="lb-note">Porous things soak liquids up. Not sure? Test it with a drop of water.</p><div class="lb-row"><button class="k-btn k-secondary" type="button" id="fpDrop">💧 Test with a drop of water</button></div><div class="lb-opts"><button class="lb-opt" type="button" data-p="1">Porous: it soaks things up</button><button class="lb-opt" type="button" data-p="0">Nonporous: smooth, nothing soaks in</button></div><div id="fpFb2"></div>';
      sd.appendChild(n);
      n.querySelector('#fpDrop').onclick = function () { dropTest(st); };
      n.querySelectorAll('[data-p]').forEach(function (o) { o.onclick = function () {
        var right = (o.getAttribute('data-p') === '1') === S.por; o.classList.add(right ? 'good' : 'bad');
        var box = n.querySelector('#fpFb2');
        if (!right) { o.disabled = true; box.innerHTML = '<div class="lb-fb no" role="status"><b class="h">✗ Not quite</b><p>' + (S.por ? 'Paper and cardboard soak liquids up, so they are <b>porous</b>.' : 'Glass, metal, and paint are smooth, and nothing soaks in, so they are <b>nonporous</b>.') + ' Try the drop of water to see.</p></div>'; say(st.el, txt(box.innerHTML)); return; }
        n.querySelectorAll('[data-p]').forEach(function (x) { x.disabled = true; });
        box.innerHTML = '<div class="lb-fb ok" role="status"><b class="h">✓ Right: ' + (S.por ? 'porous' : 'nonporous') + '</b><p>' + (S.por ? 'The sweat in the print has soaked into the paper fibers.' : 'The sweat and oil sit on top of the smooth surface.') + ' The surface decides which method works.</p><div class="lb-row"><button class="k-btn k-primary" type="button" id="fpGo">Pick a method</button></div></div>';
        n.querySelector('#fpGo').onclick = function () { fpPick(st); }; n.querySelector('#fpGo').focus();
      }; });
    }; });
  }
  function dropTest(st) {
    var b = st.el.querySelector('#fpBench'), d = document.createElement('div'); d.className = 'fp-drop'; b.appendChild(d);
    var lab = b.querySelector('.fp-lab'); lab.hidden = false;
    setTimeout(function () {
      if (SURF[st.s].por) { d.style.width = d.style.height = '120px'; d.style.margin = '-60px'; d.style.opacity = '.35'; d.style.background = 'radial-gradient(circle,rgba(60,70,90,.55),rgba(60,70,90,.15) 70%,transparent)'; lab.textContent = 'The water soaks in and spreads: porous'; }
      else { d.style.transform = 'scale(1.08,.92)'; lab.textContent = 'The water beads up on top: nonporous'; }
      say(st.el, lab.textContent);
    }, 60);
    setTimeout(function () { d.style.opacity = '0'; setTimeout(function () { d.remove(); lab.hidden = true; }, 1400); }, 3400);
  }
  function fpPick(st) {
    steps(st, 1); reset(st);
    var sd = side(st, '<p class="lb-q">Pick a method to develop the print on the ' + esc(SURF[st.s].name.toLowerCase()) + '.</p><div class="fp-tray">' + MORDER.map(function (m) { var M = METH[m]; return '<button class="fp-pick' + (st.tried[m] ? ' tried' : '') + '" type="button" data-m="' + m + '">' + esc(M.name) + (M.beyond ? '<span class="lb-beyond">Beyond class</span>' : '') + '<small>' + esc(M.sub) + (st.tried[m] ? ' · tried' : '') + '</small></button>'; }).join('') + '</div><p class="lb-note">Your class: powder and superglue for nonporous surfaces; ninhydrin, iodine, and silver nitrate for porous ones. Try any method and see what happens.</p><div id="fpFb"></div>');
    sd.querySelectorAll('.fp-pick').forEach(function (b) { b.onclick = function () { st.meth = b.getAttribute('data-m'); st.tried[st.meth] = 1; st.j = judge(st.s, st.meth); if (!st.j.ok || st.j.contrast) st.firstOk = false; fpDevelop(st); }; });
  }
  function reset(st) { stopAll(st); st.C.fill(0); st.g = 0; st.uv = false; st.light = null; st.lifted = 0; st.devDone = false; var b = st.el.querySelector('#fpBench'); b.querySelector('.fp-fumes').innerHTML = ''; var t = b.querySelector('.fp-tape'); t.style.top = '-60%'; t.style.left = '8%'; t.style.transform = ''; draw(st); }
  function stopAll(st) { if (st.timer) { clearInterval(st.timer); st.timer = null; } if (st.raf) { cancelAnimationFrame(st.raf); st.raf = null; } }
  function draw(st) {
    var ctx = st.ctx, M = st.M, C = st.C, N = st.N, d = st.img.data, m = st.meth ? METH[st.meth] : null, q = st.j ? st.j.q : 0, kind = m ? m.kind : '', col = m ? m.col : [0, 0, 0];
    ctx.drawImage(st.base, 0, 0);
    if (!m) return;
    var lx = st.light ? st.light[0] : -999, ly = st.light ? st.light[1] : -999;
    for (var i = 0, p = 0; i < M.length; i++, p += 4) {
      var a = 0, cov = C[i], mm = M[i];
      if (kind === 'powder') { a = mm * cov * q * (0.75 + 0.25 * N[i]); var haze = cov * ((m.clean ? 0.05 : 0.12) + (st.j.smear ? 0.35 : 0)) * N[i]; if (st.j.smear) a = Math.min(1, a * 0.6 + mm * cov * 0.12); a = Math.min(1, a + haze); if (st.lifted) a *= 1 - 0.7 * st.lifted; }
      else if (kind === 'glue') a = mm * st.g * q * (0.8 + 0.2 * N[i]);
      else if (kind === 'spray') a = mm * cov * st.g * q * (0.85 + 0.15 * N[i]) + cov * 0.05 * st.g;
      else if (kind === 'iodine') a = mm * st.g * q * (0.85 + 0.15 * N[i]) + st.g * 0.06;
      else if (kind === 'silver') a = st.uv ? mm * cov * q * 0.9 : mm * cov * q * 0.04;
      else if (kind === 'light') { var x = i % W, y = (i / W) | 0, dd = (x - lx) * (x - lx) + (y - ly) * (y - ly); a = dd < 4900 ? mm * q * (1 - dd / 4900) : 0; }
      d[p] = col[0]; d[p + 1] = col[1]; d[p + 2] = col[2]; d[p + 3] = Math.max(0, Math.min(255, a * 255));
    }
    st.layer.getContext('2d').putImageData(st.img, 0, 0);
    if (kind === 'light') { ctx.fillStyle = 'rgba(0,0,10,.55)'; ctx.fillRect(0, 0, W, H); if (st.light) { var gr = ctx.createRadialGradient(lx, ly, 0, lx, ly, 70); gr.addColorStop(0, 'rgba(90,150,255,.35)'); gr.addColorStop(1, 'rgba(90,150,255,0)'); ctx.fillStyle = gr; ctx.fillRect(0, 0, W, H); } }
    if (kind === 'silver' && st.uv) { ctx.fillStyle = 'rgba(95,50,200,.28)'; ctx.fillRect(0, 0, W, H); }
    ctx.drawImage(st.layer, 0, 0);
  }
  function coverage(st) { var M = st.M, C = st.C, n = 0, c = 0; for (var i = 0; i < M.length; i += 3) if (M[i] > 0.3) { n++; if (C[i] > 0.55) c++; } return n ? c / n : 0; }
  function paint(st, x, y, r, amt) { var C = st.C; for (var yy = Math.max(0, y - r | 0); yy < Math.min(H, y + r); yy++) for (var xx = Math.max(0, x - r | 0); xx < Math.min(W, x + r); xx++) { var d = ((xx - x) * (xx - x) + (yy - y) * (yy - y)) / (r * r); if (d < 1) { var i = yy * W + xx; C[i] = Math.min(1, C[i] + amt * (1 - d)); } } }
  function bench(st) {
    var b = st.el.querySelector('#fpBench'), tool = b.querySelector('.fp-tool'), down = false, last = 0;
    function pos(e) { var r = st.cv.getBoundingClientRect(); return [(e.clientX - r.left) * W / r.width, (e.clientY - r.top) * H / r.height, e.clientX - b.getBoundingClientRect().left, e.clientY - b.getBoundingClientRect().top]; }
    b.addEventListener('pointerdown', function (e) { if (!st.tool) return; down = true; b.setPointerCapture && b.setPointerCapture(e.pointerId); act(e); });
    b.addEventListener('pointermove', function (e) { if (!st.tool) return; var p = pos(e); tool.style.left = p[2] + 'px'; tool.style.top = p[3] + 'px'; tool.style.display = st.toolImg ? 'block' : 'none'; if (st.tool === 'light') { st.light = [p[0], p[1]]; sched(st); } if (down) act(e); });
    b.addEventListener('pointerup', function () { down = false; });
    b.addEventListener('pointerleave', function () { tool.style.display = 'none'; down = false; });
    function act(e) { var p = pos(e), now = Date.now(); if (st.tool === 'brush' || st.tool === 'spray') { paint(st, p[0], p[1], st.tool === 'spray' ? 46 : 30, st.tool === 'spray' ? 0.22 : 0.16); sched(st); if (now - last > 120) { last = now; progress(st); } } }
  }
  function sched(st) { if (st.raf) return; st.raf = requestAnimationFrame(function () { st.raf = null; draw(st); }); }
  function auto(st, done) { // keyboard and "do it for me": sweep the tool across the print in rows
    var rows = [], y; for (y = 70; y <= H - 60; y += 34) rows.push(y); var k = 0, x = 40, dir = 1;
    if (calm) { for (var r = 0; r < rows.length; r++) for (x = 40; x <= W - 40; x += 12) paint(st, x, rows[r], 34, 0.7); draw(st); progress(st); return done && done(); }
    st.timer = setInterval(function () {
      for (var s = 0; s < 3; s++) { paint(st, x, rows[k], st.tool === 'spray' ? 46 : 32, 0.34); x += dir * 14; if (x > W - 30 || x < 30) { dir = -dir; k++; if (k >= rows.length) { clearInterval(st.timer); st.timer = null; draw(st); progress(st); return done && done(); } } }
      draw(st); progress(st);
    }, 30);
  }
  function setTool(st, tool, img) { st.tool = tool; st.toolImg = img; var t = st.el.querySelector('.fp-tool'); if (img) t.src = IMG + img; t.style.display = 'none'; st.el.querySelector('#fpBench').style.cursor = tool ? 'crosshair' : ''; }
  function progress(st) { var m = st.el.querySelector('.fp-meter i'); if (!m) return; var c = coverage(st); m.style.width = Math.round(c * 100) + '%'; if (c > 0.82 && !st.devDone) { st.devDone = true; developed(st); } }
  function fumes(st, color, on) { var f = st.el.querySelector('.fp-fumes'); if (!on) { f.innerHTML = ''; return; } if (calm) return; var h = ''; for (var i = 0; i < 7; i++) h += '<i style="left:' + (i * 14 - 5) + '%;background:' + color + ';animation-delay:' + (i * 0.33) + 's"></i>'; f.innerHTML = h; }
  function ramp(st, to, ms, done) { var a = st.g, t0 = performance.now(); if (calm) { st.g = to; draw(st); return done && done(); } (function tick(t) { var k = Math.min(1, (t - t0) / ms); st.g = a + (to - a) * k; draw(st); if (k < 1) st.raf2 = requestAnimationFrame(tick); else if (done) done(); })(t0); }
  function fpDevelop(st) {
    steps(st, 2); var m = METH[st.meth], k = m.kind, S = SURF[st.s];
    var intro = { powder: (m.clean ? 'Drag the magnet wand over the surface. The iron powder sticks to the sweat and oil, and no bristles touch the print.' : 'Brush the powder lightly over the surface. Powder sticks to the sweat and oil in the ridges.'), glue: 'Put the item in the fuming chamber. Heated superglue gives off fumes that stick to the print.', spray: 'Spray ninhydrin evenly over the surface. Then wait for the color to develop.', iodine: 'Put the item in the fuming tank with iodine crystals. Watch the color, and be ready to photograph it.', silver: 'Spray silver nitrate over the surface. Then turn on the UV light.', light: 'Move the forensic light over the surface and watch for glowing ridges.' }[k];
    var hand = (k === 'powder' || k === 'spray' || k === 'silver');
    var sd = side(st, '<p class="lb-q">' + esc(m.name) + '</p><p>' + intro + '</p>' + (hand ? '<p class="lb-note">' + (k === 'powder' ? 'Drag on the picture to brush.' : 'Drag on the picture to spray.') + ' Or use the button.</p><div class="fp-meter" aria-hidden="true"><i></i></div>' : '') +
      '<div class="lb-row" id="fpAct"></div><div id="fpFb"></div><div class="lb-row"><button class="k-btn k-tertiary" type="button" id="fpOther">Try a different method</button></div>');
    sd.querySelector('#fpOther').onclick = function () { fpPick(st); };
    var act = sd.querySelector('#fpAct');
    function addBtn(label, fn, primary) { var b = document.createElement('button'); b.type = 'button'; b.className = 'k-btn ' + (primary ? 'k-primary' : 'k-secondary'); b.textContent = label; b.onclick = fn; act.appendChild(b); return b; }
    if (k === 'powder') { setTool(st, 'brush', m.tool); addBtn(m.clean ? 'Sweep the wand for me' : 'Brush for me', function () { auto(st); }, true); }
    if (k === 'spray' || k === 'silver') { setTool(st, 'spray', null); st.el.querySelector('#fpBench').style.cursor = 'cell'; addBtn('Spray for me', function () { auto(st); }, true); }
    if (k === 'light') { setTool(st, 'light', m.tool); st.light = [W / 2, H / 2]; draw(st); addBtn('I see it', function () { developed(st); }, true); }
    if (k === 'glue' || k === 'iodine') {
      setTool(st, null, null);
      addBtn(k === 'glue' ? 'Start fuming' : 'Put it in the iodine tank', function () {
        this.disabled = true; var lab = st.el.querySelector('.fp-lab'); lab.hidden = false; lab.textContent = k === 'glue' ? 'Fuming (sped up)…' : 'Iodine fumes (sped up)…';
        fumes(st, k === 'glue' ? 'rgba(235,240,245,.55)' : 'rgba(160,90,200,.5)', true);
        ramp(st, 1, 3200, function () { fumes(st, '', false); lab.hidden = true; developed(st); });
      }, true);
    }
  }
  function developed(st) {
    var m = METH[st.meth], k = m.kind, j = st.j, sd = st.el.querySelector('#fpSide'), act = sd.querySelector('#fpAct');
    setTool(st, k === 'light' ? 'light' : null, k === 'light' ? m.tool : null);
    if (k === 'spray' && st.g < 1) { act.innerHTML = '<button class="k-btn k-primary" type="button" id="fpWait">Wait for the color (sped up)</button>'; act.querySelector('#fpWait').onclick = function () { this.disabled = true; ramp(st, 1, 2600, function () { st.g = 1; done(); }); }; return; }
    if (k === 'silver' && !st.uv) { act.innerHTML = '<button class="k-btn k-primary" type="button" id="fpUV">Turn on the UV light</button>'; act.querySelector('#fpUV').onclick = function () { st.uv = true; draw(st); done(); }; say(st.el, 'Nothing shows yet. Turn on the UV light.'); return; }
    if (k === 'powder' || k === 'spray' || k === 'silver') { st.g = 1; }
    done();
    function done() {
      draw(st); act.innerHTML = '';
      var kind = j.ok === 1 && !j.contrast ? 'ok' : j.ok === 2 ? 'alt' : 'no';
      var head = kind === 'ok' ? '✓ The print developed' : kind === 'alt' ? 'Beyond your class' : j.contrast ? '✓ Right method, hard to see' : '✗ Not the method for this surface';
      sfb(st, kind, head, '<p>' + j.msg + '</p>');
      if (j.ok && j.q >= 0.5) {
        var b = document.createElement('button'); b.className = 'k-btn k-primary'; b.type = 'button'; b.textContent = '📷 Photograph it';
        b.onclick = function () { photo(st); }; act.appendChild(b); b.focus();
        if (k === 'iodine') iodineFade(st);
      } else { var t = document.createElement('button'); t.className = 'k-btn k-primary'; t.type = 'button'; t.textContent = 'Try a different method'; t.onclick = function () { fpPick(st); }; act.appendChild(t); t.focus(); }
    }
  }
  function iodineFade(st) {
    var lab = st.el.querySelector('.fp-lab'); lab.hidden = false; lab.textContent = 'Fading! Photograph it now.';
    if (calm) return;
    setTimeout(function () { if (st.photos || st.meth !== 'iodine') return; ramp(st, 0.05, 9000, function () { if (st.photos || st.meth !== 'iodine') return; lab.textContent = 'The print faded'; sfb(st, 'no', 'The print faded', '<p>Iodine prints fade fast. That is why they are <b>photographed right away</b>. Iodine can be fumed again, so try once more and take the photo sooner.</p>'); var a = st.el.querySelector('#fpAct'); a.innerHTML = '<button class="k-btn k-primary" type="button">Fume it again</button>'; a.firstChild.onclick = function () { reset(st); fpDevelop(st); }; }); }, 1800);
  }
  function photo(st) {
    var b = st.el.querySelector('#fpBench'), f = b.querySelector('.fp-flash'); f.classList.remove('go'); void f.offsetWidth; f.classList.add('go');
    if (st.raf2) cancelAnimationFrame(st.raf2); st.el.querySelector('.fp-lab').hidden = true;
    var c = document.createElement('canvas'); c.width = W; c.height = H; var x = c.getContext('2d'); x.drawImage(st.cv, 0, 0);
    x.fillStyle = '#fff'; x.fillRect(14, H - 44, 150, 30); x.fillRect(14, H - 160, 30, 146); x.fillStyle = '#111';
    for (var i = 0; i < 15; i++) { x.fillRect(14 + i * 10, H - 44, 1.5, i % 5 ? 8 : 14); x.fillRect(14, H - 44 - i * 10, i % 5 ? 8 : 14, 1.5); }
    for (i = 0; i < 3; i++) { x.fillRect(44 + i * 40, H - 26, 20, 10); x.fillRect(30, H - 150 + i * 40, 10, 20); }
    st.photos++;
    var fig = document.createElement('figure'); fig.innerHTML = '<img alt="Photo of the developed print with an L-shaped scale" src="' + c.toDataURL('image/jpeg', 0.8) + '"><figcaption>Photo ' + st.photos + ' · with scale</figcaption>';
    st.el.querySelector('#fpPhotos').appendChild(fig);
    steps(st, 3); var m = METH[st.meth], act = st.el.querySelector('#fpAct'); act.innerHTML = '';
    if (m.kind === 'powder' && st.j.ok) {
      sfb(st, 'ok', '✓ Photographed', '<p>Every developed print is <b>photographed first</b>, with a scale, before anything else touches it. Now lift it with tape so it can go on a card.</p>');
      var b2 = document.createElement('button'); b2.className = 'k-btn k-primary'; b2.type = 'button'; b2.textContent = 'Press clear tape over the print'; act.appendChild(b2); b2.focus();
      b2.onclick = function () { tape(st); };
    } else { sfb(st, 'ok', '✓ Photographed', '<p>' + (m.kind === 'iodine' ? 'Just in time: iodine prints fade, so the photo is the record.' : 'A chemically developed print is part of the paper or object, so it is not lifted with tape. The photo (and the item itself) are the record.') + '</p>'); finish(st); }
  }
  function tape(st) {
    var t = st.el.querySelector('.fp-tape'), act = st.el.querySelector('#fpAct'); steps(st, 4);
    t.style.top = '22%'; act.innerHTML = '<button class="k-btn k-primary" type="button">Peel the tape off</button>';
    say(st.el, 'The tape is pressed over the print.');
    act.firstChild.onclick = function () {
      this.disabled = true; t.style.left = '110%'; t.style.transform = 'rotate(12deg)';
      var t0 = performance.now(); (function tick(tm) { var k = Math.min(1, (tm - t0) / 700); st.lifted = k; draw(st); if (k < 1 && !calm) requestAnimationFrame(tick); else { st.lifted = 1; draw(st); card(st); } })(calm ? t0 + 700 : t0);
    };
  }
  function card(st) {
    var m = METH[st.meth], light = m.col[0] > 128, c = document.createElement('canvas'); c.width = W; c.height = H * 0.62; var x = c.getContext('2d');
    x.fillStyle = light ? '#111' : '#fbfbf8'; x.fillRect(0, 0, c.width, c.height);
    var cut = document.createElement('canvas'); cut.width = W; cut.height = H; cut.getContext('2d').putImageData(st.img, 0, 0);
    var M = st.M, C = st.C, im = cut.getContext('2d').createImageData(W, H), d = im.data;
    for (var i = 0, p = 0; i < M.length; i++, p += 4) { d[p] = m.col[0]; d[p + 1] = m.col[1]; d[p + 2] = m.col[2]; d[p + 3] = Math.min(255, M[i] * C[i] * st.j.q * 0.8 * (0.75 + 0.25 * st.N[i]) * 255); }
    cut.getContext('2d').putImageData(im, 0, 0);
    x.drawImage(cut, 0, H * 0.12, W, H * 0.7, W * 0.2, 0, W * 0.6, H * 0.62);
    var box = st.el.querySelector('#fpCard'); box.innerHTML = '<div class="fp-card"><canvas aria-label="The lifted print on a ' + (light ? 'black' : 'white') + ' lift card" role="img"></canvas><p class="lb-note">Lift card: ' + (light ? 'gray powder on a black card' : 'black powder on a white card') + '</p></div>';
    var cv = box.querySelector('canvas'); cv.width = c.width; cv.height = c.height; cv.getContext('2d').drawImage(c, 0, 0);
    sfb(st, 'ok', '✓ Lifted', '<p>The powder print came up on the tape, and the tape goes onto a <b>lift card</b> that ' + (light ? 'contrasts with gray powder (black)' : 'contrasts with black powder (white)') + '. It is the same print you photographed. Now it can be compared with prints on file.</p>');
    finish(st);
  }
  function finish(st) {
    var S = SURF[st.s]; if (st.j.ok === 1 && !st.j.contrast) { DB.fp.done[st.s] = st.meth; save(); }
    var act = st.el.querySelector('#fpAct'); act.innerHTML = ''; var oth = st.el.querySelector('#fpOther'); if (oth) oth.parentNode.remove();
    var left = SORDER.filter(function (s) { return !DB.fp.done[s]; });
    var b = document.createElement('button'); b.className = 'k-btn k-primary'; b.type = 'button'; b.textContent = left.length ? 'Try another surface' : 'Pick any surface'; b.onclick = function () { stopAll(st); fpHome(st.el); }; act.appendChild(b);
    var o = document.createElement('button'); o.className = 'k-btn k-secondary'; o.type = 'button'; o.textContent = 'Try another method here'; o.onclick = function () { fpPick(st); }; act.appendChild(o);
    var n = document.createElement('p'); n.className = 'lb-note'; n.textContent = (S.por ? 'Porous' : 'Nonporous') + ' surfaces done: ' + SORDER.filter(function (s) { return DB.fp.done[s]; }).length + ' of ' + SORDER.length + '.'; act.parentNode.insertBefore(n, act.nextSibling);
  }

  FS.labs.package = { u: 2, lesson: '2.5', name: 'Package It', blurb: 'Pick the right container for each piece of evidence, then label and seal it like an investigator.', render: function (el) { pkHome(el); } };
  FS.labs.prints = { u: 4, lesson: '4.7', name: 'Develop a Print', blurb: 'Pick a surface and a method, then brush, spray, or fume a hidden print until it appears. Photograph it and lift it.', render: function (el) { fpHome(el); } };
})();

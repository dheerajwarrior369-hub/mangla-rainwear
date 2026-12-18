/* MANGLA Rainwear · page behaviour (the engine stays untouched) */
(function () {
  'use strict';
  var D = window.MANGLA || [];
  var BY = {}; D.forEach(function (p) { BY[p.ref] = p; });
  var WA = '919050666063';
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var inr = function (v) { return '₹' + Number(v).toLocaleString('en-IN'); };
  var img = function (g) { return 'assets/p/' + g + '.webp'; };
  var NOPH = '<span class="noph"><b>MANGLA</b><small>Photo on request</small></span>';
  var CATN = { suit: 'Rain Suit', hivis: 'Reflective', pvc: 'PVC Suit', coat: 'Long Coat', poncho: 'Poncho', pants: 'Pants', work: 'Workwear' };
  var waLink = function (p) {
    var t = 'Namaste, mujhe MANGLA ' + p.name + (p.model ? ' (Model ' + p.model + ', Ref ' + p.ref + ')' : ' (Ref ' + p.ref + ')') + ' ke baare mein jaankari chahiye.';
    return 'https://wa.me/' + WA + '?text=' + encodeURIComponent(t);
  };
  var styleUrl = function (p) { return 'styles/' + (p.name + ' ' + (p.model || 'ref ' + p.ref)).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') + '/'; };
  var swatch = function (p) { return p.hex.map(function (h) { return '<i style="background:' + h + '"></i>'; }).join(''); };

  var inCat = function (p, c) { return c === 'all' || c.split(',').indexOf(p.cat) > -1; };
  /* ---------- counts on the tiles ---------- */
  $$('[data-count]').forEach(function (el) {
    var k = el.getAttribute('data-count').split(':');
    var n = D.filter(function (p) { return k[0] === 'who' ? p.who.indexOf(k[1]) > -1 : inCat(p, k[1]); }).length;
    el.textContent = n + ' styles';
  });

  /* ---------- catalogue ---------- */
  var grid = $('#grid'), state = { cat: 'all', who: 'all', q: '' }, shown = [], LIM = 12, lim = LIM;
  var cardHTML = function (p) {
    var mrp = p.mrp ? '<span class="card__mrp">' + inr(p.mrp) + '</span>' : '<span class="card__mrp ask">Ask price</span>';
    return '<a class="card" href="' + styleUrl(p) + '" data-ref="' + p.ref + '"><span class="card__img">' +
      (p.nophoto ? NOPH :
      '<img src="' + img(p.ref + '_g') + '" alt="' + esc(p.name + ', ' + p.colour) + '" loading="lazy">' +
      '<img class="h" src="' + img(p.ref + '_h') + '" alt="" loading="lazy">') +
      '<span class="card__tag">' + CATN[p.cat] + '</span></span>' +
      '<span class="card__row"><span>' + esc(p.name) + '</span>' + mrp + '</span>' +
      '<span class="card__sub" style="display:block">' + esc(p.model ? 'Model ' + p.model : 'Ref ' + p.ref) + ' · ' + esc(p.colour) + '</span>' +
      '<span class="sw">' + swatch(p) + '</span></a>';
  };
  var render = function () {
    var q = state.q.trim().toLowerCase().replace(/\s+/g, ' ');
    shown = D.filter(function (p) {
      if (!inCat(p, state.cat)) return false;
      if (state.who !== 'all' && p.who.indexOf(state.who) < 0) return false;
      if (q) {
        var hay = (p.name + ' ' + p.model + ' ' + p.ref + ' ' + p.type + ' ' + p.colour + ' ' + p.mat + ' ' + p.colours.join(' ')).toLowerCase();
        var hay2 = hay.replace(/[\s-]/g, '');
        if (hay.indexOf(q) < 0 && hay2.indexOf(q.replace(/[\s-]/g, '')) < 0) return false;
      }
      return true;
    });
    grid.innerHTML = shown.slice(0, lim).map(cardHTML).join('');
    $('#catCount').textContent = shown.length;
    $('#none').hidden = shown.length > 0;
    $('#moreWrap').hidden = shown.length <= lim;
    $('#moreN').textContent = shown.length;
  };
  var refilter = function () { lim = LIM; render(); };
  $('#more').addEventListener('click', function () { lim = Infinity; render(); });
  var setOn = function (sel, attr, val) { $$(sel).forEach(function (b) { b.classList.toggle('is-on', b.getAttribute(attr) === val); }); };
  $$('[data-cat]').forEach(function (b) { b.addEventListener('click', function () { state.cat = b.getAttribute('data-cat'); setOn('[data-cat]', 'data-cat', state.cat); refilter(); }); });
  $$('[data-who]').forEach(function (b) { b.addEventListener('click', function () { state.who = b.getAttribute('data-who'); setOn('[data-who]', 'data-who', state.who); refilter(); }); });
  var qt; $('#q').addEventListener('input', function (e) { clearTimeout(qt); qt = setTimeout(function () { state.q = e.target.value; refilter(); }, 120); });
  $('#reset').addEventListener('click', function () { state = { cat: 'all', who: 'all', q: '' }; $('#q').value = ''; setOn('[data-cat]', 'data-cat', 'all'); setOn('[data-who]', 'data-who', 'all'); refilter(); });
  $$('[data-go]').forEach(function (a) {
    a.addEventListener('click', function () {
      var g = a.getAttribute('data-go').split(':');
      state = { cat: 'all', who: 'all', q: state.q };
      state[g[0]] = g[1];
      setOn('[data-cat]', 'data-cat', state.cat); setOn('[data-who]', 'data-who', state.who); refilter();
      closeSheet();
    });
  });
  render();
  /* links from style pages: /#go=cat:suit or /#go=who:men */
  var goHash = function () {
    var m = /^#go=(cat|who):([\w,]+)$/.exec(location.hash); if (!m) return;
    state = { cat: 'all', who: 'all', q: '' }; state[m[1]] = m[2];
    setOn('[data-cat]', 'data-cat', state.cat); setOn('[data-who]', 'data-who', state.who); refilter();
    history.replaceState(null, '', location.pathname + '#catalogue');
    setTimeout(function () { var c = $('#catalogue'); if (c) c.scrollIntoView(); }, 60);
  };
  goHash(); window.addEventListener('hashchange', goHash);

  /* ---------- product dialog ---------- */
  var pd = $('#pd'), cur = null, list = D;
  var open = function (ref, from) {
    var p = BY[ref]; if (!p) return; cur = p;
    list = from === 'grid' && shown.length ? shown : D;
    $('#pdGal').innerHTML = p.nophoto ? NOPH : p.gal.map(function (g, i) { return '<img src="' + img(g) + '" alt="' + esc(p.name) + ' photo ' + (i + 1) + '">'; }).join('');
    $('#pdGal').scrollLeft = 0;
    $('#pdRef').textContent = 'Ref ' + p.ref + (p.model ? ' · Model ' + p.model : '');
    $('#pdName').textContent = p.name;
    $('#pdType').textContent = [p.type, p.mat].filter(Boolean).join(' · ');
    $('#pdMrp').innerHTML = p.mrp ? 'MRP ' + inr(p.mrp) + '<small>per piece</small>' : 'Price on request<small>ask on WhatsApp</small>';
    $('#pdFeat').innerHTML = p.bullets.map(function (b) { return '<li>' + esc(b) + '</li>'; }).join('');
    var rows = [['Colour', '<span class="pd__sw">' + swatch(p) + '</span>' + esc(p.colour)]];
    if (p.colours.length) rows.push(['Also in', esc(p.colours.join(', '))]);
    if (p.sizes.length) rows.push(['Sizes', '<span class="szs">' + p.sizes.map(function (s) { return '<span>' + esc(s) + '</span>'; }).join('') + '</span>']);
    if (p.pack) rows.push(['Pack', esc(p.pack) + ' pieces per box']);
    $('#pdSpec').innerHTML = rows.map(function (r) { return '<div><dt>' + r[0] + '</dt><dd>' + r[1] + '</dd></div>'; }).join('');
    $('#pdWa').href = waLink(p);
    $('#pdPage').href = styleUrl(p);
    if (!pd.open) { pd.showModal(); document.documentElement.style.overflow = 'hidden'; }
  };
  var step = function (d) { var i = list.indexOf(cur); if (i < 0) i = 0; open(list[(i + d + list.length) % list.length].ref, list === shown ? 'grid' : ''); $('.pd__info', pd).scrollTop = 0; };
  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-ref]'); if (!b) return;
    if (b.tagName === 'A' && (e.metaKey || e.ctrlKey || e.shiftKey || e.button)) return; // new tab: let the style page open
    e.preventDefault(); open(b.getAttribute('data-ref'), b.classList.contains('card') ? 'grid' : '');
  });
  $('#pdPrev').addEventListener('click', function () { step(-1); });
  $('#pdNext').addEventListener('click', function () { step(1); });
  $('[data-close]', pd).addEventListener('click', function () { pd.close(); });
  pd.addEventListener('click', function (e) { if (e.target === pd) pd.close(); });
  pd.addEventListener('close', function () { document.documentElement.style.overflow = ''; });
  pd.addEventListener('keydown', function (e) { if (e.key === 'ArrowRight') step(1); if (e.key === 'ArrowLeft') step(-1); });

  /* ---------- mobile sheet ---------- */
  var mb = $('.nav__menu'), sheet = $('#sheet');
  function closeSheet() { sheet.hidden = true; mb.setAttribute('aria-expanded', 'false'); mb.textContent = 'Menu'; }
  mb.addEventListener('click', function () { var o = sheet.hidden; sheet.hidden = !o; mb.setAttribute('aria-expanded', String(o)); mb.textContent = o ? 'Close' : 'Menu'; });
  $$('a', sheet).forEach(function (a) { a.addEventListener('click', closeSheet); });

  /* ---------- HERO: rain behind the glass, fog + drops on it, the wiper ---------- */
  var hero = $('.hero'), stage = $('.hero__stage'), gc = $('.hero__glass'), rc = $('.hero__rain');
  if (!reduce && gc.getContext) {
    var g = gc.getContext('2d'), r = rc.getContext('2d');
    var fog = document.createElement('canvas'), f = fog.getContext('2d');
    var W = 0, H = 0, dpr = 1, drops = [], rain = [], prevA = Math.PI, ptr = null, heroVis = true, N = 0;
    // one pre-rendered water bead, drawn scaled for every drop
    var bead = document.createElement('canvas'); bead.width = bead.height = 64;
    (function () {
      var b = bead.getContext('2d'), gr = b.createRadialGradient(32, 32, 10, 32, 32, 31);
      gr.addColorStop(0, 'rgba(255,255,255,0.10)'); gr.addColorStop(.78, 'rgba(255,255,255,0.16)'); gr.addColorStop(.93, 'rgba(235,244,250,0.42)'); gr.addColorStop(1, 'rgba(235,244,250,0)');
      b.fillStyle = gr; b.beginPath(); b.arc(32, 32, 31, 0, 7); b.fill();
      var sh = b.createLinearGradient(0, 20, 0, 64); sh.addColorStop(0, 'rgba(0,0,0,0)'); sh.addColorStop(1, 'rgba(5,15,25,.22)');
      b.globalCompositeOperation = 'source-atop'; b.fillStyle = sh; b.fillRect(0, 0, 64, 64); b.globalCompositeOperation = 'source-over';
      var hl = b.createRadialGradient(23, 21, 0, 23, 21, 10); hl.addColorStop(0, 'rgba(255,255,255,.95)'); hl.addColorStop(1, 'rgba(255,255,255,0)');
      b.fillStyle = hl; b.beginPath(); b.arc(23, 21, 10, 0, 7); b.fill();
      var lo = b.createRadialGradient(38, 47, 0, 38, 47, 13); lo.addColorStop(0, 'rgba(255,255,255,.45)'); lo.addColorStop(1, 'rgba(255,255,255,0)');
      b.fillStyle = lo; b.beginPath(); b.arc(38, 47, 13, 0, 7); b.fill();
    })();
    var fogFill = function (a) {
      f.globalCompositeOperation = 'source-over'; f.globalAlpha = a;
      var gr = f.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#c6d3db'); gr.addColorStop(.6, '#b9c8d1'); gr.addColorStop(1, '#a9bac4');
      f.fillStyle = gr; f.fillRect(0, 0, W, H); f.globalAlpha = 1;
    };
    var erase = function (x, y, rad) { f.globalCompositeOperation = 'destination-out'; f.beginPath(); f.arc(x, y, rad, 0, 7); f.fill(); };
    var newDrop = function (y) {
      var big = Math.random() < .12, rad = big ? 5 + Math.random() * 6 : 1.4 + Math.random() * 3.6;
      var d = { x: Math.random() * W, y: y == null ? Math.random() * H : y, r: rad, vy: 0, slide: big && Math.random() < .6 };
      erase(d.x, d.y, d.r * .55); return d;
    };
    var size = function () {
      dpr = Math.min(window.devicePixelRatio || 1, 1.5); W = stage.clientWidth; H = stage.clientHeight;
      [gc, rc, fog].forEach(function (c) { c.width = Math.round(W * dpr); c.height = Math.round(H * dpr); });
      [g, r, f].forEach(function (c) { c.setTransform(dpr, 0, 0, dpr, 0, 0); });
      fogFill(1); N = Math.round(W * H / 6500); drops = [];
      for (var i = 0; i < N; i++) drops.push(newDrop());
      rain = []; for (var k = 0; k < Math.round(W / 9); k++) rain.push({ x: Math.random() * W, y: Math.random() * H, l: 12 + Math.random() * 26, v: 16 + Math.random() * 14 });
      prevA = Math.PI + wiperT() * Math.PI;
      if (prevA > Math.PI + .001) sweep(Math.PI, prevA);
    };
    var heroP = function () { var b = hero.getBoundingClientRect(), span = hero.offsetHeight - innerHeight; return span > 0 ? Math.min(1, Math.max(0, -b.top / span)) : 0; };
    var wiperT = function () { var t = Math.min(1, heroP() / .6); return t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; };
    var pivot = function () { return { x: W * .5, y: H * 1.04, L: Math.hypot(W * .56, H * 1.08) }; };
    var sweep = function (a1, a2) {
      if (Math.abs(a2 - a1) < 1e-4) return;
      var P = pivot(), lo = Math.min(a1, a2) - .02, hi = Math.max(a1, a2) + .02;
      f.globalCompositeOperation = 'destination-out'; f.beginPath(); f.moveTo(P.x, P.y); f.arc(P.x, P.y, P.L, lo, hi); f.closePath(); f.fill();
      drops = drops.filter(function (d) { var a = Math.atan2(d.y - P.y, d.x - P.x); if (a < 0) a += Math.PI * 2; return !(a >= lo && a <= hi); });
    };
    var drawBlade = function (a) {
      if (a <= Math.PI + .01 || a >= Math.PI * 2 - .01) return;
      var P = pivot(), cx = Math.cos(a), sy = Math.sin(a);
      g.lineCap = 'round';
      g.strokeStyle = '#11161c'; g.lineWidth = 7; g.beginPath(); g.moveTo(P.x + cx * P.L * .08, P.y + sy * P.L * .08); g.lineTo(P.x + cx * P.L * .9, P.y + sy * P.L * .9); g.stroke();
      g.strokeStyle = '#05080b'; g.lineWidth = 13; g.beginPath(); g.moveTo(P.x + cx * P.L * .3, P.y + sy * P.L * .3); g.lineTo(P.x + cx * P.L * .99, P.y + sy * P.L * .99); g.stroke();
      g.strokeStyle = 'rgba(255,255,255,.18)'; g.lineWidth = 2; g.beginPath(); g.moveTo(P.x + cx * P.L * .3 - sy * 4, P.y + sy * P.L * .3 + cx * 4); g.lineTo(P.x + cx * P.L * .99 - sy * 4, P.y + sy * P.L * .99 + cx * 4); g.stroke();
    };
    var last = 0;
    var frame = function (now) {
      requestAnimationFrame(frame);
      if (!heroVis) return;
      var dt = Math.min(2, (now - (last || now)) / 16.7); last = now;
      // rain behind glass
      r.clearRect(0, 0, W, H); r.strokeStyle = 'rgba(225,235,242,.32)'; r.lineWidth = 1; r.beginPath();
      for (var i = 0; i < rain.length; i++) { var s = rain[i]; s.y += s.v * dt; s.x -= s.v * .12 * dt; if (s.y > H) { s.y = -s.l; s.x = Math.random() * W * 1.1; } r.moveTo(s.x, s.y); r.lineTo(s.x + s.l * .12, s.y - s.l); }
      r.stroke();
      // fog slowly returns, new drops keep landing
      fogFill(.0022 * dt);
      for (var k = 0; k < 2; k++) if (drops.length < N && Math.random() < .5) drops.push(newDrop());
      // wiper follows scroll
      var a = Math.PI + wiperT() * Math.PI;
      if (Math.abs(a - prevA) > 1e-4) { sweep(prevA, a); prevA = a; }
      // pointer wipes like a hand on the glass
      if (ptr && ptr.moved) {
        f.globalCompositeOperation = 'destination-out'; f.lineCap = 'round'; f.lineWidth = ptr.w; f.beginPath(); f.moveTo(ptr.px, ptr.py); f.lineTo(ptr.x, ptr.y); f.stroke();
        var rr = ptr.w * .55;
        drops = drops.filter(function (d) { var dx = d.x - ptr.x, dy = d.y - ptr.y; return dx * dx + dy * dy > rr * rr; });
        ptr.px = ptr.x; ptr.py = ptr.y; ptr.moved = false;
      }
      // sliding drops cut trails
      for (var j = 0; j < drops.length; j++) {
        var d = drops[j];
        if (d.slide) {
          d.vy = Math.min(4.5, d.vy + .05 * dt + (Math.random() < .02 ? .8 : 0)); if (Math.random() < .015) d.vy *= .2;
          var oy = d.y; d.y += d.vy * dt; d.x += (Math.random() - .5) * .6;
          f.globalCompositeOperation = 'destination-out'; f.lineWidth = d.r * .8; f.lineCap = 'round'; f.beginPath(); f.moveTo(d.x, oy); f.lineTo(d.x, d.y); f.stroke();
          if (Math.random() < .04) drops.push({ x: d.x + (Math.random() - .5) * 2, y: oy, r: d.r * .35, vy: 0, slide: false });
          if (d.y > H + 20) { drops[j] = newDrop(-10); }
        }
      }
      if (drops.length > N * 1.6) drops.splice(0, drops.length - N * 1.6);
      // compose
      g.clearRect(0, 0, W, H);
      g.globalAlpha = .64; g.drawImage(fog, 0, 0, W, H); g.globalAlpha = 1;
      for (var m = 0; m < drops.length; m++) { var e = drops[m], z = e.r * 2.2; g.drawImage(bead, e.x - z / 2, e.y - z / 2, z, z); }
      drawBlade(a);
    };
    size();
    addEventListener('resize', function () { if (Math.abs(stage.clientWidth - W) > 40 || Math.abs(stage.clientHeight - H) > 120) size(); });
    new IntersectionObserver(function (es) { heroVis = es[0].isIntersecting; }).observe(stage);
    if (fine) {
      stage.addEventListener('pointermove', function (e) {
        var b = stage.getBoundingClientRect(), x = e.clientX - b.left, y = e.clientY - b.top;
        if (!ptr) ptr = { px: x, py: y, x: x, y: y, w: 70 };
        ptr.x = x; ptr.y = y; ptr.moved = true;
      });
      stage.addEventListener('pointerleave', function () { ptr = null; });
    }
    requestAnimationFrame(frame);
  }

  ScrollCraft.mount(document.body);
})();

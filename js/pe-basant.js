/*
 * Past Enlighten: the Basant look. Loaded by pe-theme.js only while a theme with the "kites" decoration is live.
 *  - home hero: paper kites on strings (canvas). Tap or click a kite to cut its string.
 *  - bunting, paper stripes and a faint kite pattern across the site (CSS below)
 *  - a small, closable Basant 2027 note, bottom left. It stops showing by itself after the festival.
 * Festival dates: 12, 13 and 14 March 2027. If the government changes them, edit START, END and DATES here.
 */
(function () {
  'use strict';
  if (window.PEBasant) return;
  var START = Date.parse('2027-03-12T00:00:00+05:00'), END = Date.parse('2027-03-15T00:00:00+05:00');
  var DATES = '12 to 14 March 2027';
  var GUIDE = 'blog/basant-2027-lahore-dates-rules-visitors.html';
  var NOTE_KEY = 'pe_basant_note_2027', NOTE_DAYS = 5;
  var ROOT = '', still = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  var C = { red: '#e0342b', orange: '#f5821f', yellow: '#ffc928', green: '#2e9e4f', teal: '#0fa3a3', blue: '#1f6fc4', cream: '#fff6dc', ink: '#0b3540' };
  var PAPERS = [[C.red, C.yellow], [C.teal, C.cream], [C.yellow, C.red], [C.green, C.yellow], [C.blue, C.orange], [C.orange, C.cream], [C.red, C.cream], [C.yellow, C.blue]];

  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function svgUrl(s) { return 'url("data:image/svg+xml,' + encodeURIComponent(s) + '")'; }
  function kiteSvg(x, y, s, a, b, rot) {
    return '<g transform="translate(' + x + ' ' + y + ') rotate(' + (rot || 0) + ') scale(' + s + ')"><path d="M0-10 10 0 0 11-10 0z" fill="' + a + '"/><path d="M0-10 10 0 0 11z" fill="' + b + '"/><path d="M0 9 4 15-4 15z" fill="' + a + '"/></g>';
  }
  function dayText() {
    var now = Date.now();
    if (now >= END) return '';
    if (now >= START) return 'Happening now';
    var d = Math.ceil((START - now) / 864e5);
    return d === 1 ? 'Starts tomorrow' : d + ' days to go';
  }

  // ---------------------------------------------------------------- styles
  function styles() {
    if (document.getElementById('pe-basant-style')) return;
    var cols = [[C.red, C.yellow], [C.teal, C.cream], [C.orange, C.red], [C.green, C.yellow], [C.yellow, C.blue], [C.blue, C.cream]];
    var bunting = '<svg xmlns="http://www.w3.org/2000/svg" width="240" height="40"><path d="M0 4Q60 15 120 4T240 4" fill="none" stroke="#fff6dc" stroke-width="1.3"/>' +
      cols.map(function (c, i) { var x = 20 + i * 40, y = 20 + (i % 3 === 1 ? 3 : 0); return kiteSvg(x, y, 0.95, c[0], c[1], i % 2 ? 7 : -7); }).join('') + '</svg>';
    var faint = '<svg xmlns="http://www.w3.org/2000/svg" width="360" height="300" fill="none" stroke="#b3541e" stroke-opacity=".13" stroke-width="1.4"><g transform="translate(70 70) rotate(18)"><path d="M0-26 26 0 0 29-26 0zM0-26V29M-26 0Q0-22 26 0"/><path d="M0 29 9 41-9 41z"/></g><path d="M66 112Q60 190 150 230"/><g transform="translate(270 190) rotate(-20)"><path d="M0-20 20 0 0 22-20 0zM0-20V22M-20 0Q0-17 20 0"/><path d="M0 22 7 31-7 31z"/></g><path d="M281 221Q300 270 250 300"/></svg>';
    var stripes = 'repeating-linear-gradient(90deg,' + [C.red, C.yellow, C.teal, C.orange, C.green, C.blue].map(function (c, i) { return c + ' ' + i * 26 + 'px ' + (i + 1) * 26 + 'px'; }).join(',') + ')';
    var s =
      // hero: warm sunset instead of the dark green wash
      'html.pe-basant #home{min-height:620px;background:#f0a24a}' +
      'html.pe-basant #home>.absolute.inset-0>.absolute{background:none}' +
      'html.pe-basant #home>.absolute.inset-0::after{content:"";position:absolute;inset:0;background:radial-gradient(ellipse 50% 52% at 50% 40%,rgba(58,20,6,.84) 0%,rgba(58,20,6,.66) 55%,rgba(58,20,6,0) 100%),linear-gradient(to top,rgba(42,14,4,.82),rgba(42,14,4,0) 42%)}' +
      '@media(max-width:767px){html.pe-basant #home>.absolute.inset-0::after{background:linear-gradient(to bottom,rgba(58,20,6,.12) 0,rgba(58,20,6,.7) 20%,rgba(58,20,6,.76) 70%,rgba(42,14,4,.88))}html.pe-basant #home{padding-top:64px}}' +
      'html.pe-basant #home img.hero-parallax-bg{object-position:72% 30%}' +
      'html.pe-basant #home h1,html.pe-basant #home .pe-hero-campaign{text-shadow:0 2px 14px rgba(30,8,0,.6)}html.pe-basant #home h1 span{text-shadow:none}' +
      'html.pe-basant #pe3dHeroCanvas{display:none}' +
      '#peKites{position:absolute;inset:0;width:100%;height:100%;z-index:4;pointer-events:none}' +
      '.pe-bunting{position:absolute;left:0;right:0;top:0;height:40px;z-index:6;pointer-events:none;background:' + svgUrl(bunting) + ' 50% 0/240px 40px repeat-x}' +
      '.pe-kite-hint{margin:14px auto 0;font:600 12.5px/1.4 "Plus Jakarta Sans",system-ui,sans-serif;color:#ffe9b0}.pe-kite-hint b{color:#fff}' +
      // whole site
      'html.pe-basant .pe-bar{border-bottom:0;padding-bottom:14px}html.pe-basant .pe-bar::after{content:"";position:absolute;left:0;right:0;bottom:0;height:5px;background:' + stripes + '}' +
      'html.pe-basant:not(.dark-mode) section.bg-warmgray,html.pe-basant:not(.dark-mode) section.bg-stone-50,html.pe-basant:not(.dark-mode) section[class*="bg-stone-100"]{background-image:' + svgUrl(faint) + ';background-size:360px 300px}' +
      'html.pe-basant .tour-card{position:relative}html.pe-basant .tour-card::before{content:"";position:absolute;left:0;right:0;top:0;height:5px;z-index:14;pointer-events:none;background:' + stripes + '}' +
      'html.pe-basant footer{position:relative}html.pe-basant footer::before{content:"";display:block;position:absolute;left:0;right:0;top:0;height:40px;pointer-events:none;background:' + svgUrl(bunting) + ' 50% 0/240px 40px repeat-x}html.pe-basant footer{padding-top:56px!important}' +
      // note
      '.pe-note{position:fixed;left:20px;bottom:76px;z-index:44;width:300px;max-width:calc(100vw - 32px);background:#fffaf0;color:#2b2a26;border-radius:16px;box-shadow:0 22px 55px rgba(5,30,38,.38);font:400 14px/1.5 "Plus Jakarta Sans",system-ui,sans-serif;animation:pe-note-in .55s cubic-bezier(.2,.9,.3,1.15) both}' +
      '.pe-note-pic{position:relative;height:96px;border-radius:16px 16px 0 0;overflow:hidden;background:#f0a24a}.pe-note-pic img{width:100%;height:100%;object-fit:cover;object-position:80% 22%;display:block}' +
      '.pe-note-pic::after{content:"";position:absolute;left:0;right:0;bottom:0;height:5px;background:' + stripes + '}' +
      '.pe-note-days{position:absolute;left:12px;bottom:15px;background:#0b3540;color:#ffd75e;font-weight:800;font-size:12px;line-height:1;padding:7px 11px;border-radius:999px}' +
      '.pe-note-body{padding:13px 18px 16px}.pe-note h2{margin:0;font:800 21px/1.2 "Playfair Display",Georgia,serif;color:#0b3540}.pe-note .when{margin:3px 0 7px;font-weight:700;color:#a8341a}.pe-note p{margin:0}' +
      '.pe-note a{display:inline-block;margin-top:11px;background:#ffc928;color:#0b3540;font-weight:800;padding:10px 18px;border-radius:999px;text-decoration:none}.pe-note a:hover{background:#ffb800}' +
      '.pe-note button{position:absolute;right:8px;top:8px;z-index:2;width:36px;height:36px;border:0;border-radius:50%;background:#fff;color:#0b3540;font-size:22px;line-height:1;cursor:pointer;box-shadow:0 2px 8px rgba(0,0,0,.28)}' +
      '.pe-note a:focus-visible,.pe-note button:focus-visible{outline:3px solid #0fa3a3;outline-offset:2px}' +
      '.pe-note-kite{position:absolute;right:-16px;top:-44px;width:62px;height:80px;pointer-events:none;transform-origin:50% 100%;animation:pe-sway 3.4s ease-in-out infinite alternate}' +
      'html.dark-mode .pe-note{background:#0e2f38;color:#dbe7e6}html.dark-mode .pe-note h2{color:#ffe9b0}html.dark-mode .pe-note .when{color:#ffc07a}' +
      '@keyframes pe-note-in{from{opacity:0;transform:translateY(60px) rotate(-3deg)}to{opacity:1;transform:none}}@keyframes pe-sway{from{transform:rotate(-7deg)}to{transform:rotate(9deg)}}' +
      '@media(max-width:767px){.pe-note{left:12px;bottom:80px;width:calc(100vw - 96px);max-width:320px}.pe-note-pic{height:88px}.pe-note-kite{right:-22px}html.pe-note-open #darkModeBtn,html.pe-note-open #peThemeBtn,html.pe-note-open #robotGreetingBubble{display:none!important}}' +
      '@media(max-height:620px){.pe-note-pic{height:58px}}' +
      '@media(prefers-reduced-motion:reduce){.pe-note,.pe-note-kite{animation:none}}@media print{.pe-note{display:none}}';
    var st = el('style'); st.id = 'pe-basant-style'; st.textContent = s; document.head.appendChild(st);
  }

  // ---------------------------------------------------------------- kites
  // A Lahori paper kite: diamond, bowed cross-spar, straight spine, small paper fin. Patterns are cut-paper panels.
  function drawKite(x, k) {
    var s = k.s, a = k.p[0], b = k.p[1];
    x.save(); x.translate(k.x, k.y); x.rotate(k.a); x.scale(k.flip || 1, 1);
    function diamond() { x.beginPath(); x.moveTo(0, -s); x.quadraticCurveTo(s * 0.55, -s * 0.5, s, 0); x.lineTo(0, s * 1.08); x.lineTo(-s, 0); x.quadraticCurveTo(-s * 0.55, -s * 0.5, 0, -s); x.closePath(); }
    x.beginPath(); x.moveTo(0, s * 0.98); x.lineTo(s * 0.34, s * 1.5); x.lineTo(-s * 0.34, s * 1.5); x.closePath(); x.fillStyle = b; x.fill();
    x.save(); diamond(); x.fillStyle = a; x.fill(); x.clip(); x.fillStyle = b;
    if (k.k === 0) { x.fillRect(0, -s * 2, s * 2, s * 4); }
    else if (k.k === 1) { x.beginPath(); x.arc(0, -s * 0.05, s * 0.36, 0, 7); x.fill(); }
    else if (k.k === 2) { x.beginPath(); x.moveTo(-s, 0); x.lineTo(s, 0); x.lineTo(0, s * 1.2); x.fill(); }
    else if (k.k === 3) { x.fillRect(-s * 0.16, -s * 2, s * 0.32, s * 4); x.fillRect(-s, -s * 0.16, s * 2, s * 0.32); }
    else { x.beginPath(); x.moveTo(0, -s); x.lineTo(s * 0.5, -s * 0.1); x.lineTo(0, s * 0.5); x.lineTo(-s * 0.5, -s * 0.1); x.fill(); }
    var g = x.createLinearGradient(-s, -s, s, s); g.addColorStop(0, 'rgba(255,255,255,.26)'); g.addColorStop(0.5, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(0,0,0,.2)');
    x.fillStyle = g; x.fillRect(-s, -s, s * 2, s * 2.2); x.restore();
    x.strokeStyle = 'rgba(60,32,10,.6)'; x.lineWidth = Math.max(1, s * 0.035); x.beginPath(); x.moveTo(0, -s); x.lineTo(0, s * 1.08); x.moveTo(-s, 0); x.quadraticCurveTo(0, -s * 0.85, s, 0); x.stroke();
    x.restore();
  }

  function kites(home) {
    if (document.getElementById('peKites')) return;
    var cv = el('canvas'); cv.id = 'peKites'; cv.setAttribute('aria-hidden', 'true'); home.appendChild(cv);
    var x = cv.getContext('2d'); if (!x) return;
    var W = 0, H = 0, list = [], cries = [], ptr = null, run = false, last = 0, visible = true, clock = 0;
    var small = window.innerWidth < 768;
    // places as a share of the hero, kept to the sides so the headline stays clear
    var spots = small
      ? [[0.14, 78, 17], [0.84, 96, 20], [0.5, 66, 13], [0.93, 300, 14], [0.06, 330, 13]]
      : [[0.09, 120, 40], [0.9, 130, 46], [0.2, 250, 24], [0.8, 280, 26], [0.05, 360, 28], [0.95, 370, 30], [0.3, 78, 17], [0.69, 84, 19], [0.14, 470, 16]];
    function size() {
      var r = home.getBoundingClientRect(), d = Math.min(window.devicePixelRatio || 1, small ? 1.5 : 2);
      W = r.width; H = r.height; cv.width = Math.round(W * d); cv.height = Math.round(H * d); x.setTransform(d, 0, 0, d, 0, 0);
    }
    size();
    spots.forEach(function (q, i) {
      list.push({ q: q, s: q[2], p: PAPERS[i % PAPERS.length], k: i % 5, ph: i * 1.7, x: q[0] * W, y: q[1], a: 0, cut: 0, mine: !small && i === 1, ax: q[0] < 0.5 ? q[0] * 0.5 - 0.04 : 0.54 + q[0] * 0.5 });
    });
    function step(dt) {
      clock += dt;
      list.forEach(function (k) {
        if (k.cut) {                                  // string cut: tumble away on the wind
          k.cut += dt; k.vy += 26 * dt; k.x += (k.dir * 95 + Math.sin(k.cut * 4) * 60) * dt; k.y += k.vy * dt; k.a += k.dir * 1.5 * dt; k.flip = Math.cos(k.cut * 3.2);
          if (k.cut > 6) { k.cut = 0; k.flip = 1; k.x = k.q[0] * W; k.y = H + 60; k.a = 0; }
          return;
        }
        var gust = Math.sin(clock * 0.45 + k.ph) * 0.6 + Math.sin(clock * 1.1 + k.ph * 2) * 0.4;
        var tx = k.q[0] * W + gust * (small ? 12 : 34), ty = k.q[1] + Math.cos(clock * 0.8 + k.ph) * (small ? 7 : 18);
        if (k.mine && ptr) { tx = ptr.x + 46; ty = Math.min(ptr.y - 40, H * 0.62); }
        var ox = k.x; k.x += (tx - k.x) * Math.min(1, dt * 1.7); k.y += (ty - k.y) * Math.min(1, dt * 1.7);
        var lean = (k.ax * W - k.x) / Math.max(200, H) * -0.35;
        k.a += (lean + gust * 0.2 + Math.max(-0.5, Math.min(0.5, (k.x - ox) / Math.max(dt, 0.001) / 420)) - k.a) * Math.min(1, dt * 4);
      });
      cries = cries.filter(function (c) { c.t += dt; return c.t < 1.7; });
    }
    function draw() {
      x.clearRect(0, 0, W, H);
      list.forEach(function (k) {
        if (k.cut) return;
        var ax = k.ax * W, ay = H + 10; x.beginPath(); x.moveTo(k.x, k.y); x.quadraticCurveTo((k.x + ax) / 2 + (ax - k.x) * 0.2, (k.y + ay) / 2 + 70, ax, ay);
        x.strokeStyle = 'rgba(255,250,232,.5)'; x.lineWidth = 1; x.stroke();
      });
      list.forEach(function (k) { drawKite(x, k); });
      cries.forEach(function (c) {
        x.save(); x.globalAlpha = Math.min(1, (1.7 - c.t) * 1.6); x.translate(c.x, c.y - c.t * 34); x.rotate(-0.08); var z = Math.min(1, c.t * 7); x.scale(z, z);
        x.font = '800 ' + (small ? 27 : 38) + 'px "Playfair Display",Georgia,serif'; x.textAlign = 'center'; x.lineWidth = 7; x.lineJoin = 'round'; x.strokeStyle = '#0b3540'; x.strokeText('Bo Kata!', 0, 0); x.fillStyle = '#ffd75e'; x.fillText('Bo Kata!', 0, 0); x.restore();
      });
    }
    function loop(t) {
      if (!run) return;
      var dt = Math.min(0.05, (t - last) / 1000 || 0.016); last = t; step(dt); draw(); requestAnimationFrame(loop);
    }
    function toggle() { var on = visible && !document.hidden && !still; if (on && !run) { run = true; last = performance.now(); requestAnimationFrame(loop); } else if (!on) run = false; }
    step(0.016); draw();
    if ('IntersectionObserver' in window) new IntersectionObserver(function (e) { visible = e[0].isIntersecting; toggle(); }).observe(home);
    document.addEventListener('visibilitychange', toggle); toggle();
    if ('ResizeObserver' in window) new ResizeObserver(function () { size(); draw(); }).observe(home); else window.addEventListener('resize', function () { size(); draw(); });
    if (still) return;
    home.addEventListener('pointermove', function (e) { if (e.pointerType === 'mouse') { var r = home.getBoundingClientRect(); ptr = { x: e.clientX - r.left, y: e.clientY - r.top }; } });
    home.addEventListener('pointerleave', function () { ptr = null; });
    home.addEventListener('click', function (e) {
      if (e.target.closest && e.target.closest('a,button,input,select,label,form')) return;
      var r = home.getBoundingClientRect(), px = e.clientX - r.left, py = e.clientY - r.top, hit = null, best = 1e9;
      list.forEach(function (k) { var d = Math.hypot(k.x - px, k.y - py); if (!k.cut && d < Math.max(k.s * 1.5, 34) && d < best) { best = d; hit = k; } });
      if (!hit) return;
      hit.cut = 0.001; hit.vy = -60; hit.dir = hit.x > W / 2 ? 1 : -1;
      cries.push({ x: Math.max(90, Math.min(W - 90, hit.x)), y: Math.max(80, hit.y), t: 0 });
    });
  }

  function hero() {
    var home = document.getElementById('home');
    if (!home || !document.getElementById('toursContainer')) return;
    if (!home.querySelector('.pe-bunting')) home.appendChild(el('div', 'pe-bunting'));
    kites(home);
    var left = dayText(), badge = home.querySelector('.pe-hero-badge .pe-hero-badge');
    if (left && badge) badge.textContent = 'Basant in Lahore: ' + DATES + ' · ' + left;
    var h1 = home.querySelector('h1');
    if (!still && h1 && !home.querySelector('.pe-kite-hint')) {
      var hint = el('p', 'pe-kite-hint'), cta = home.querySelector('a[href="#destinations"]');
      hint.appendChild(document.createTextNode('Tap a kite to cut its string and shout ')); hint.appendChild(el('b', null, 'Bo Kata!'));
      if (cta && cta.parentNode) cta.parentNode.parentNode.insertBefore(hint, cta.parentNode.nextSibling);
    }
  }

  // ---------------------------------------------------------------- booking
  // The note's button opens the booking form of the live Basant tour (Admin > Tours). If that tour is hidden, it opens the Basant guide.
  var TOUR = 'basant-rooftop-lahore', HASH = '#book-basant';
  function tour() { return (window.PE_PRICES && PE_PRICES.tours && PE_PRICES.tours[TOUR]) || null; }
  function isHome() { return !!document.getElementById('toursContainer') && !!document.getElementById('bookingModal') && typeof window.openBookingModal === 'function'; }
  // In the pop-up, the Basant tour can only be booked for the festival dates.
  function festivalDates() {
    var d = document.getElementById('bookingDate'), sel = document.getElementById('modalTourSelect'); if (!d || !sel) return;
    var today = new Date(Date.now() + 5 * 36e5).toISOString().slice(0, 10);
    if (/basant/i.test(sel.value)) { d.min = today > '2027-03-12' ? today : '2027-03-12'; d.max = '2027-03-14'; if (d.value < d.min || d.value > d.max) d.value = d.min; d.dataset.basant = '1'; }
    else if (d.dataset.basant) { d.min = today; d.removeAttribute('max'); d.value = ''; delete d.dataset.basant; }
  }
  function watchDates() {
    var sel = document.getElementById('modalTourSelect'); if (!sel || !isHome() || sel.dataset.basant) return;
    sel.dataset.basant = '1'; sel.addEventListener('change', festivalDates);
    var open = window.openBookingModal; window.openBookingModal = function () { var out = open.apply(this, arguments); festivalDates(); return out; };
  }
  function book() {
    var t = tour(); if (!t) { location.href = ROOT + GUIDE; return; }
    var price = document.querySelector('#toursContainer [data-pe-price="' + TOUR + '"]'), card = price && price.closest('.tour-card');
    if (card) card.scrollIntoView({ behavior: 'auto', block: 'center', inline: 'center' });
    window.openBookingModal(t.name);
  }
  function bookFromLink() {
    if (location.hash !== HASH || !isHome()) return;
    var done = false, go = function () { if (done) return; done = true; try { history.replaceState(null, '', location.pathname + location.search); } catch (e) {} book(); };
    if (tour()) { setTimeout(go, 300); return; }
    document.addEventListener('pe:catalog', function () { if (tour()) setTimeout(go, 100); }); setTimeout(go, 8000);
  }

  // ---------------------------------------------------------------- note
  function note() {
    var left = dayText(), path = location.pathname;
    if (!left || location.hash === HASH || document.querySelector('.pe-note') || /booking|admin|privacy|basant/.test(path)) return;
    try { if (Date.now() - Number(localStorage.getItem(NOTE_KEY) || 0) < NOTE_DAYS * 864e5) return; } catch (e) {}
    setTimeout(function () {
      if (document.querySelector('.pe-note')) return;
      var n = el('aside', 'pe-note'); n.setAttribute('aria-label', 'Basant 2027 in Lahore');
      var k = el('div', 'pe-note-kite'); k.setAttribute('aria-hidden', 'true');
      k.innerHTML = '<svg viewBox="-14 -12 28 36" width="62" height="80">' + kiteSvg(0, 0, 1, C.red, C.yellow, 0) + '<path d="M0-10V11M-10 0Q0-9 10 0" fill="none" stroke="#5b2a10" stroke-opacity=".6" stroke-width=".6"/></svg>';
      var pic = el('div', 'pe-note-pic'), img = el('img'); img.src = ROOT + 'images/basant-2027-lahore-cover-v2-sm.webp'; img.alt = 'Illustration of kites over the rooftops of old Lahore'; img.width = 720; img.height = 405;
      pic.appendChild(img); pic.appendChild(el('span', 'pe-note-days', left));
      var b = el('div', 'pe-note-body'); b.appendChild(el('h2', null, 'Basant is back in Lahore')); b.appendChild(el('p', 'when', DATES + ', Friday to Sunday'));
      b.appendChild(el('p', null, 'Three days of kites over the old city. Dates can change, so check again before you book flights.'));
      var a = el('a', null, 'Plan your Basant trip'); a.href = ROOT + 'index.html' + HASH; b.appendChild(a);
      a.addEventListener('click', function (e) { if (!isHome() || e.ctrlKey || e.metaKey || e.shiftKey) return; e.preventDefault(); n.remove(); document.documentElement.classList.remove('pe-note-open'); book(); });
      var c = el('button', null, '×'); c.type = 'button'; c.setAttribute('aria-label', 'Close Basant note');
      c.addEventListener('click', function () { n.remove(); document.documentElement.classList.remove('pe-note-open'); try { localStorage.setItem(NOTE_KEY, String(Date.now())); } catch (e) {} });
      n.appendChild(pic); n.appendChild(b); n.appendChild(k); n.appendChild(c);
      document.documentElement.classList.add('pe-note-open'); document.body.appendChild(n);
    }, 2500);
  }

  window.PEBasant = { start: function (root) { ROOT = root; styles(); document.documentElement.classList.add('pe-basant'); hero(); watchDates(); bookFromLink(); note(); } };
})();

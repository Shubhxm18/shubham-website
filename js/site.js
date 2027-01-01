(function () {
  var hd = document.getElementById('hd');
  var burger = document.getElementById('burger');
  var secs = ['services', 'cases', 'results', 'about', 'blog', 'hire'].map(function (id) { return document.getElementById(id); });
  var links = [].slice.call(document.querySelectorAll('.hd [data-go]'));
  var calm = matchMedia('(prefers-reduced-motion:reduce)').matches;

  /* phone menu */
  function setMenu(open) {
    hd.classList.toggle('open', open);
    document.body.classList.toggle('lock', open);
    burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  }
  burger.addEventListener('click', function () { setMenu(!hd.classList.contains('open')); });
  document.addEventListener('click', function (e) {
    if (!hd.classList.contains('open')) return;
    if (!e.target.closest('.hd') || e.target.closest('.panel a')) setMenu(false);
  });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setMenu(false); });
  window.addEventListener('resize', function () { if (window.innerWidth > 1100) setMenu(false); });

  /* header shrink + current section */
  var ticking = false;
  function onScroll() {
    ticking = false;
    var y = window.pageYOffset;
    hd.classList.toggle('sc', y > 24);
    var line = y + 160, cur = '';
    secs.forEach(function (s) { if (s && s.getBoundingClientRect().top + y <= line) cur = s.id; });
    links.forEach(function (a) { a.classList.toggle('act', a.getAttribute('data-go') === cur); });
  }
  window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  onScroll();


  /* client logos: slow auto-scroll that can also be dragged with the mouse or swiped */
  var marquee = document.querySelector('.marquee:not(.still)');
  var mTrack = marquee && marquee.querySelector('.track');
  if (mTrack && !calm) {
    var x = 0, speed = 40, half = 0, last = 0, hover = false, drag = null, moved = false;
    var measure = function () { half = mTrack.scrollWidth / 2; };
    var wrap = function () { if (half) { while (x <= -half) x += half; while (x > 0) x -= half; } };
    var paint = function () { mTrack.style.transform = 'translate3d(' + x + 'px,0,0)'; };
    [].forEach.call(marquee.querySelectorAll('a,img'), function (el) { el.setAttribute('draggable', 'false'); });
    var tick = function (t) {
      if (last && !drag && !hover) { x -= speed * Math.min(t - last, 64) / 1000; wrap(); paint(); }
      last = t; requestAnimationFrame(tick);
    };
    measure(); window.addEventListener('resize', measure); window.addEventListener('load', measure);
    requestAnimationFrame(tick);
    marquee.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') hover = true; });
    marquee.addEventListener('pointerleave', function () { hover = false; });
    marquee.addEventListener('pointerdown', function (e) {
      if (e.button !== 0) return;
      drag = { start: e.clientX, from: x, id: e.pointerId }; moved = false;
    });
    marquee.addEventListener('pointermove', function (e) {
      if (!drag || e.pointerId !== drag.id) return;
      var dx = e.clientX - drag.start;
      if (!moved && Math.abs(dx) > 5) { moved = true; marquee.classList.add('dragging'); try { marquee.setPointerCapture(drag.id); } catch (err) {} }
      if (moved) { x = drag.from + dx; wrap(); paint(); }
    });
    var end = function () { if (!drag) return; drag = null; marquee.classList.remove('dragging'); last = 0; };
    marquee.addEventListener('pointerup', end);
    marquee.addEventListener('pointercancel', end);
    marquee.addEventListener('click', function (e) { if (moved) { e.preventDefault(); e.stopPropagation(); moved = false; } }, true);
  }


  /* client feedback: one quote at a time */
  var quotes = document.getElementById('quotes');
  if (quotes) {
    var move = function (dir) {
      var w = quotes.clientWidth + 18, max = quotes.scrollWidth - quotes.clientWidth;
      var to = quotes.scrollLeft + dir * w;
      if (to > max + 4) to = 0; else if (to < -4) to = max;
      quotes.scrollTo({ left: to, behavior: calm ? 'auto' : 'smooth' });
    };
    document.getElementById('qPrev').addEventListener('click', function () { move(-1); });
    document.getElementById('qNext').addEventListener('click', function () { move(1); });
    quotes.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight') { e.preventDefault(); move(1); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); move(-1); }
    });
  }

  /* tools: tabs */
  var tools = document.getElementById('tools');
  if (tools) {
    var tabs = [].slice.call(tools.querySelectorAll('[role=tab]'));
    var pick = function (t, focus) {
      tabs.forEach(function (b) {
        var on = b === t;
        b.setAttribute('aria-selected', on ? 'true' : 'false');
        b.tabIndex = on ? 0 : -1;
        document.getElementById(b.getAttribute('aria-controls')).hidden = !on;
      });
      if (focus) t.focus();
    };
    tools.classList.add('tabbed');
    pick(tabs[0]);
    tabs.forEach(function (b, i) {
      b.addEventListener('click', function () { pick(b); });
      b.addEventListener('keydown', function (e) {
        if (e.key === 'ArrowRight') pick(tabs[(i + 1) % tabs.length], true);
        if (e.key === 'ArrowLeft') pick(tabs[(i - 1 + tabs.length) % tabs.length], true);
      });
    });
  }

  /* subscribe: not connected to an email tool yet */
  var form = document.getElementById('subForm');
  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var input = document.getElementById('subEmail'), msg = document.getElementById('subMsg');
      msg.textContent = input.checkValidity()
        ? 'Subscribe is not connected yet, so this email was not saved.'
        : 'Please enter a valid email address.';
    });
  }
})();

/* rolling process list + book-a-call card */
(function () {
  var still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var list = document.querySelector('.roll-list');
  if (list) {
    var items = list.children, n = items.length, i = 0;
    var set = function () {
      var win = list.parentElement.clientHeight, h = items[0].offsetHeight;
      [].forEach.call(items, function (li, k) { li.classList.toggle('act', k === i); });
      list.style.transform = 'translateY(' + (win / 2 - h / 2 - i * h) + 'px)';
    };
    set(); window.addEventListener('resize', set);
    if (!still) setInterval(function () { i = (i + 1) % n; set(); }, 1800);
  }

  var bk = document.getElementById('bk');
  if (bk) {
    var go = bk.querySelector('.bk-go'), lastFocus = null;
    var done = false;
    var closed = function () { try { var t = +localStorage.getItem('bk_seen_at') || 0; return done || sessionStorage.getItem('bk_seen') === '1' || (Date.now() - t < 2592e6); } catch (e) { return done; } };
    var mark = function () { done = true; try { sessionStorage.setItem('bk_seen', '1'); localStorage.setItem('bk_seen_at', String(Date.now())); } catch (e) {} };
    var close = function () {
      mark(); bk.classList.remove('show');
      document.documentElement.style.overflow = '';
      setTimeout(function () { bk.hidden = true; if (lastFocus) lastFocus.focus(); }, 380);
    };
    bk.querySelector('.bk-x').addEventListener('click', close);
    bk.querySelector('.bk-no').addEventListener('click', close);
    go.addEventListener('click', close);
    bk.addEventListener('click', function (e) { if (e.target === bk) close(); });
    document.addEventListener('keydown', function (e) {
      if (bk.hidden) return;
      if (e.key === 'Escape') close();
      if (e.key === 'Tab') {
        var f = bk.querySelectorAll('button, a'), first = f[0], last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    });
    [].forEach.call(document.querySelectorAll('a.cta'), function (a) { if (a !== go) a.addEventListener('click', mark); });
    var open = function () {
      if (closed() || !bk.hidden) return;
      lastFocus = document.activeElement;
      bk.hidden = false; void bk.offsetWidth; bk.classList.add('show');
      document.documentElement.style.overflow = 'hidden';
      go.focus({ preventScroll: true });
    };
    if (!closed()) {
      setTimeout(open, 45000);
      var deep = function () {
        var h = document.documentElement.scrollHeight - window.innerHeight;
        if (h > 0 && window.pageYOffset / h > 0.6) { window.removeEventListener('scroll', deep); open(); }
      };
      window.addEventListener('scroll', deep, { passive: true });
    }
  }
})();

/* How we start: steps light up one by one on a loop while the section is on screen */
(function () {
  var wm = document.querySelector('.wm');
  if (!wm || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var steps = wm.querySelectorAll('.wm-step'), n = steps.length, last = 0;
  var xs = [0.09, 0.25, 0.41, 0.57, 0.73, 0.89];
  var STEP = 700, start = null, visible = false, raf = 0, done = false;
  var paint = function (k) {
    [].forEach.call(steps, function (s, i) { s.classList.toggle('on', i < k); });
    var q = k === 0 ? 0 : (k >= n ? 1 : xs[k - 1]);
    wm.classList.toggle('reset', k === 0 || (k === 1 && last === n));
    wm.style.setProperty('--q', q.toFixed(3));
    wm.style.setProperty('--p', (Math.max(0, k - 0.5) / n).toFixed(3));
    last = k;
  };
  var frame = function (t) {
    if (!visible) { raf = 0; return; }
    if (start === null) start = t;
    var e = t - start;
    if (e >= STEP * n) { paint(n); raf = 0; done = true; return; }
    paint(Math.floor(e / STEP) + 1);
    raf = requestAnimationFrame(frame);
  };
  paint(0);
  new IntersectionObserver(function (es) {
    visible = es[0].isIntersecting;
    if (visible && !raf && !done) { start = null; raf = requestAnimationFrame(frame); }
  }, { threshold: 0.3 }).observe(wm);
})();

/* size the How we start path so the whole section fits the screen */
(function () {
  var wm = document.querySelector('.wm'), sec = document.getElementById('how');
  if (!wm || !sec) return;
  var fit = function () {
    if (window.innerWidth <= 1100) { wm.style.height = ''; wm.style.setProperty('--k', 1); return; }
    wm.style.height = '0px';
    var used = sec.offsetHeight;
    var h = Math.max(400, Math.min(620, window.innerHeight - 81 - used - 4));
    wm.style.height = h + 'px';
    wm.style.setProperty('--k', Math.min(1.08, h / 560).toFixed(3));
  };
  fit(); window.addEventListener('resize', fit);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit);
})();

/* header and in-page links: land each section exactly under the header */
(function () {
  var hd = document.getElementById('hd');
  document.addEventListener('click', function (e) {
    var a = e.target.closest('a[href^="#"]');
    if (!a) return;
    var id = a.getAttribute('href').slice(1);
    var t = id === 'top' ? document.body : document.getElementById(id);
    if (!t) return;
    e.preventDefault();
    var y = id === 'top' ? 0 : t.getBoundingClientRect().top + window.pageYOffset - hd.offsetHeight;
    window.scrollTo({ top: y, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    // keep the address bar clean: no #section at the end
    if (history.replaceState) history.replaceState(null, '', location.pathname + location.search);
  });
  // arriving from another page with #section (e.g. from a blog post): scroll there, then clean the address
  if (location.hash && history.replaceState) {
    var id0 = location.hash.slice(1), t0 = id0 === 'top' ? document.body : document.getElementById(id0);
    window.addEventListener('load', function () {
      if (t0 && id0 !== 'top') window.scrollTo(0, t0.getBoundingClientRect().top + window.pageYOffset - (hd ? hd.offsetHeight : 0));
      history.replaceState(null, '', location.pathname + location.search);
    });
  }
})();

/* Booking box: animated demo booking (Option D). Runs only while visible; off for reduced motion. */
(function () {
  var cal = document.querySelector('.fx-cal');
  if (!cal || !('IntersectionObserver' in window)) return;
  if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var days = [].slice.call(cal.querySelectorAll('.fx-days span'));
  var slots = [].slice.call(cal.querySelectorAll('.fx-slots span'));
  var go = cal.querySelector('.fx-go'), ok = cal.querySelector('.fx-ok');
  if (!days.length || !slots.length || !go || !ok) return;
  var p = document.createElement('span'); p.className = 'fx-ptr'; p.setAttribute('aria-hidden', 'true');
  cal.classList.add('live'); cal.appendChild(p);
  function at(el) {
    var a = el.getBoundingClientRect(), c = cal.getBoundingClientRect();
    p.style.transform = 'translate(' + (a.left - c.left + a.width / 2 - 9) + 'px,' + (a.top - c.top + a.height / 2 - 9) + 'px)';
  }
  function sel(list, i) { list.forEach(function (e, k) { e.classList.toggle('on', k === i); }); }
  var steps = [
    function () { ok.classList.add('hide'); sel(days, -1); sel(slots, -1); at(days[0]); },
    function () { at(days[1]); sel(days, 1); },
    function () { at(days[2]); sel(days, 2); },
    function () { at(slots[0]); sel(slots, 0); },
    function () { at(slots[1]); sel(slots, 1); },
    function () { at(go); },
    function () { go.classList.add('press'); },
    function () { go.classList.remove('press'); ok.classList.remove('hide'); },
    function () {}, function () {}, function () {}
  ];
  var i = 0, timer = null, done = false, LAST = 7;
  function tick() {
    steps[i](); i++;
    if (i > LAST) { done = true; clearInterval(timer); timer = null; p.style.opacity = '0'; }
  }
  new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      if (done) return;
      if (e.isIntersecting && !timer) { tick(); timer = setInterval(tick, 650); }
      else if (!e.isIntersecting && timer) { clearInterval(timer); timer = null; }
    });
  }, { threshold: 0.3 }).observe(cal);
})();

/* Booking box left side: lines slide up once when the box comes into view */
(function () {
  var bx = document.querySelector('.fx-l.bx');
  if (!bx || !('IntersectionObserver' in window)) return;
  if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  bx.classList.add('anim');
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { bx.classList.add('in'); io.disconnect(); } });
  }, { threshold: 0.35 });
  io.observe(bx);
})();

/* hero: one lead, from found to booked. Plays once; reduced motion shows the finished card. */
(function () {
  var f = document.querySelector('.flow');
  if (!f) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { f.classList.add('done'); return; }
  f.classList.add('wait');
  var go = function () { f.classList.remove('wait'); f.classList.add('play'); setTimeout(function () { f.classList.add('done'); }, 4600); };
  if (document.readyState === 'complete') setTimeout(go, 500); else window.addEventListener('load', function () { setTimeout(go, 500); });
})();

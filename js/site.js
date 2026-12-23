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
  var marquee = document.querySelector('.marquee');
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


  /* scroll reveal: sections slide up softly as they come into view */
  if (!calm && 'IntersectionObserver' in window) {
    var groups = ['.sec > .kicker', '.sec > h2', '.sec > .intro', '.sec > .row-head', '.sub-h', '.note',
      '.grid3 > *', '.grid6 > *', '.diff > li', '.steps > li', '.inds-grid > *', '.says > *', '.case',
      '.hire > *', '.bgrid > *', '.subscribe', '.qa details', '.about > *', '.facts li', '.final-box', '.tabs', '.tool-panels', '.nudge'];
    var els = [];
    groups.forEach(function (sel) {
      var list = document.querySelectorAll(sel);
      [].forEach.call(list, function (el, i) {
        if (els.indexOf(el) > -1) return;
        el.classList.add('rv');
        var sib = el.parentElement ? [].indexOf.call(el.parentElement.children, el) : 0;
        el.style.setProperty('--d', Math.min(sib, 6) * 0.07 + 's');
        els.push(el);
      });
    });
    document.documentElement.classList.add('anim');
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
    els.forEach(function (el) { io.observe(el); });
  }

  /* numbers count up when they appear */
  var counters = document.querySelectorAll('[data-count]');
  var fmt = function (n) { return n.toLocaleString('en-US'); };
  var run = function (el) {
    var end = +el.getAttribute('data-count'), pre = el.getAttribute('data-prefix') || '', suf = el.getAttribute('data-suffix') || '';
    if (calm) { el.textContent = pre + fmt(end) + suf; return; }
    var t0 = null, dur = 1600;
    var step = function (t) {
      if (!t0) t0 = t;
      var k = Math.min((t - t0) / dur, 1), e = 1 - Math.pow(1 - k, 3);
      el.textContent = pre + (k < 1 && end < 10 ? (end * e).toFixed(1) : fmt(Math.round(end * e))) + suf;
      if (k < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };
  if (counters.length) {
    if ('IntersectionObserver' in window) {
      var co = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) { if (en.isIntersecting) { run(en.target); co.unobserve(en.target); } });
      }, { threshold: 0.6 });
      [].forEach.call(counters, function (el) { co.observe(el); });
    } else { [].forEach.call(counters, run); }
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

/* hero: rotating service line + soft mouse movement */
(function () {
  var still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var rot = document.querySelector('.hero .rot');
  if (rot && !still) {
    var words = rot.getAttribute('data-words').split('|'), t = rot.querySelector('.rot-t'), i = 0;
    var swap = function (next) {
      rot.classList.remove('uncover'); rot.classList.add('cover');
      setTimeout(function () {
        t.textContent = next; rot.classList.remove('hide');
        rot.classList.remove('cover'); rot.classList.add('uncover');
      }, 420);
    };
    rot.classList.add('hide');
    setTimeout(function () { swap(words[0]); }, 250);
    setInterval(function () { i = (i + 1) % words.length; swap(words[i]); }, 2600);
  }
  var hero = document.querySelector('.hero');
  if (hero && !still && window.matchMedia('(pointer: fine)').matches) {
    var raf = 0;
    hero.addEventListener('pointermove', function (e) {
      if (raf) return;
      raf = requestAnimationFrame(function () {
        raf = 0;
        var r = hero.getBoundingClientRect();
        hero.style.setProperty('--mx', ((e.clientX - r.left) / r.width * 2 - 1).toFixed(3));
        hero.style.setProperty('--my', ((e.clientY - r.top) / r.height * 2 - 1).toFixed(3));
      });
    });
    hero.addEventListener('pointerleave', function () {
      hero.style.setProperty('--mx', 0); hero.style.setProperty('--my', 0);
    });
  }
})();

/* envelope letters, magnetic buttons, smooth scroll */
(function () {
  var still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fine = window.matchMedia('(pointer: fine)').matches;


  if (fine && !still) {
    [].forEach.call(document.querySelectorAll('.cta, .ghost, .ft-book, .ft-mail, .bx-btn'), function (b) {
      b.addEventListener('pointermove', function (e) {
        var r = b.getBoundingClientRect();
        b.style.setProperty('--bx', ((e.clientX - r.left - r.width / 2) * 0.18).toFixed(1) + 'px');
        b.style.setProperty('--by', ((e.clientY - r.top - r.height / 2) * 0.3).toFixed(1) + 'px');
      });
      b.addEventListener('pointerleave', function () { b.style.setProperty('--bx', '0px'); b.style.setProperty('--by', '0px'); });
    });
  }

  if (fine && !still && window.Lenis) {
    var lenis = window.__lenis = new window.Lenis({ lerp: 0.1, anchors: false });
    var tick = function (t) { lenis.raf(t); requestAnimationFrame(tick); };
    requestAnimationFrame(tick);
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
    var closed = function () { try { return done || sessionStorage.getItem('bk_seen') === '1'; } catch (e) { return done; } };
    var mark = function () { done = true; try { sessionStorage.setItem('bk_seen', '1'); } catch (e) {} };
    var close = function () {
      mark(); bk.classList.remove('show');
      document.documentElement.style.overflow = '';
      if (window.__lenis) window.__lenis.start();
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
    if (!closed()) setTimeout(function () {
      if (closed()) return;
      lastFocus = document.activeElement;
      bk.hidden = false; void bk.offsetWidth; bk.classList.add('show');
      document.documentElement.style.overflow = 'hidden';
      if (window.__lenis) window.__lenis.stop();
      go.focus({ preventScroll: true });
    }, 5000);
  }
})();

/* tags: wipe in and type the letters when they scroll into view */
(function () {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return;
  var tags = document.querySelectorAll('.kicker');
  var chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ/+';
  var type = function (el) {
    var full = el.textContent, n = 0;
    el.style.minWidth = el.offsetWidth + 'px';
    var t = setInterval(function () {
      n++;
      var out = full.slice(0, n);
      for (var k = n; k < full.length && k < n + 3; k++) out += full[k] === ' ' ? ' ' : chars[Math.floor(Math.random() * chars.length)];
      el.textContent = out;
      if (n >= full.length) { clearInterval(t); el.textContent = full; el.style.minWidth = ''; }
    }, 38);
  };
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      if (!e.isIntersecting) return;
      io.unobserve(e.target);
      e.target.classList.remove('k-wait'); e.target.classList.add('k-go');
      type(e.target);
    });
  }, { threshold: 0.6 });
  [].forEach.call(tags, function (t) { t.classList.add('k-wait'); io.observe(t); });
})();

/* How we start: steps light up one by one on a loop while the section is on screen */
(function () {
  var wm = document.querySelector('.wm');
  if (!wm || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var steps = wm.querySelectorAll('.wm-step'), n = steps.length, last = 0;
  var xs = [0.09, 0.25, 0.41, 0.57, 0.73, 0.89];
  var STEP = 900, HOLD = 1800, CYCLE = STEP * n + HOLD, start = null, visible = false, raf = 0;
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
    var e = (t - start) % CYCLE;
    paint(e < STEP * n ? Math.floor(e / STEP) + 1 : n);
    raf = requestAnimationFrame(frame);
  };
  paint(0);
  new IntersectionObserver(function (es) {
    visible = es[0].isIntersecting;
    if (visible && !raf) { start = null; raf = requestAnimationFrame(frame); }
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

/* card numbers: count up from 00 when they scroll into view */
(function () {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return;
  var nums = document.querySelectorAll('.card .num');
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      if (!e.isIntersecting) return;
      io.unobserve(e.target);
      var el = e.target, end = parseInt(el.textContent, 10), n = 0;
      var t = setInterval(function () {
        el.textContent = (n < 10 ? '0' : '') + n;
        if (n >= end) clearInterval(t);
        n++;
      }, 70);
    });
  }, { threshold: 0.8 });
  [].forEach.call(nums, function (n) { io.observe(n); });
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
    if (window.__lenis) window.__lenis.scrollTo(y, { duration: 1.1 });
    else window.scrollTo({ top: y, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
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
  var i = 0, timer = null;
  function tick() { steps[i % steps.length](); i++; }
  new IntersectionObserver(function (es) {
    es.forEach(function (e) {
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

/* Shubham Naliyapara site. Every effect plays once, nothing loops, content is visible without JS. */
(function () {
  var d = document, root = d.documentElement;
  var still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s, c) { return (c || d).querySelector(s); };
  var $$ = function (s, c) { return [].slice.call((c || d).querySelectorAll(s)); };

  /* footer year */
  $$('[data-year]').forEach(function (el) { el.textContent = new Date().getFullYear(); });

  /* menu */
  var burger = $('#burger'), panel = $('#panel');
  if (burger && panel) {
    var setMenu = function (open) {
      burger.setAttribute('aria-expanded', open ? 'true' : 'false');
      burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
      panel.classList.toggle('open', open);
      d.body.classList.toggle('lock', open);
    };
    burger.addEventListener('click', function () { setMenu(burger.getAttribute('aria-expanded') !== 'true'); });
    $$('a', panel).forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
    d.addEventListener('keydown', function (e) { if (e.key === 'Escape' && panel.classList.contains('open')) { setMenu(false); burger.focus(); } });
    window.matchMedia('(min-width: 1181px)').addEventListener('change', function (m) { if (m.matches) setMenu(false); });
  }

  /* section links: smooth scroll to the section, address bar stays clean (no #) */
  var hd = $('#hd');
  var clean = function () { try { history.replaceState(null, '', location.pathname + location.search); } catch (e) {} };
  var goTo = function (id, smooth) {
    var el = id === 'top' ? null : d.getElementById(id);
    if (id !== 'top' && !el) return false;
    var off = hd ? hd.offsetHeight : 0;
    var y = el ? el.getBoundingClientRect().top + window.pageYOffset - off : 0;
    window.scrollTo({ top: Math.max(0, y), behavior: smooth && !still ? 'smooth' : 'instant' });
    if (smooth && !still) {
      /* images or fonts can shift the page while it glides; land exactly on the section at the end */
      clearTimeout(goTo.t);
      var fix = function () {
        var y2 = el ? el.getBoundingClientRect().top + window.pageYOffset - (hd ? hd.offsetHeight : 0) : 0;
        if (Math.abs(window.pageYOffset - Math.max(0, y2)) > 2) window.scrollTo({ top: Math.max(0, y2), behavior: 'instant' });
      };
      var done = function () { window.removeEventListener('scrollend', done); clearTimeout(goTo.t); fix(); };
      if ('onscrollend' in window) window.addEventListener('scrollend', done);
      goTo.t = setTimeout(done, 1500);
    }
    if (el && id === 'main') { el.setAttribute('tabindex', '-1'); el.focus({ preventScroll: true }); }
    return true;
  };
  d.addEventListener('click', function (e) {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    var a = e.target.closest && e.target.closest('a[href^="#"]');
    if (!a) return;
    var id = a.getAttribute('href').slice(1);
    if (!id) return;
    if (goTo(id, true)) { e.preventDefault(); clean(); }
  });
  if (location.hash.length > 1) {
    var first = decodeURIComponent(location.hash.slice(1));
    clean();
    var moved = false, land = function () { if (!moved) goTo(first, false); };
    ['wheel', 'touchstart', 'keydown'].forEach(function (ev) { window.addEventListener(ev, function () { moved = true; }, { once: true, passive: true }); });
    land();
    if (d.readyState === 'complete') setTimeout(land, 400);
    else window.addEventListener('load', function () { land(); setTimeout(land, 400); });
  }

  /* header links: the one for the section in view is underlined */
  var links = $$('.hd-nav a[data-go]');
  if (links.length) {
    var groups = { services: ['services'], cases: ['cases'], process: ['process', 'tools'], about: ['about'], blog: ['blog'], faq: ['faq'] };
    var spyTick = false;
    var spy = function () {
      spyTick = false;
      var mid = window.innerHeight * 0.35, cur = null;
      Object.keys(groups).forEach(function (k) {
        groups[k].forEach(function (id) {
          var el = d.getElementById(id); if (!el) return;
          var r = el.getBoundingClientRect();
          if (r.top <= mid && r.bottom > mid) cur = k;
        });
      });
      links.forEach(function (a) { if (a.dataset.go === cur) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
    };
    var onScroll = function () { if (!spyTick) { spyTick = true; requestAnimationFrame(spy); } };
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    spy();
  }

  /* tools: tabs */
  var tools = d.getElementById('tools');
  if (tools) {
    var tabs = $$('[role=tab]', tools);
    var pick = function (t, focus) {
      tabs.forEach(function (b) {
        var on = b === t;
        b.setAttribute('aria-selected', on ? 'true' : 'false');
        b.tabIndex = on ? 0 : -1;
        d.getElementById(b.getAttribute('aria-controls')).hidden = !on;
      });
      if (focus) t.focus();
    };
    if (tabs.length) {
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
  }

  /* play-once moments */
  var once = function (els, fn, margin) {
    if (!els.length) return;
    if (!('IntersectionObserver' in window)) { els.forEach(fn); return; }
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { io.unobserve(e.target); fn(e.target); } });
    }, { rootMargin: margin || '0px 0px -12% 0px' });
    els.forEach(function (el) { io.observe(el); });
  };
  var mark = function (el) { el.classList.add('in'); };
  once($$('[data-rise]'), mark);
  once($$('[data-strike]'), mark, '0px 0px -25% 0px');
  once($$('[data-steps]'), mark, '0px 0px -20% 0px');

  /* 3D film: plays once when seen, stays on its last frame */
  var film = $('.film-v');
  if (film) {
    if (still) { film.removeAttribute('autoplay'); }
    else once([film], function (v) {
      v.preload = 'auto';
      var p = v.play(); if (p && p.catch) p.catch(function () {});
    }, '0px 0px -20% 0px');
  }

  /* booking calendar demo: picks a day, a time, then stops on "Meeting booked" */
  var cal = $('[data-cal]');
  if (cal && !still) once([cal], function (c) {
    setTimeout(function () { c.classList.add('s1'); }, 500);
    setTimeout(function () { c.classList.add('s2'); }, 1200);
    setTimeout(function () { c.classList.add('s3'); }, 1900);
  }, '0px 0px -20% 0px');

  /* pop-up: once per visitor, at 45 seconds or 60% scroll */
  var bk = d.getElementById('bk');
  if (bk) {
    var go = $('.bk-go', bk), lastFocus = null, done = false;
    var closed = function () { try { var t = +localStorage.getItem('bk_seen_at') || 0; return done || sessionStorage.getItem('bk_seen') === '1' || (Date.now() - t < 2592e6); } catch (e) { return done; } };
    var seen = function () { done = true; try { sessionStorage.setItem('bk_seen', '1'); localStorage.setItem('bk_seen_at', String(Date.now())); } catch (e) {} };
    var close = function () {
      seen(); bk.classList.remove('show'); root.style.overflow = '';
      setTimeout(function () { bk.hidden = true; if (lastFocus) lastFocus.focus(); }, 300);
    };
    $('.bk-x', bk).addEventListener('click', close);
    $('.bk-no', bk).addEventListener('click', close);
    go.addEventListener('click', close);
    bk.addEventListener('click', function (e) { if (e.target === bk) close(); });
    d.addEventListener('keydown', function (e) {
      if (bk.hidden) return;
      if (e.key === 'Escape') close();
      if (e.key === 'Tab') {
        var f = bk.querySelectorAll('button, a'), first = f[0], last = f[f.length - 1];
        if (e.shiftKey && d.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && d.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    });
    $$('a[href*="calendar.google.com/calendar/appointments"]').forEach(function (a) { if (a !== go) a.addEventListener('click', seen); });
    var open = function () {
      if (closed() || !bk.hidden) return;
      lastFocus = d.activeElement;
      bk.hidden = false; void bk.offsetWidth; bk.classList.add('show');
      root.style.overflow = 'hidden';
      go.focus({ preventScroll: true });
    };
    if (!closed()) {
      setTimeout(open, 45000);
      var ticking = false;
      var deep = function () {
        if (ticking) return; ticking = true;
        requestAnimationFrame(function () {
          ticking = false;
          var h = root.scrollHeight - window.innerHeight;
          if (h > 0 && window.pageYOffset / h > 0.6) { window.removeEventListener('scroll', deep); open(); }
        });
      };
      window.addEventListener('scroll', deep, { passive: true });
    }
  }
})();

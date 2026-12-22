// Click tracking for Google Analytics (sent through Google Tag Manager).
// Every tracked click pushes one "site_click" event to the dataLayer with:
//   click_type     book_call | email | phone | social | share | upwork | upwork_consultation | fiverr |
//                  tool | client | outbound | blog_post | nav | button  (GA event = <click_type>_click)
//   click_platform linkedin, x, instagram, ... (for social clicks)
//   click_location the page section the link sits in (hero, footer, about ...)
//   link_url       where the link goes
(function () {
  window.dataLayer = window.dataLayer || [];
  var SOCIAL = {
    'linkedin.com': 'linkedin', 'x.com': 'x', 'twitter.com': 'x', 'instagram.com': 'instagram',
    'facebook.com': 'facebook', 'threads.com': 'threads', 'threads.net': 'threads',
    'medium.com': 'medium', 'youtube.com': 'youtube'
  };
  function where(a) {
    if (a.closest('#bk')) return 'popup';
    if (a.querySelector('img.cl')) return 'client_logos';
    if (a.closest('header')) return 'header';
    if (a.closest('footer')) return 'footer';
    var s = a.closest('section[id]');
    if (s && s.id && !a.closest('.prose, .toc, .pcta, .abox')) return s.id;
    if (a.closest('.pcta')) return 'post_cta';
    if (a.closest('.abox')) return 'author_box';
    if (a.closest('.toc .follow')) return 'follow';
    if (a.closest('.toc')) return 'share';
    return 'page';
  }
  var CONSULT = { '2129571797417222622': 'cold_email', '2129572844734278128': 'linkedin', '2132427080637646001': 'cold_email_linkedin' };
  function slug(t) { return (t || '').trim().toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '').slice(0, 40); }
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href]');
    if (!a) return;
    var href = a.href || '', host = '', type = '', platform = '', path = '';
    var loc = where(a);
    if (href.indexOf('mailto:') === 0) type = 'email';
    else if (href.indexOf('tel:') === 0) { type = 'phone'; platform = 'call'; }
    else {
      try { var u = new URL(href); host = u.hostname.replace(/^www\./, ''); path = u.pathname; } catch (err) { return; }
      if (host === location.hostname.replace(/^www\./, '')) {
        // internal clicks: blog cards, header menu, internal buttons
        if (a.classList.contains('blink')) { type = 'blog_post'; platform = path.split('/').pop().replace('.html', ''); }
        else if (a.closest('header nav, .bhd nav, .panel, footer nav.ft-links')) { type = 'nav'; platform = slug(a.textContent); }
        else if (a.matches('.cta, .ghost, .ft-mail, .ft-book')) { type = 'button'; platform = slug(a.textContent); }
        else return;
      }
      else if (host === 'calendar.google.com') type = 'book_call';
      else if (host === 'upwork.com') {
        var m = path.match(/consultation\/[^\/]*?-(\d+)\/?$/);
        if (m) { type = 'upwork_consultation'; platform = CONSULT[m[1]] || m[1]; }
        else { type = 'upwork'; platform = 'profile'; }
      }
      else if (host === 'fiverr.com') { type = 'fiverr'; platform = 'profile'; }
      else {
        for (var d in SOCIAL) {
          if (host === d || host.slice(-d.length - 1) === '.' + d) { type = 'social'; platform = SOCIAL[d]; break; }
        }
        if (type === 'social' && host.indexOf('linkedin.com') > -1 && path.indexOf('/company/') === 0) platform = 'linkedin_multichnl';
        if (type === 'social' && platform === 'linkedin' && host === 'business.linkedin.com') { type = 'tool'; platform = 'sales_navigator'; }
        if (!type) {
          var name = host.split('.')[0];
          if (loc === 'tools' || a.classList.contains('tl')) { type = 'tool'; platform = name; }
          else if (loc === 'client_logos' || loc === 'results' || loc === 'cases') { type = 'client'; platform = name; }
          else { type = 'outbound'; platform = host; }
        }
      }
    }
    if (type === 'social' && a.closest('.toc .share') && !a.closest('.follow')) type = 'share';
    window.dataLayer.push({
      event: 'site_click',
      click_type: type,
      click_platform: platform || '(none)',
      click_location: loc,
      link_url: href.split('?')[0]
    });
  }, true);
})();

// Non-link actions. Each pushes one "site_action" event; GA event name = click_type
// (template_copy, link_copy, popup_view, popup_close, faq_open, topic_filter, tools_tab).
(function () {
  window.dataLayer = window.dataLayer || [];
  function slug(t) { return (t || '').trim().toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '').slice(0, 60); }
  var page = location.pathname.replace(/\.html$/, '').replace(/\/$/, '') || '/';
  function send(type, detail, loc) {
    window.dataLayer.push({ event: 'site_action', click_type: type, click_platform: detail || '(none)', click_location: loc || page, link_url: location.origin + location.pathname });
  }
  document.addEventListener('click', function (e) {
    var t = e.target;
    if (!t.closest) return;
    var b;
    if ((b = t.closest('.tmpl .cpy'))) {
      var th = b.closest('.th');
      send('template_copy', slug(th ? th.textContent.replace(/copy|copied/gi, '') : ''));
    } else if (t.closest('[data-copy]')) {
      send('link_copy', 'post_link');
    } else if ((b = t.closest('.tchip'))) {
      send('topic_filter', b.getAttribute('data-topic') || slug(b.textContent), t.closest('.toc, .ptopics') ? 'post' : 'blog_list');
    } else if ((b = t.closest('#tools [role=tab]'))) {
      send('tools_tab', slug(b.textContent), 'tools');
    } else if ((b = t.closest('details > summary'))) {
      var d = b.parentNode;
      setTimeout(function () { if (d.open) send('faq_open', slug(b.textContent), 'faq'); }, 0);
    } else if ((b = t.closest('#bk .bk-x, #bk .bk-no'))) {
      send('popup_close', b.classList.contains('bk-x') ? 'x_button' : 'no_thanks', 'popup');
    } else if (t.id === 'bk') {
      send('popup_close', 'outside_click', 'popup');
    }
  }, true);
  document.addEventListener('keydown', function (e) {
    var bk = document.getElementById('bk');
    if (e.key === 'Escape' && bk && !bk.hidden && bk.classList.contains('show')) send('popup_close', 'escape_key', 'popup');
  }, true);
  var bk = document.getElementById('bk');
  if (bk && window.MutationObserver) {
    var seen = false;
    new MutationObserver(function () {
      if (!seen && bk.classList.contains('show')) { seen = true; send('popup_view', 'booking_popup', 'popup'); }
    }).observe(bk, { attributes: true, attributeFilter: ['class'] });
  }
})();

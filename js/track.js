// Click tracking for Google Analytics (sent through Google Tag Manager).
// Every tracked click pushes one "site_click" event to the dataLayer with:
//   click_type     book_call | email | social | upwork | fiverr | outbound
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
    if (a.closest('header')) return 'header';
    if (a.closest('footer')) return 'footer';
    var s = a.closest('section[id], aside, article');
    if (s && s.id) return s.id;
    if (a.closest('.pcta')) return 'post_cta';
    if (a.closest('.abox')) return 'author_box';
    if (a.closest('.toc .follow')) return 'follow';
    if (a.closest('.toc')) return 'share';
    return 'page';
  }
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href]');
    if (!a) return;
    var href = a.href || '', host = '', type = '', platform = '';
    if (href.indexOf('mailto:') === 0) type = 'email';
    else {
      try { host = new URL(href).hostname.replace(/^www\./, ''); } catch (err) { return; }
      if (host === location.hostname.replace(/^www\./, '')) return;
      if (host === 'calendar.google.com') type = 'book_call';
      else if (host === 'upwork.com') type = 'upwork';
      else if (host === 'fiverr.com') type = 'fiverr';
      else {
        for (var d in SOCIAL) {
          if (host === d || host.slice(-d.length - 1) === '.' + d) { type = 'social'; platform = SOCIAL[d]; break; }
        }
        if (!type) type = 'outbound';
      }
    }
    if (type === 'social' && a.closest('.toc .share') && !a.closest('.follow')) type = 'share';
    window.dataLayer.push({
      event: 'site_click',
      click_type: type,
      click_platform: platform || '(none)',
      click_location: where(a),
      link_url: href.split('?')[0]
    });
  }, true);
})();

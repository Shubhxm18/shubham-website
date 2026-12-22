// Click tracking for Google Analytics (sent through Google Tag Manager).
// Every tracked click pushes one "site_click" event to the dataLayer with:
//   click_type     book_call | email | social | share | upwork | upwork_consultation | fiverr |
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

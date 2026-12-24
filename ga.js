// Google Analytics (Google tag GTM-P88CMGHM)
window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
gtag('js', new Date());
// "This is me" switch: open any page with ?me=on once in your own browser and that
// browser is no longer counted in Google Analytics. ?me=off turns counting back on.
(function () {
  try {
    var me = new URLSearchParams(location.search).get('me');
    if (me === 'on') localStorage.setItem('sn_me', '1');
    if (me === 'off') localStorage.removeItem('sn_me');
    if (localStorage.getItem('sn_me') === '1') { window.snNotCounted = true; return; }
  } catch (e) {}
  var s = document.createElement('script');
  s.async = true;
  s.src = 'https://www.googletagmanager.com/gtm.js?id=GTM-P88CMGHM';
  document.head.appendChild(s);
})();

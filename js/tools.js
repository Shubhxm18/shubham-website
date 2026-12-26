// Tools page: highlight the chip for the group on screen
(function () {
  var chips = document.querySelectorAll('.chips a');
  if (!chips.length || !('IntersectionObserver' in window)) return;
  var map = {};
  chips.forEach(function (a) { map[a.getAttribute('href').slice(1)] = a; });
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      if (e.isIntersecting) {
        chips.forEach(function (a) { a.classList.remove('on'); });
        var a = map[e.target.id];
        if (a) { a.classList.add('on'); a.scrollIntoView({ block: 'nearest', inline: 'center' }); }
      }
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  document.querySelectorAll('.tg').forEach(function (s) { io.observe(s); });
})();

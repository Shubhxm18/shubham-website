(function(){
  var bar=document.querySelector('.bprog'),art=document.querySelector('.prose');
  var links=[].slice.call(document.querySelectorAll('.toc a'));
  var heads=links.map(function(a){return document.getElementById(a.getAttribute('href').slice(1))});
  function on(){
    if(bar&&art){var r=art.getBoundingClientRect(),h=window.innerHeight;var p=Math.min(1,Math.max(0,(h*0.3-r.top)/(r.height-h*0.5)));bar.style.width=(p*100)+'%';}
    var cur=-1;heads.forEach(function(h,i){if(h&&h.getBoundingClientRect().top<140)cur=i});
    links.forEach(function(a,i){a.classList.toggle('on',i===cur)});
  }
  addEventListener('scroll',on,{passive:true});on();
  [].forEach.call(document.querySelectorAll('.cpy'),function(b){b.addEventListener('click',function(){var t=b.closest('.tmpl').querySelector('.tb').innerText;try{navigator.clipboard.writeText(t);b.textContent='Copied';setTimeout(function(){b.textContent='Copy'},1600)}catch(e){}})});
  var cp=document.querySelector('[data-copy]');
  if(cp)cp.addEventListener('click',function(){try{navigator.clipboard.writeText(location.href.split('#')[0]);cp.setAttribute('aria-label','Link copied');cp.classList.add('ok');setTimeout(function(){cp.classList.remove('ok')},1600)}catch(e){}});
})();
(function(){
  var bar=document.querySelector('.topics');if(!bar)return;
  var chips=[].slice.call(bar.querySelectorAll('.tchip')),cards=[].slice.call(document.querySelectorAll('.bgrid .bcard')),empty=document.querySelector('.tempty');
  function show(t){
    var n=0;cards.forEach(function(c){var ok=t==='all'||(' '+c.getAttribute('data-tags')+' ').indexOf(' '+t+' ')>-1;c.hidden=!ok;if(ok)n++});
    chips.forEach(function(c){var on=c.getAttribute('data-topic')===t;c.classList.toggle('on',on);if(on)c.setAttribute('aria-current','true');else c.removeAttribute('aria-current')});
    if(empty)empty.hidden=n>0;
  }
  chips.forEach(function(c){c.addEventListener('click',function(e){e.preventDefault();var t=c.getAttribute('data-topic');show(t);try{history.replaceState(null,'',t==='all'?location.pathname:'?topic='+t)}catch(x){}})});
  var m=location.search.match(/topic=([a-z0-9-]+)/);show(m&&bar.querySelector('[data-topic="'+m[1]+'"]')?m[1]:'all');
})();

/* buttons follow the cursor a little (same as the home page) */
(function(){
  if(!window.matchMedia('(pointer: fine)').matches||window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  [].forEach.call(document.querySelectorAll('.cta, .ghost, .ft-book, .ft-mail'),function(b){
    b.addEventListener('pointermove',function(e){var r=b.getBoundingClientRect();
      b.style.setProperty('--bx',((e.clientX-r.left-r.width/2)*0.18).toFixed(1)+'px');
      b.style.setProperty('--by',((e.clientY-r.top-r.height/2)*0.3).toFixed(1)+'px');});
    b.addEventListener('pointerleave',function(){b.style.setProperty('--bx','0px');b.style.setProperty('--by','0px');});
  });
})();

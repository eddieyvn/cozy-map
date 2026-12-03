/* Cozy 3D + scroll: tilt on hover, cards that settle as you scroll, the route that separates like floors. Off for reduced motion. */
(function(){
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fine = window.matchMedia('(pointer:fine)').matches;
  var vh = function(){ return window.innerHeight; };
  var clamp = function(v,a,b){ return Math.max(a,Math.min(b,v)); };
  // progress of an element through the viewport: 0 when its top hits the bottom, 1 when its center hits 40% from top
  var prog = function(el){ var r = el.getBoundingClientRect(); return clamp((vh() - r.top) / (vh()*0.6 + r.height*0.5), 0, 1); };

  // extra rise-in targets for blocks open.js doesn't know about
  if (!reduce && 'IntersectionObserver' in window){
    var extra = [].slice.call(document.querySelectorAll('.lvls > div, .levels > div, .rlist li, #join form, .lock, .earn li, .tbl tr, .route'));
    extra.forEach(function(el){ if (el.getBoundingClientRect().top > vh()*0.92) el.classList.add('pre'); });
    var io = new IntersectionObserver(function(es){ es.forEach(function(e){ if(!e.isIntersecting) return; e.target.classList.remove('pre'); e.target.classList.add('in'); io.unobserve(e.target); }); }, {rootMargin:'0px 0px -8% 0px', threshold:.1});
    extra.forEach(function(el){ if (el.classList.contains('pre')) io.observe(el); });
  }
  if (reduce) return;

  // 1. membership cards: a fanned deck that settles flat as you scroll in
  var decks = [].slice.call(document.querySelectorAll('.mc-row, .levels'));
  var cardsOf = function(d){ return [].slice.call(d.querySelectorAll(d.classList.contains('levels') ? '.cc' : '.mc')); };

  // 2. route floors
  var routes = [].slice.call(document.querySelectorAll('.route'));

  var tick = function(){
    decks.forEach(function(d){
      var p = 1 - prog(d), cs = cardsOf(d), n = cs.length;
      cs.forEach(function(c,i){
        if (c.dataset.hover) return;
        var off = i - (n-1)/2;
        c.style.transform = 'translate3d('+(-off*28*p)+'px,'+(40*p)+'px,'+(-120*p)+'px) rotateX('+(38*p)+'deg) rotateY('+(off*-14*p)+'deg) rotateZ('+(off*4*p)+'deg)';
        c.style.opacity = String(0.35 + 0.65*(1-p));
      });
    });
    routes.forEach(function(r){
      var p = prog(r), fl = r.querySelectorAll('.fl'), lab = r.querySelectorAll('.lab'), gap = 26 + 64*p;
      for (var i=0;i<fl.length;i++){
        var z = (fl.length-1-i) * gap;
        fl[i].style.transform = 'translateZ('+z+'px)';
        if (lab[i]){ lab[i].style.top = 'calc(52% - '+(z*0.62)+'px)'; lab[i].style.opacity = String(clamp(p*1.6 - i*0.25, 0, 1)); }
      }
    });
  };
  var raf = 0, onScroll = function(){ if (!raf) raf = requestAnimationFrame(function(){ raf = 0; tick(); }); };
  addEventListener('scroll', onScroll, {passive:true}); addEventListener('resize', onScroll); tick();

  // 3. hover tilt (desktop): cards lean toward the cursor
  if (fine){
    [].slice.call(document.querySelectorAll('.mc, .cc')).forEach(function(c){
      c.style.transition = 'transform .35s cubic-bezier(.2,.7,.2,1), opacity .35s';
      c.addEventListener('mousemove', function(e){
        var r = c.getBoundingClientRect(), x = (e.clientX - r.left)/r.width - .5, y = (e.clientY - r.top)/r.height - .5;
        c.dataset.hover = '1';
        c.style.transform = 'perspective(800px) rotateY('+(x*14)+'deg) rotateX('+(-y*12)+'deg) translateZ(18px)';
        c.style.opacity = '1';
      });
      c.addEventListener('mouseleave', function(){ delete c.dataset.hover; tick(); });
    });
  }
})();

/* Cozy scroll motion: a few quiet moves, all off for reduced motion.
   1. Hero: the photo drifts slower than the page, the logo lifts and fades as you leave it.
   2. Statement: words light up as you read down.
   3. Sections: rows and headings rise in once, as they arrive.
   4. Photo bands: a slow parallax.
   5. The infinity mark turns with your scroll; the footer mark grows in. */
(function(){
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const root = document.documentElement;
  root.classList.add('motion');

  // 2. split the statement into words, keep links intact
  document.querySelectorAll('.statement p').forEach(p => {
    const walk = node => {
      [...node.childNodes].forEach(n => {
        if (n.nodeType === 3) {
          const frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach(part => {
            if (!part) return;
            if (/^\s+$/.test(part)) frag.appendChild(document.createTextNode(part));
            else { const s = document.createElement('span'); s.className = 'w'; s.textContent = part; frag.appendChild(s); }
          });
          n.replaceWith(frag);
        } else if (n.nodeType === 1) walk(n);
      });
    };
    walk(p);
  });
  const words = [...document.querySelectorAll('.statement .w')];

  // 3. rise-in for what starts below the fold only, so the first frame stays complete
  const rise = [...document.querySelectorAll('.sec h2, .sec .lede, .rows li, .split > div, .person, .code4 > div, .ticket, .price > *, .quote, .faq details, .facts > div, .foot .cols > div, .ctaband .big, .gallery figure, .nom-ph, .pains blockquote, .kicker-line')];
  const vh = () => window.innerHeight;
  rise.forEach(el => { if (el.getBoundingClientRect().top > vh() * 0.92) el.classList.add('pre'); });
  const io = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      const el = e.target, sibs = el.parentElement ? [...el.parentElement.children].filter(c => c.classList.contains('pre')) : [];
      el.style.transitionDelay = Math.min(sibs.indexOf(el), 6) * 70 + 'ms';
      el.classList.remove('pre'); el.classList.add('in'); io.unobserve(el);
    });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
  rise.forEach(el => { if (el.classList.contains('pre')) io.observe(el); });

  const heroPh = document.querySelector('.hero .ph');
  const heroInner = document.querySelector('.hero > div');
  const corners = document.querySelectorAll('.hero .corner, .hero .note');
  const bands = [...document.querySelectorAll('.band, .statement .ph')];
  const hdrMark = document.querySelector('.hdr .logo-mark');
  const footMark = document.querySelector('.foot-mark');
  const prints = [...document.querySelectorAll('.prints .print')];
  const printsBox = document.querySelector('.prints');
  let ticking = false;

  function frame(){
    ticking = false;
    const y = scrollY, h = vh();
    // safety net: anything already passed or on screen is shown, even after a jump
    rise.forEach(el => { if (el.classList.contains('pre') && el.getBoundingClientRect().top < h * 0.95) { el.classList.remove('pre'); el.classList.add('in'); io.unobserve(el); } });
    // 1. hero
    if (heroPh) heroPh.style.transform = `translate3d(0, ${y * 0.28}px, 0) scale(1.06)`;
    if (heroInner) { const t = Math.min(y / (h * 0.7), 1); heroInner.style.transform = `translate3d(0, ${-y * 0.18}px, 0) scale(${1 - t * 0.06})`; heroInner.style.opacity = String(1 - t * 0.9); }
    corners.forEach(c => { c.style.opacity = String(Math.max(0, 1 - y / (h * 0.35))); });
    // 2. words light up across the middle band of the screen
    words.forEach(w => {
      const r = w.getBoundingClientRect(); const pos = (h * 0.78 - r.top) / (h * 0.32);
      w.style.opacity = String(Math.max(0.18, Math.min(1, pos)));
    });
    // 4. bands
    bands.forEach(b => {
      const r = b.getBoundingClientRect(); if (r.bottom < 0 || r.top > h) return;
      const p = (r.top + r.height / 2 - h / 2) / h; const f = parseFloat(b.dataset.focus || '40'); b.style.backgroundPosition = `center calc(${f}% + ${p * 36}px)`;
    });
    // 6. the snapshots fan out as they arrive
    if (printsBox && innerWidth > 760){ const r = printsBox.getBoundingClientRect(); const t = Math.max(0, Math.min(1, (h - r.top) / (h * 0.75)));
      prints.forEach((el, i) => { const k = i - (prints.length - 1) / 2; el.style.setProperty('--fx', `${-k * (1 - t) * 38}px`); el.style.setProperty('--fy', `${(1 - t) * 30}px`); el.style.setProperty('--rk', String(0.35 + 0.65 * t)); }); }
    // 5. the mark turns once over the whole page
    if (hdrMark) { const max = Math.max(1, document.body.scrollHeight - h); hdrMark.style.transform = `perspective(200px) rotateY(${(y / max) * 720}deg)`; }
    if (footMark) { const r = footMark.getBoundingClientRect(); const t = Math.max(0, Math.min(1, (h - r.top) / (h * 0.6))); footMark.style.transform = `scale(${0.6 + t * 0.4}) rotate(${(1 - t) * -25}deg)`; footMark.style.opacity = String(0.2 + t * 0.8); }
  }
  const onScroll = () => { if (!ticking) { ticking = true; requestAnimationFrame(frame); } };
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', onScroll);
  frame();
})();

/* Snapshots you can play with: hover lifts a print and nudges its neighbours, drag picks one up
   and it springs home on release. Mouse and pen only; touch keeps the native swipe strip. */
(function(){
  const row = document.querySelector('.prints'); if (!row) return;
  const prints = [...row.querySelectorAll('.print')];
  const fine = matchMedia('(hover: hover) and (pointer: fine)');
  const wide = () => innerWidth > 760;
  const set = (el, o) => Object.entries(o).forEach(([k, v]) => v == null ? el.style.removeProperty(k) : el.style.setProperty(k, v));
  let dragging = null;
  function lift(i){
    prints.forEach((el, j) => {
      if (j === i){ el.classList.add('up'); set(el, {'--h':'1', '--lift':'18px', '--s':'1.07', '--nx':null}); }
      else { el.classList.remove('up'); const d = j - i; set(el, {'--h':null, '--lift':null, '--s':null, '--nx': Math.abs(d) === 1 ? `${Math.sign(d) * 16}px` : Math.abs(d) === 2 ? `${Math.sign(d) * 8}px` : null}); }
    });
  }
  function rest(){ prints.forEach(el => { el.classList.remove('up'); set(el, {'--h':null, '--lift':null, '--s':null, '--nx':null}); }); }
  prints.forEach((el, i) => {
    el.addEventListener('pointerenter', e => { if (e.pointerType === 'touch' || !fine.matches || !wide() || dragging) return; lift(i); });
    el.addEventListener('pointerdown', e => {
      if (e.pointerType === 'touch' || !wide() || e.button !== 0) return;
      e.preventDefault(); el.setPointerCapture(e.pointerId);
      dragging = {el, x: e.clientX, y: e.clientY}; el.classList.add('dragging'); lift(i);
    });
    el.addEventListener('pointermove', e => {
      if (!dragging || dragging.el !== el) return;
      const dx = e.clientX - dragging.x, dy = e.clientY - dragging.y;
      set(el, {'--dx': dx + 'px', '--dy': dy + 'px', '--dr': Math.max(-14, Math.min(14, dx * 0.06)) + 'deg'});
    });
    const drop = () => { if (!dragging || dragging.el !== el) return; dragging = null; el.classList.remove('dragging'); set(el, {'--dx':null, '--dy':null, '--dr':null}); if (!el.matches(':hover')) rest(); };
    el.addEventListener('pointerup', drop); el.addEventListener('pointercancel', drop); el.addEventListener('lostpointercapture', drop);
  });
  row.addEventListener('pointerleave', e => { if (e.pointerType !== 'touch' && !dragging) rest(); });
})();

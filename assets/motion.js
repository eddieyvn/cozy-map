/* Cozy motion. Original code; respects reduced motion. */
(function () {
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce) return;

  /* 1. Thin load line when leaving for another page on this site */
  var bar = document.createElement('div'); bar.className = 'czm-load'; bar.setAttribute('aria-hidden', 'true');
  document.addEventListener('DOMContentLoaded', function () { document.body.appendChild(bar); });
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href]');
    if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || a.target === '_blank' || a.hasAttribute('download')) return;
    var u; try { u = new URL(a.href, location.href); } catch (x) { return; }
    if (u.origin !== location.origin || (u.pathname === location.pathname && u.hash)) return;
    bar.classList.remove('done'); void bar.offsetWidth; bar.classList.add('go');
  });
  addEventListener('pageshow', function () { bar.classList.remove('go'); bar.classList.add('done'); });

  /* 2. Headlines light up word by word as they scroll into view */
  function splitWords(el) {
    var walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT), nodes = [], n;
    while ((n = walker.nextNode())) if (n.nodeValue.trim()) nodes.push(n);
    nodes.forEach(function (t) {
      var frag = document.createDocumentFragment();
      t.nodeValue.split(/(\s+)/).forEach(function (part) {
        if (!part) return;
        if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(part)); return; }
        var s = document.createElement('span'); s.className = 'czm-w'; s.textContent = part; frag.appendChild(s);
      });
      t.parentNode.replaceChild(frag, t);
    });
    return [].slice.call(el.querySelectorAll('.czm-w'));
  }
  var heads = [];
  function initWords() {
    [].slice.call(document.querySelectorAll('main h2.big2, main .head h2, .fstrip blockquote, .statement p')).forEach(function (el) {
      if (el.dataset.czm) return; el.dataset.czm = '1';
      el.setAttribute('aria-label', el.textContent.replace(/\s+/g, ' ').trim());
      heads.push({ el: el, words: splitWords(el) });
    });
  }
  var ticking = false;
  function paint() {
    ticking = false; var vh = innerHeight;
    heads.forEach(function (h) {
      var r = h.el.getBoundingClientRect();
      var p = (vh * 0.9 - r.top) / (vh * 0.45); p = Math.max(0, Math.min(1, p));
      var lit = Math.round(p * h.words.length);
      h.words.forEach(function (w, i) { w.classList.toggle('on', i < lit); });
    });
  }
  function onScroll() { if (!ticking) { ticking = true; requestAnimationFrame(paint); } }

  /* 3. Images settle in as they enter */
  function initImages() {
    var imgs = [].slice.call(document.querySelectorAll('.strip .im, .gallery img, .founder img, .band'));
    if (!('IntersectionObserver' in window)) return;
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }); }, { threshold: 0.2 });
    imgs.forEach(function (i) { i.classList.add('czm-img'); io.observe(i); });
  }

  /* 4. Smooth, weighted wheel scrolling (desktop mouse and trackpad only) */
  function initSmooth() {
    if (!matchMedia('(pointer: fine)').matches || document.documentElement.hasAttribute('data-native-scroll')) return;
    var target = scrollY, cur = scrollY, raf = 0, ours = false;
    var max = function () { return document.documentElement.scrollHeight - innerHeight; };
    addEventListener('wheel', function (e) {
      if (e.ctrlKey || e.defaultPrevented || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
      if (document.querySelector(".mp.open, .czh-mp.open, .cm[aria-hidden=\"false\"], .cm.open")) return;
      var t = e.target; while (t && t !== document.body) { if (t.scrollHeight > t.clientHeight + 2 && /(auto|scroll)/.test(getComputedStyle(t).overflowY)) return; t = t.parentElement; }
      e.preventDefault();
      if (!raf) { target = cur = scrollY; }
      target = Math.max(0, Math.min(max(), target + e.deltaY * (e.deltaMode === 1 ? 32 : 1)));
      if (!raf) raf = requestAnimationFrame(step);
    }, { passive: false });
    function step() {
      cur += (target - cur) * 0.11;
      if (Math.abs(target - cur) < 0.4) cur = target;
      ours = true; scrollTo(0, cur);
      raf = cur !== target ? requestAnimationFrame(step) : 0;
    }
    addEventListener('scroll', function () { if (ours) { ours = false; return; } if (!raf) target = cur = scrollY; }, { passive: true });
  }

  function start() { initWords(); initImages(); initSmooth(); paint(); addEventListener('scroll', onScroll, { passive: true }); addEventListener('resize', onScroll); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();

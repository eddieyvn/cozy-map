/* First access as a pop-out: any link to /join opens the questions in a modal over the page.
   The questions live at /join (also works on its own); here they load in embed mode. */
(function(){
  if (location.pathname.replace(/\/$/,'') === '/join') return;
  var css = '.jm{position:fixed;inset:0;z-index:90;display:grid;place-items:center;background:rgba(0,0,0,.62);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);opacity:0;transition:opacity .35s ease}'
    + '.jm.on{opacity:1}'
    + '.jm-panel{position:relative;width:min(760px,94vw);height:min(720px,88vh);background:#000;border:1px solid rgba(238,236,231,.18);border-radius:18px;overflow:hidden;box-shadow:0 40px 120px rgba(0,0,0,.6);transform:translate3d(0,24px,0) scale(.98);transition:transform .45s cubic-bezier(.2,.7,.2,1)}'
    + '.jm.on .jm-panel{transform:none}'
    + '.jm iframe{display:block;width:100%;height:100%;border:0;background:#000}'
    + '.jm-x{position:absolute;top:14px;right:14px;z-index:2;all:unset;cursor:pointer;width:38px;height:38px;display:grid;place-items:center;border:1px solid rgba(238,236,231,.3);border-radius:999px;color:#EEECE7;font:16px/1 "Geist Mono",monospace;background:rgba(0,0,0,.4)}'
    + '.jm-x{position:absolute;top:14px;right:14px}'
    + '@media(max-width:760px){.jm{place-items:stretch}.jm-panel{width:100vw;height:100svh;border-radius:0;border:0}}'
    + '@media(prefers-reduced-motion:reduce){.jm,.jm-panel{transition:none}}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
  var box = null, last = null;
  function close(){
    if (!box) return; box.classList.remove('on'); document.documentElement.style.overflow = '';
    var b = box; box = null; setTimeout(function(){ b.remove(); }, 350);
    if (last && last.focus) last.focus();
    try { history.replaceState(null, '', location.pathname + location.search); } catch(e){}
  }
  function open(href){
    if (box) return; last = document.activeElement;
    var src = (location.pathname.replace(/\/$/,'') || '/home').slice(0, 30);
    var url = '/join?embed=1&src=' + encodeURIComponent(src) + (href.indexOf('?') > -1 ? '&' + href.split('?')[1] : '');
    box = document.createElement('div'); box.className = 'jm'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); box.setAttribute('aria-label', 'Get first access');
    box.innerHTML = '<div class="jm-panel"><button type="button" class="jm-x" aria-label="Close">✕</button><iframe title="Get first access" src="' + url + '"></iframe></div>';
    document.body.appendChild(box); document.documentElement.style.overflow = 'hidden';
    requestAnimationFrame(function(){ box.classList.add('on'); });
    box.querySelector('.jm-x').addEventListener('click', close);
    box.addEventListener('click', function(e){ if (e.target === box) close(); });
    var fr = box.querySelector('iframe'); fr.addEventListener('load', function(){ try { fr.contentWindow.focus(); } catch(e){} });
    try { if (window.gtag) gtag('event', 'join_open', {from: src}); } catch(e){}
  }
  document.addEventListener('click', function(e){
    var a = e.target.closest && e.target.closest('a[href]'); if (!a) return;
    var h = a.getAttribute('href'); if (!/^\/join(\?|$|\/)/.test(h)) return;
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    e.preventDefault();
    var menu = document.getElementById('menu'); if (menu && !menu.hidden){ var c = document.getElementById('menu-close'); if (c) c.click(); }
    open(h);
  });
  document.addEventListener('keydown', function(e){ if (e.key === 'Escape') close(); });
  addEventListener('message', function(e){ if (e.origin === location.origin && e.data && e.data.cozy === 'join-close') close(); });
  if (/[?&]join=1\b/.test(location.search) || location.hash === '#join') open('/join');
})();

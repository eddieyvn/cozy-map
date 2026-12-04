/* Cozy global header + menu (same as the homepage). Edit here once; inner pages load this file. */
(function () {
  var CSS = [
    'header.hdr:not(.czh),.menu-panel{display:none!important}',
    '.czh{position:fixed;inset:0 0 auto;z-index:50;display:flex;align-items:center;justify-content:space-between;padding:calc(20px + env(safe-area-inset-top)) max(20px,env(safe-area-inset-right)) 20px max(20px,env(safe-area-inset-left));background:rgba(0,0,0,.82);-webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px);font-family:"Geist Mono",ui-monospace,Menlo,monospace;font-size:12px;letter-spacing:.06em;text-transform:uppercase;color:#EEECE7;box-sizing:border-box}',
    '.czh a{text-decoration:none;color:#EEECE7}',
    '.czh .czh-mark svg{display:block;width:32px;height:auto;color:#EEECE7}',
    '.czh nav{display:flex;align-items:center;gap:26px}',
    '.czh-menu{all:unset;cursor:pointer;font:inherit;letter-spacing:.06em;text-transform:uppercase;color:#EEECE7;transition:opacity .25s}.czh-menu:hover{opacity:.7}.czh-menu:focus-visible{outline:1px solid #EEECE7;outline-offset:4px}',
    '.czh-btn{display:inline-flex;align-items:center;border:1px solid #EEECE7;border-radius:999px;padding:12px 20px;transition:background .25s,color .25s}.czh-btn:hover{background:#EEECE7;color:#000!important}',
    '.czh-mp{position:fixed;inset:0;z-index:60;background:#000;color:#EEECE7;display:grid;grid-template-rows:auto 1fr auto;padding:calc(20px + env(safe-area-inset-top)) max(20px,env(safe-area-inset-right)) calc(26px + env(safe-area-inset-bottom)) max(20px,env(safe-area-inset-left));opacity:0;visibility:hidden;transition:opacity .35s,visibility .35s;font-family:"Instrument Sans","Helvetica Neue",Arial,sans-serif;box-sizing:border-box}',
    '.czh-mp.open{opacity:1;visibility:visible}',
    '.czh-mp .czh-bar{display:flex;justify-content:space-between;align-items:center;font-family:"Geist Mono",ui-monospace,Menlo,monospace;font-size:12px;letter-spacing:.06em;text-transform:uppercase}',
    '.czh-mp .czh-bar a{display:flex;gap:12px;align-items:center;color:#EEECE7;text-decoration:none}.czh-mp .czh-bar svg{width:32px;height:auto}',
    '.czh-mp nav{align-self:center;display:grid;gap:4px}',
    '.czh-mp nav a{font-size:clamp(2.4rem,7vw,4.6rem);line-height:1.08;letter-spacing:-.025em;text-decoration:none;font-weight:700;width:max-content;color:#EEECE7}',
    '.czh-mp nav a:hover,.czh-mp nav a:focus-visible{text-decoration:underline;text-decoration-thickness:1px;text-underline-offset:.12em;outline:none}',
    '.czh-mp nav .tag{display:block;margin:0 0 10px;font-family:"Geist Mono",ui-monospace,Menlo,monospace;font-size:12px;font-weight:400;letter-spacing:.06em;text-transform:uppercase;color:#8F8E8B}',
    '.czh-mp .czh-sub{display:flex;flex-wrap:wrap;gap:10px 28px;font-family:"Geist Mono",ui-monospace,Menlo,monospace;font-size:12px;letter-spacing:.06em;text-transform:uppercase}',
    '.czh-mp .czh-sub a{text-decoration:none;color:#8F8E8B}.czh-mp .czh-sub a:hover{color:#EEECE7}',
    '@media(max-width:760px){.czh nav{gap:14px}.czh-btn{padding:10px 14px}}',
    'header.czh{view-transition-name:cz-header}'
  ].join('\n');
  var MARK = '<svg viewBox="0 0 479 254" aria-hidden="true" focusable="false"><use href="#cz-mark"/></svg>';
  var HTML =
    '<header class="czh" id="czh">' +
      '<a class="czh-mark" href="/" aria-label="Cozy home">' + MARK + '</a>' +
      '<nav aria-label="Cozy"><button class="czh-menu" type="button" id="czh-open" aria-expanded="false" aria-controls="czh-mp">Menu</button>' +
      '<a class="czh-btn" href="/join">Request an invitation</a></nav>' +
    '</header>' +
    '<div class="czh-mp" id="czh-mp" role="dialog" aria-modal="true" aria-label="Menu" aria-hidden="true">' +
      '<div class="czh-bar"><a href="/">' + MARK + 'Home</a><button class="czh-menu" type="button" id="czh-close">Close ✕</button></div>' +
      '<nav aria-label="Main"><a href="/faq">FAQ</a><a href="/matchmadeIRL">IRL <span class="tag">Our signature event</span></a><a href="/about">About</a></nav>' +
      '<div class="czh-sub"><a href="/#how">Our approach</a><a href="/spaces">Places + Spaces</a><a href="/cozyverse">The Cozyverse</a><a href="/app#signin">Members sign in</a><a href="mailto:hello@joincozy.club">Contact</a><a href="/join" style="color:#EEECE7">Request an invitation →</a></div>' +
    '</div>';
  var st = document.createElement('style'); st.id = 'czh-style'; st.textContent = CSS; document.head.appendChild(st);
  var me = document.currentScript;
  if (me && me.parentNode) me.insertAdjacentHTML('afterend', HTML); else document.body.insertAdjacentHTML('afterbegin', HTML);
  var mp = document.getElementById('czh-mp'), op = document.getElementById('czh-open'), cl = document.getElementById('czh-close');
  function set(open) {
    mp.classList.toggle('open', open); mp.setAttribute('aria-hidden', open ? 'false' : 'true');
    op.setAttribute('aria-expanded', open ? 'true' : 'false');
    document.documentElement.style.overflow = open ? 'hidden' : '';
    if (open) cl.focus(); else op.focus();
  }
  op.addEventListener('click', function () { set(true); });
  cl.addEventListener('click', function () { set(false); });
  mp.addEventListener('click', function (e) { if (e.target.closest('a')) set(false); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && mp.classList.contains('open')) set(false); });
})();

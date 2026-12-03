/* Cozy members gate. Approved members only.
   Reads the member link token the app already uses (?m= or localStorage "cozy_member"),
   asks Supabase cozy_me for status, and shows one of: checking | out | pending | declined | approved.
   Preview switch appears only off joincozy.club, so the design can be reviewed. */
(function(){
  var KEY="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InVqdXdwcGtkaXRwZmJhdWRpeGJ4Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTQ0MTQ2MDMsImV4cCI6MjA2OTk5MDYwM30.nPF4_spc0HHiqHV3mqgAMnr-6nIg_BC2_e43IjKYmsM";
  var URL_="https://ujuwppkditpfbaudixbx.supabase.co/rest/v1/rpc/cozy_me";
  var live=/(^|\.)joincozy\.club$/.test(location.hostname);
  var ls={get:function(k){try{return localStorage.getItem(k)}catch(e){return null}},set:function(k,v){try{localStorage.setItem(k,v)}catch(e){}}};
  function show(state,member){
    document.documentElement.setAttribute('data-gate',state);
    document.querySelectorAll('[data-show]').forEach(function(el){
      el.hidden = el.getAttribute('data-show').split(' ').indexOf(state)<0;
    });
    var w=document.getElementById('who');
    if(w) w.textContent = member&&member.first_name ? (state==='approved'?'Signed in · ':'')+member.first_name : '';
    document.dispatchEvent(new CustomEvent('cozy:gate',{detail:{state:state,member:member||null}}));
  }
  window.CozyGate={show:show,token:null,live:live,KEY:KEY};
  function preview(){
    var bar=document.createElement('div'); bar.className='pv'; bar.setAttribute('role','group'); bar.setAttribute('aria-label','Preview as');
    bar.innerHTML='<span>Preview</span>';
    var opts=[['approved','Approved'],['pending','In review'],['out','Signed out']];
    var cur=new URLSearchParams(location.search).get('as')||'approved';
    opts.forEach(function(o){var b=document.createElement('button');b.type='button';b.textContent=o[1];b.setAttribute('aria-pressed',o[0]===cur);
      b.onclick=function(){bar.querySelectorAll('button').forEach(function(x){x.setAttribute('aria-pressed',x===b)});show(o[0],o[0]==='out'?null:{first_name:'Sofia',status:o[0],identity:'woman'});};bar.appendChild(b);});
    document.body.appendChild(bar);
    show(cur,cur==='out'?null:{first_name:'Sofia',status:cur});
  }
  function run(){
    var p=new URLSearchParams(location.search), t=p.get('m')||ls.get('cozy_member');
    if(!live && !t){ preview(); return; }
    if(!t){ show('out'); return; }
    if(p.get('m')) ls.set('cozy_member',p.get('m'));
    window.CozyGate.token=t;
    show('checking');
    fetch(URL_,{method:'POST',headers:{'apikey':KEY,'Authorization':'Bearer '+KEY,'Content-Type':'application/json'},body:JSON.stringify({p_token:t})})
      .then(function(r){if(!r.ok)throw 0;return r.json()})
      .then(function(d){var m=d&&d.member; if(!m||!m.status){show('out');return;}
        show(m.status==='approved'?'approved':m.status==='declined'?'declined':'pending',m);})
      .catch(function(){show('out')});
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',run);else run();
})();

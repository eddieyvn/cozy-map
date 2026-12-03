/* Cozy depth: wireframe 3D views and scroll-linked tilt, in the spirit of an architect's drawing.
   - [data-wire="orbits"]  three wireframe spheres: Dating, Friendship, Community. Scroll turns them and lights the current one.
   - [data-wire="room"]    a table for two, drawn in lines. Top / Side / Iso views, drag to turn.
   - [data-tilt]           cards lean back and settle flat as they scroll in.
   - a hairline under the header shows how far down the page you are.
   Reduced motion: everything is drawn once, still. */
(function(){
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const INK = '238,236,231';
  const lerp = (a,b,t) => a + (b - a) * t;
  const clamp = (v,a,b) => Math.max(a, Math.min(b, v));
  const ease = t => t < .5 ? 4*t*t*t : 1 - Math.pow(-2*t + 2, 3) / 2;

  function fit(canvas){
    const r = canvas.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1);
    const w = Math.max(1, Math.round(r.width * d)), h = Math.max(1, Math.round(r.height * d));
    if (canvas.width !== w || canvas.height !== h){ canvas.width = w; canvas.height = h; }
    const ctx = canvas.getContext('2d'); ctx.setTransform(d,0,0,d,0,0);
    return { ctx, w: r.width, h: r.height };
  }
  function progress(el){ // 0 as the element's top meets the bottom of the screen, 1 as its bottom leaves the top
    const r = el.getBoundingClientRect(), h = innerHeight;
    return clamp((h - r.top) / (h + r.height), 0, 1);
  }
  function label(ctx, x, y, tx, ty, lines, on){
    ctx.strokeStyle = `rgba(${INK},${on ? .7 : .3})`; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(tx, ty); ctx.stroke();
    ctx.fillStyle = `rgba(${INK},${on ? 1 : .45})`;
    ctx.beginPath(); ctx.arc(x, y, 2, 0, Math.PI*2); ctx.fill();
    ctx.font = '10px "Geist Mono", ui-monospace, Menlo, monospace'; ctx.textBaseline = 'middle';
    const right = tx >= x; ctx.textAlign = right ? 'left' : 'right';
    lines.forEach((s, i) => { ctx.fillStyle = `rgba(${INK},${i ? (on ? .6 : .3) : (on ? 1 : .5)})`; ctx.fillText(s.toUpperCase(), tx + (right ? 6 : -6), ty + i * 13); });
  }

  /* ---------- spheres ---------- */
  function sphere(ctx, cx, cy, r, yaw, pitch, on){
    const cp = Math.cos(pitch), sp = Math.sin(pitch), cyw = Math.cos(yaw), syw = Math.sin(yaw);
    const P = (lat, lon) => { // unit sphere -> screen, returns [x,y,z]
      let x = Math.cos(lat) * Math.cos(lon), y = Math.sin(lat), z = Math.cos(lat) * Math.sin(lon);
      const x1 = x * cyw - z * syw, z1 = x * syw + z * cyw;
      const y2 = y * cp - z1 * sp, z2 = y * sp + z1 * cp;
      return [cx + x1 * r, cy - y2 * r, z2];
    };
    const seg = (pts) => { // draw a polyline, front bright, back faint
      for (let i = 1; i < pts.length; i++){
        const a = pts[i-1], b = pts[i], front = (a[2] + b[2]) > 0;
        ctx.strokeStyle = `rgba(${INK},${front ? (on ? .85 : .42) : (on ? .16 : .08)})`;
        ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke();
      }
    };
    ctx.lineWidth = 1;
    if (on){ // hatch, like a pencil shade
      ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI*2); ctx.clip();
      ctx.strokeStyle = `rgba(${INK},.14)`;
      for (let k = -r*2; k < r*2; k += 5){ ctx.beginPath(); ctx.moveTo(cx + k - r, cy - r); ctx.lineTo(cx + k + r, cy + r); ctx.stroke(); }
      ctx.restore();
    }
    for (let la = -60; la <= 60; la += 30){ const pts = []; for (let lo = 0; lo <= 360; lo += 10) pts.push(P(la * Math.PI/180, lo * Math.PI/180)); seg(pts); }
    for (let lo = 0; lo < 180; lo += 30){ const pts = []; for (let la = -90; la <= 270; la += 10) pts.push(P(la * Math.PI/180, lo * Math.PI/180)); seg(pts); }
    ctx.strokeStyle = `rgba(${INK},${on ? .95 : .5})`; ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI*2); ctx.stroke();
  }
  function orbits(canvas){
    const host = canvas.closest('section') || canvas;
    const rows = host.querySelectorAll('.rows li');
    const items = [
      ['01 · Dating', 'Now'], ['02 · Friendship', 'Next'], ['03 · Community', 'Then']
    ];
    let t0 = performance.now(), active = -1;
    return function draw(now){
      const { ctx, w, h } = fit(canvas); ctx.clearRect(0, 0, w, h);
      const p = progress(host), spin = still ? 0 : (now - t0) / 9000;
      const a = p < .42 ? 0 : p < .58 ? 1 : 2;
      if (a !== active){ active = a; rows.forEach((li, i) => li.classList.toggle('lit', i === a)); }
      const r = Math.min(w * .17, h * .3), gap = lerp(1.25, .92, ease(clamp((p - .15) / .5, 0, 1)));
      const c = [[w/2 - r*gap, h*.42], [w/2 + r*gap, h*.42], [w/2, h*.42 + r*gap*1.15]];
      c.forEach((pt, i) => sphere(ctx, pt[0], pt[1], r, spin * (i % 2 ? -1 : 1) + p * Math.PI * 1.4 + i, .38, i === a));
      // leader labels: left, right, bottom
      const L = [[c[0][0] - r*.72, c[0][1] - r*.72, c[0][0] - r*1.25, c[0][1] - r*1.05],
                 [c[1][0] + r*.72, c[1][1] - r*.72, c[1][0] + r*1.25, c[1][1] - r*1.05],
                 [c[2][0] + r*.95, c[2][1] + r*.3, c[2][0] + r*1.45, c[2][1] + r*.3]];
      L.forEach((l, i) => label(ctx, l[0], l[1], l[2], l[3], items[i], i === a));
    };
  }

  /* ---------- the room ---------- */
  function room(canvas){
    const box = canvas.closest('[data-room]') || canvas.parentElement;
    const btns = box ? [...box.querySelectorAll('[data-view]')] : [];
    const V = { iso: [Math.PI/4, .52], top: [0.0001, Math.PI/2 - .0001], side: [0.0001, 0.0001] };
    let view = 'iso', cur = [...V.iso], drag = null, extra = 0;
    btns.forEach(b => b.addEventListener('click', () => { view = b.dataset.view; extra = 0; btns.forEach(x => x.setAttribute('aria-pressed', x === b)); }));
    canvas.addEventListener('pointerdown', e => { drag = { x: e.clientX, e: extra }; canvas.setPointerCapture(e.pointerId); });
    canvas.addEventListener('pointermove', e => { if (drag) extra = drag.e + (e.clientX - drag.x) * 0.01; });
    const end = () => { drag = null; }; canvas.addEventListener('pointerup', end); canvas.addEventListener('pointercancel', end);
    // geometry: lines in metres. table for two, two chairs, a pendant, a floor grid
    const L = [];
    const ring = (y, rr, n, ox=0, oz=0) => { for (let i = 0; i < n; i++){ const a = i/n*Math.PI*2, b = (i+1)/n*Math.PI*2; L.push([[ox+Math.cos(a)*rr, y, oz+Math.sin(a)*rr], [ox+Math.cos(b)*rr, y, oz+Math.sin(b)*rr]]); } };
    for (let i = -3; i <= 3; i++){ L.push([[i, 0, -3], [i, 0, 3], 'g']); L.push([[-3, 0, i], [3, 0, i], 'g']); }
    ring(.75, .55, 28); ring(.72, .55, 28); ring(0, .28, 16); L.push([[0, .05, 0], [0, .72, 0]]);
    const chair = (s) => { const z = s * .95, zb = s * 1.25, y = .45; const q = [[-.22, z - .2], [.22, z - .2], [.22, z + .2], [-.22, z + .2]];
      for (let i = 0; i < 4; i++){ const a = q[i], b = q[(i+1)%4]; L.push([[a[0], y, a[1]], [b[0], y, b[1]]]); L.push([[a[0], 0, a[1]], [a[0], y, a[1]]]); }
      L.push([[-.22, y, zb - .05], [-.22, .95, zb - .05]]); L.push([[.22, y, zb - .05], [.22, .95, zb - .05]]); L.push([[-.22, .95, zb - .05], [.22, .95, zb - .05]]); L.push([[-.22, .78, zb - .05], [.22, .78, zb - .05]]); };
    chair(1); chair(-1);
    L.push([[0, 2.6, 0], [0, 1.75, 0]]); ring(1.55, .2, 18); for (let i = 0; i < 6; i++){ const a = i/6*Math.PI*2; L.push([[0, 1.75, 0], [Math.cos(a)*.2, 1.55, Math.sin(a)*.2]]); }
    const glass = (x) => { ring(.76, .035, 8, x, 0); L.push([[x, .76, 0], [x, .86, 0]]); ring(.92, .045, 10, x, 0); L.push([[x-.045, .92, 0], [x-.03, .86, 0]]); L.push([[x+.045, .92, 0], [x+.03, .86, 0]]); };
    glass(-.14); glass(.14);
    const pins = [[[0, .75, -.55], 'Table for two', 'Chosen by hand'], [[0, 1.55, .2], 'Low light', 'Easy to talk']];
    let t0 = performance.now();
    return function draw(now){
      const { ctx, w, h } = fit(canvas); ctx.clearRect(0, 0, w, h);
      const target = V[view], k = still ? 1 : .08;
      cur[0] = lerp(cur[0], target[0] + extra + (still || view !== 'iso' ? 0 : Math.sin((now - t0) / 4000) * .08 + progress(canvas) * .6), k);
      cur[1] = lerp(cur[1], target[1], k);
      const yaw = cur[0], pitch = cur[1], s = Math.min(w, h) / 4.6;
      const cyw = Math.cos(yaw), syw = Math.sin(yaw), cp = Math.cos(pitch), spt = Math.sin(pitch);
      const P = ([x, y, z]) => { const x1 = x*cyw - z*syw, z1 = x*syw + z*cyw; const y2 = y*cp - z1*spt; return [w/2 + x1*s, h*.62 - y2*s]; };
      ctx.lineWidth = 1;
      L.forEach(([a, b, g]) => { const A = P(a), B = P(b); ctx.strokeStyle = `rgba(${INK},${g ? .13 : .8})`; ctx.beginPath(); ctx.moveTo(A[0], A[1]); ctx.lineTo(B[0], B[1]); ctx.stroke(); });
      pins.forEach(([pt, a, b], i) => { const A = P(pt); label(ctx, A[0], A[1], A[0] + (i ? 70 : -70), A[1] - 34, [a, b], true); });
    };
  }

  /* ---------- run ---------- */
  const scenes = [];
  document.querySelectorAll('canvas[data-wire]').forEach(c => {
    const make = c.dataset.wire === 'orbits' ? orbits : c.dataset.wire === 'room' ? room : null;
    if (make) scenes.push({ c, draw: make(c), vis: true });
  });
  const tilts = [...document.querySelectorAll('[data-tilt]')];
  const bar = document.createElement('div'); bar.className = 'scrollline'; bar.setAttribute('aria-hidden', 'true');
  if (!still) document.body.appendChild(bar);
  if ('IntersectionObserver' in window){
    const io = new IntersectionObserver(es => es.forEach(e => { const s = scenes.find(x => x.c === e.target); if (s) s.vis = e.isIntersecting; }), { rootMargin: '120px' });
    scenes.forEach(s => io.observe(s.c));
  }
  function tick(now){
    scenes.forEach(s => { if (s.vis) s.draw(now); });
    if (!still){
      const max = Math.max(1, document.documentElement.scrollHeight - innerHeight);
      bar.style.transform = `scaleX(${scrollY / max})`;
      tilts.forEach(el => {
        const p = progress(el), t = ease(clamp((p - .05) / .4, 0, 1)), i = +(el.dataset.tilt || 0);
        el.style.transform = `perspective(1100px) rotateX(${(1 - t) * 28}deg) rotateY(${(1 - t) * (i % 2 ? 10 : -10) + (p - .5) * 6}deg) translate3d(0, ${(1 - t) * 40}px, 0)`;
        el.style.opacity = String(.25 + t * .75);
      });
      requestAnimationFrame(tick);
    }
  }
  if (still){ scenes.forEach(s => s.draw(0)); addEventListener('resize', () => scenes.forEach(s => s.draw(0))); }
  else requestAnimationFrame(tick);
})();

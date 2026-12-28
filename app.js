(function(){
'use strict';
var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- always-on Spire motion canvas: hearth embers, arcane motes, mist wisps ---------- */
var cv = document.getElementById('embers');
if (cv && !reduce && cv.getContext) {
  var cx = cv.getContext('2d'), W = 0, H = 0, E = [], M = [], F = [];
  var mobile = window.innerWidth < 700;
  var dpr = Math.min(mobile ? 2 : 1.5, window.devicePixelRatio || 1);
  function size(){ W = window.innerWidth; H = window.innerHeight; cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); cx.setTransform(dpr,0,0,dpr,0,0); }
  size(); window.addEventListener('resize', function(){ mobile = window.innerWidth < 700; size(); });
  var NE = mobile ? 30 : 64, NM = mobile ? 22 : 44, NF = mobile ? 4 : 6;
  var MOTE_HUES = [190, 46, 140, 278, 28];
  function spawnE(p, init){
    p.x = Math.random() * W; p.y = init ? Math.random() * H : H + 16;
    p.r = (mobile ? 1.4 : 1.2) + Math.random() * 2.2;
    p.vy = -(Math.random() * 0.6 + 0.35); p.vx = (Math.random() - 0.5) * 0.3;
    p.life = Math.random() * 0.4 + 0.6; p.hue = 16 + Math.random() * 24; p.ph = Math.random() * 6.28; return p;
  }
  function spawnM(p, init){
    p.x = Math.random() * W; p.y = init ? Math.random() * H : (Math.random() < 0.5 ? H + 10 : -10);
    p.r = 1.1 + Math.random() * 1.8;
    p.vy = (Math.random() - 0.5) * 0.5; p.vx = (Math.random() - 0.5) * 0.45;
    p.hue = MOTE_HUES[Math.floor(Math.random() * MOTE_HUES.length)]; p.ph = Math.random() * 6.28; p.sp = 0.02 + Math.random() * 0.03; return p;
  }
  function spawnF(p, i){
    p.x = Math.random() * W; p.y = H * (0.12 + 0.8 * ((i + Math.random()) / NF));
    p.rx = (mobile ? 90 : 170) + Math.random() * 120; p.ry = p.rx * (0.22 + Math.random() * 0.12);
    p.vx = (Math.random() < 0.5 ? -1 : 1) * (0.18 + Math.random() * 0.22);
    p.a = 0.07 + Math.random() * 0.06; p.hue = [200, 270, 40, 150][i % 4]; p.ph = Math.random() * 6.28; return p;
  }
  for (var i = 0; i < NE; i++) E.push(spawnE({}, true));
  for (var j = 0; j < NM; j++) M.push(spawnM({}, true));
  for (var k = 0; k < NF; k++) F.push(spawnF({}, k));
  var running = true, last = 0;
  document.addEventListener('visibilitychange', function(){ running = document.visibilityState === 'visible'; if (running) requestAnimationFrame(tick); });
  function tick(t){
    if (!running) return;
    requestAnimationFrame(tick);
    if (t - last < 14) return;
    last = t;
    cx.clearRect(0, 0, W, H);
    /* mist wisps */
    cx.globalCompositeOperation = 'screen';
    for (var f = 0; f < F.length; f++) {
      var w = F[f]; w.ph += 0.006; w.x += w.vx; w.y += Math.sin(w.ph) * 0.12;
      if (w.vx > 0 && w.x - w.rx > W) w.x = -w.rx; else if (w.vx < 0 && w.x + w.rx < 0) w.x = W + w.rx;
      cx.save(); cx.translate(w.x, w.y); cx.scale(1, w.ry / w.rx);
      var mg = cx.createRadialGradient(0, 0, 0, 0, 0, w.rx);
      var wa = w.a * (0.75 + 0.25 * Math.sin(w.ph * 2));
      mg.addColorStop(0, 'hsla(' + w.hue + ',70%,78%,' + wa.toFixed(3) + ')');
      mg.addColorStop(0.55, 'hsla(' + w.hue + ',60%,70%,' + (wa * 0.45).toFixed(3) + ')');
      mg.addColorStop(1, 'hsla(' + w.hue + ',60%,70%,0)');
      cx.fillStyle = mg; cx.beginPath(); cx.arc(0, 0, w.rx, 0, 6.283); cx.fill(); cx.restore();
    }
    cx.globalCompositeOperation = 'lighter';
    /* arcane motes */
    for (var m = 0; m < M.length; m++) {
      var q = M[m]; q.ph += q.sp; q.x += q.vx + Math.sin(q.ph) * 0.3; q.y += q.vy + Math.cos(q.ph * 0.7) * 0.2;
      if (q.y < -12) q.y = H + 10; else if (q.y > H + 12) q.y = -10;
      if (q.x < -12) q.x = W + 10; else if (q.x > W + 12) q.x = -10;
      var tw = 0.35 + 0.65 * Math.abs(Math.sin(q.ph * 1.3));
      var R = q.r * 5;
      var g2 = cx.createRadialGradient(q.x, q.y, 0, q.x, q.y, R);
      g2.addColorStop(0, 'hsla(' + q.hue + ',100%,86%,' + (tw * 0.95).toFixed(3) + ')');
      g2.addColorStop(0.3, 'hsla(' + q.hue + ',100%,66%,' + (tw * 0.45).toFixed(3) + ')');
      g2.addColorStop(1, 'hsla(' + q.hue + ',100%,60%,0)');
      cx.fillStyle = g2; cx.beginPath(); cx.arc(q.x, q.y, R, 0, 6.283); cx.fill();
    }
    /* hearth embers */
    for (var e = 0; e < E.length; e++) {
      var p = E[e]; p.ph += 0.028; p.x += p.vx + Math.sin(p.ph) * 0.26; p.y += p.vy;
      if (p.y < -16) spawnE(p, false);
      var al = p.life * (0.62 + 0.34 * Math.sin(p.ph * 1.7));
      var RE = p.r * 4.4;
      var g = cx.createRadialGradient(p.x, p.y, 0, p.x, p.y, RE);
      g.addColorStop(0, 'hsla(' + p.hue + ',100%,70%,' + Math.min(1, al * 1.15).toFixed(3) + ')');
      g.addColorStop(0.35, 'hsla(' + p.hue + ',100%,56%,' + (al * 0.55).toFixed(3) + ')');
      g.addColorStop(1, 'hsla(' + p.hue + ',100%,52%,0)');
      cx.fillStyle = g; cx.beginPath(); cx.arc(p.x, p.y, RE, 0, 6.283); cx.fill();
      cx.fillStyle = 'hsla(' + (p.hue + 12) + ',100%,84%,' + Math.min(1, al + 0.1).toFixed(3) + ')';
      cx.beginPath(); cx.arc(p.x, p.y, p.r * 0.55, 0, 6.283); cx.fill();
    }
    cx.globalCompositeOperation = 'source-over';
  }
  requestAnimationFrame(tick);
}

/* ---------- staggered always-on foil sweeps on showcase cards ---------- */
function tagCards(){
  document.querySelectorAll('#card-grid .tcard').forEach(function(t, i){
    t.style.setProperty('--sd', (-i * 0.75).toFixed(2) + 's');
    var label = (t.getAttribute('aria-label') || '').toLowerCase();
    var tag = t.querySelector('.tag'); var tx = tag ? tag.textContent.toLowerCase() : '';
    var fx = 'std';
    if (tx.indexOf('rainbow') > -1) fx = 'holo';
    else if (tx.indexOf('legendary') > -1) fx = 'legend';
    else if (tx.indexOf('hyper beam') > -1) fx = 'hyper';
    else if (tx.indexOf('relic') > -1) fx = 'relic';
    else if (tx.indexOf('24k') > -1) fx = 'gold';
    t.classList.add('fx-' + fx);
    if (!t.querySelector('.sweep')) { var s = document.createElement('span'); s.className = 'sweep'; s.setAttribute('aria-hidden', 'true'); t.appendChild(s); }
  });
}
tagCards();
var ci = document.getElementById('card-inspector');
if (ci && !ci.querySelector('.ci-sweep')) { var cs = document.createElement('span'); cs.className = 'ci-sweep'; cs.setAttribute('aria-hidden', 'true'); var ca = ci.querySelector('.ci-art'); if (ca) ca.appendChild(cs); }

/* ---------- stat count-ups ---------- */
function parseStat(txt){
  var m = txt.match(/^([^\d]*)([\d][\d,.]*)(.*)$/);
  if (!m) return null;
  var num = m[2], dec = (num.split('.')[1] || '').length, commas = num.indexOf(',') > -1;
  return { pre: m[1], val: parseFloat(num.replace(/,/g, '')), post: m[3], dec: dec, commas: commas };
}
function fmt(n, s){
  var v = n.toFixed(s.dec);
  if (s.commas) { var parts = v.split('.'); parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ','); v = parts.join('.'); }
  return s.pre + v + s.post;
}
function countUp(el){
  if (el.__done) return; el.__done = true;
  var s = el.__stat, t0 = performance.now(), dur = 1500;
  (function step(t){
    var k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 3);
    el.textContent = fmt(s.val * e, s);
    if (k < 1) requestAnimationFrame(step); else el.textContent = el.__final;
  })(t0);
}
if (!reduce && 'IntersectionObserver' in window) {
  var counters = [];
  document.querySelectorAll('.hero-stats b, .stat-grid .stat b').forEach(function(el){
    var txt = el.textContent.trim();
    if (/ to /.test(txt)) return;
    var s = parseStat(txt); if (!s) return;
    el.__stat = s; el.__final = txt; counters.push(el);
  });
  var cio = new IntersectionObserver(function(ents){ ents.forEach(function(en){ if (en.isIntersecting) { countUp(en.target); cio.unobserve(en.target); } }); }, {threshold:0.4});
  counters.forEach(function(el){ cio.observe(el); });
  setTimeout(function(){ counters.forEach(function(el){ if (!el.__done && el.getBoundingClientRect().top < window.innerHeight) countUp(el); }); }, 2600);
}
})();

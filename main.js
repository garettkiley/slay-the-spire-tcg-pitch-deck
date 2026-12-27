(function(){
'use strict';
var D = window.STS_DATA || {cards:[],ladder:[],phases:[]};
var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* nav + progress */
var tog = document.getElementById('nav-toggle'), mnav = document.getElementById('mobile-nav');
if (tog) tog.addEventListener('click', function(){ var o = mnav.classList.toggle('open'); tog.setAttribute('aria-expanded', o ? 'true' : 'false'); });
if (mnav) mnav.addEventListener('click', function(e){ if (e.target.tagName === 'A') { mnav.classList.remove('open'); tog.setAttribute('aria-expanded','false'); } });
var prog = document.getElementById('progress');
function onScroll(){ var h = document.documentElement; var p = h.scrollTop / Math.max(1, h.scrollHeight - h.clientHeight); if (prog) prog.style.width = (p * 100).toFixed(2) + '%'; }
window.addEventListener('scroll', onScroll, {passive:true}); onScroll();

/* scroll reveals */
function bindReveal(root){
  var els = (root || document).querySelectorAll('.rv:not(.in)');
  if (!('IntersectionObserver' in window)) { els.forEach(function(e){ e.classList.add('in'); }); return; }
  var io = new IntersectionObserver(function(ents){ ents.forEach(function(en){ if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } }); }, {rootMargin:'0px 0px -8% 0px', threshold:0.08});
  els.forEach(function(e){ io.observe(e); });
}

/* ember + mist particles: moved to app.js (v2 always-on Spire motion canvas) */

/* cards: grid, tilt, inspector */
var grid = document.getElementById('card-grid');
var insp = { img:'ci-img', tier:'ci-tier', rarity:'ci-rarity', name:'ci-name', role:'ci-role', cost:'ci-cost', left:'ci-left', right:'ci-right', tt:'ci-trig-t', tp:'ci-trig-p', lore:'ci-lore' };
Object.keys(insp).forEach(function(k){ insp[k] = document.getElementById(insp[k]); });
function show(c, el){
  if (!c) return;
  insp.img.src = 'assets/cards/' + c.slug + '.jpg'; insp.img.alt = c.name + ' card';
  insp.tier.textContent = c.tier; insp.rarity.textContent = c.rarity; insp.name.textContent = c.name; insp.role.textContent = c.role;
  insp.cost.textContent = c.cost; insp.left.textContent = c.left; insp.right.textContent = c.right;
  insp.tt.textContent = c.trigTitle; insp.tp.textContent = c.text; insp.lore.textContent = c.lore;
  grid.querySelectorAll('.tcard').forEach(function(t){ t.classList.toggle('active', t === el); });
}
if (grid) {
  D.cards.forEach(function(c, i){
    var t = document.createElement('div');
    var GC = {'Standard':'#cdbfa5','Rainbow Holo Foil':'#9fe3ff','Borderless Full Art':'#e2b04f','Chase':'#ffdf96'}; t.className = 'tcard rv' + (c.group === 'Chase' ? ' chase' : ''); t.style.setProperty('--tc', GC[c.group] || '#e2b04f'); t.style.setProperty('--d', i % 4); t.tabIndex = 0; t.setAttribute('role','button'); t.setAttribute('aria-label', 'Inspect ' + c.name);
    t.innerHTML = '<img src="assets/cards/web/' + c.slug + '.webp" alt="' + c.name + ' sample card" loading="lazy" width="600" height="800"><span class="glare"></span><span class="tag">' + (c.group === 'Chase' ? 'Chase · ' : '') + c.tier.split(' · ')[1].replace('Serialized 001/100 24K Gold Full Art','24K Gold 001/100').replace('Prismatic Relic Etched','Relic Etched').replace('Upgraded+ Emerald Chase','Emerald+') + '</span>';
    t.addEventListener('click', function(){ show(c, t); if (window.innerWidth < 900) document.getElementById('card-inspector').scrollIntoView({behavior: reduce ? 'auto' : 'smooth', block:'start'}); });
    t.addEventListener('keydown', function(e){ if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); show(c, t); } });
    t.addEventListener('pointermove', function(e){
      var r = t.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      t.classList.add('tilting');
      t.style.transform = 'rotateY(' + ((x - 0.5) * 18).toFixed(2) + 'deg) rotateX(' + ((0.5 - y) * 18).toFixed(2) + 'deg) translateZ(10px)';
      t.style.setProperty('--mx', (x * 100) + '%'); t.style.setProperty('--my', (y * 100) + '%');
      t.style.setProperty('--gx', (x * 100) + '%'); t.style.setProperty('--gy', (y * 100) + '%');
    });
    t.addEventListener('pointerleave', function(){ t.classList.remove('tilting'); t.style.transform = ''; });
    grid.appendChild(t);
  });
  var first = grid.querySelector('.tcard[aria-label="Inspect Time Eater"]') || grid.firstChild;
  show(D.cards.filter(function(c){ return c.slug === 'time-eater'; })[0] || D.cards[0], first);
}

/* rarity ladder */
var lad = document.getElementById('ladder'), lc = ['#cdbfa5','#9fe3ff','#e2b04f','#7dff8a','#d6a8ff','#ffdf96'];
if (lad) D.ladder.forEach(function(r, i){
  var d = document.createElement('div'); d.className = 'rung rv'; d.style.setProperty('--c', lc[i] || '#e2b04f'); d.style.setProperty('--d', i);
  d.innerHTML = '<small>' + r.tier.toUpperCase() + '</small><b>' + r.name + '</b><p>' + r.note + '</p>'; lad.appendChild(d);
});

/* gameplay explorer */
var ph = D.phases || [], cur = 0, auto = null, bc = {1:'#4f9a3a',2:'#c08a2e',3:'#7b5ad0',4:'#d94a3a'};
var $ = function(id){ return document.getElementById(id); };
var dots = $('b-dots');
if (dots) ph.forEach(function(p, i){ var b = document.createElement('button'); b.type = 'button'; b.setAttribute('aria-label', 'Step ' + p.step); b.addEventListener('click', function(){ stop(); go(i); }); dots.appendChild(b); });
document.querySelectorAll('#biome-track div').forEach(function(d){ d.style.setProperty('--bc', bc[d.getAttribute('data-b')]); });
function go(i){
  if (!ph.length) return; cur = (i + ph.length) % ph.length; var p = ph[cur];
  $('b-turn').textContent = p.turn; $('b-step').textContent = 'STEP ' + p.step + ' / 0' + ph.length;
  $('b-stam').textContent = p.energyLabel; $('b-hero').textContent = p.heroLabel; $('b-cap').textContent = p.cap;
  var pips = $('pips'); pips.innerHTML = ''; for (var k = 1; k <= 5; k++) { var e = document.createElement('i'); if (k <= p.energyPips) e.className = 'on'; pips.appendChild(e); }
  document.querySelectorAll('#biome-track div').forEach(function(d){ var b = +d.getAttribute('data-b'); d.classList.toggle('on', b <= p.actLevel); d.classList.toggle('cur', b === p.actLevel); });
  [['climber','z-climber'],['intent','z-intent'],['spire','z-spire']].forEach(function(z){ var el = $(z[1]), zd = p.zones[z[0]]; el.className = 'zone' + (zd.cls ? ' ' + zd.cls : ''); el.querySelector('p').textContent = zd.status; });
  dots.querySelectorAll('button').forEach(function(b, j){ b.classList.toggle('on', j === cur); });
}
function stop(){ if (auto) { clearInterval(auto); auto = null; } }
if ($('b-prev')) { $('b-prev').addEventListener('click', function(){ stop(); go(cur - 1); }); $('b-next').addEventListener('click', function(){ stop(); go(cur + 1); }); }
go(0);
if (!reduce && ph.length && 'IntersectionObserver' in window) {
  var bo = new IntersectionObserver(function(en){ en.forEach(function(x){ if (x.isIntersecting && !auto) auto = setInterval(function(){ go(cur + 1); }, 6500); else if (!x.isIntersecting) stop(); }); }, {threshold:0.35});
  bo.observe($('board'));
}

bindReveal();
})();

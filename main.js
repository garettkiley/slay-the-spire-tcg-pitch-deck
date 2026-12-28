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
  if (!c || !insp.img) return;
  insp.img.src = 'assets/cards-v19/' + c.slug + '.jpg?v=26'; insp.img.alt = c.name + ' card';
  insp.tier.textContent = c.tier; insp.rarity.textContent = c.rarity; insp.name.textContent = c.name; insp.role.textContent = c.role;
  insp.cost.textContent = c.cost; insp.left.textContent = c.left; insp.right.textContent = c.right;
  insp.tt.textContent = c.trigTitle; insp.tp.textContent = c.text; insp.lore.textContent = c.lore;
  grid.querySelectorAll('.tcard').forEach(function(t){ t.classList.toggle('active', t === el); });
}
if (grid) {
  D.cards.forEach(function(c, i){
    var t = document.createElement('div');
    var GC = {'Standard':'#cdbfa5','Rainbow Holo Foil':'#9fe3ff','Legendary':'#ff9a4a','Chase':'#ffdf96'}; t.className = 'tcard rv' + (c.group === 'Chase' ? ' chase' : ''); t.style.setProperty('--tc', GC[c.group] || '#e2b04f'); t.style.setProperty('--d', i % 4); t.setAttribute('aria-label', c.name + ' · ' + c.tier.split(' · ')[1]);
    var ALT = {'ironclad':'Iron Wall','silent':'Foglands Huntress'};
    var CAP = {
      whirlwind: 'Standard: the classic printed frame, with no foil or special finish.',
      silent: 'Rainbow Holo Foil: a rainbow shine shifts across the art and border.',
      ironclad: 'Legendary: a vivid fiery orange and crimson embossed frame with glowing ember facets.',
      merchant: 'Relic Etched Chase: deep engraved silver relic patterns cover the frame and the dark background around the Merchant.',
      defect: 'Hyper Beam Chase: radiating cyan and white beams over prismatic foil.',
      'time-eater': '24K Gold: the whole card is bright metallic gold, with a large 001/100 serial.'
    };
    t.innerHTML = '<img src="assets/cards-v19/' + c.slug + '.webp?v=26" alt="' + c.name + ' sample card" loading="lazy" width="750" height="1050"><span class="glare"></span>' + '<span class="tag">' + c.tier.split(' · ')[1].replace('Serialized 001/100 24K Gold Full Art','24K Gold 001/100').replace('Prismatic Relic Etched','Relic Etched') + '</span>' + (CAP[c.slug] ? '<span class="finish-cap">' + CAP[c.slug] + '</span>' : '');
    /* v16: no Alt Art badge; tapping or clicking a card with an alternate art flips it */
    function flip(){ var on = t.getAttribute('aria-pressed') !== 'true'; t.setAttribute('aria-pressed', on ? 'true' : 'false'); t.classList.toggle('alt-on', on);
      var im = t.querySelector('img'); im.classList.remove('swap-in'); void im.offsetWidth; im.src = 'assets/cards-v19/' + c.slug + (on ? '-alt' : '') + '.webp?v=26'; im.classList.add('swap-in');
      im.alt = c.name + (on ? ' alternate art (' + ALT[c.slug] + ')' : '') + ' sample card'; }
    if (ALT[c.slug]) { t.classList.add('has-alt'); t.setAttribute('role', 'button'); t.setAttribute('tabindex', '0'); t.setAttribute('aria-pressed', 'false'); t.setAttribute('aria-label', c.name + ' · ' + c.tier.split(' · ')[1] + '. Tap to flip to alternate art: ' + ALT[c.slug]); t.title = 'Tap to flip to alternate art'; }
    t.addEventListener('click', function(){ if (ALT[c.slug]) flip(); show(c, t); });
    t.addEventListener('keydown', function(e){ if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); if (ALT[c.slug]) flip(); show(c, t); } });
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

bindReveal();
})();

'use strict';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const finePointer = window.matchMedia('(pointer: fine)').matches;
const year = $('#year'); if (year) year.textContent = new Date().getFullYear();

// Entrance loader: short and never blocks access to the page.
window.addEventListener('load', () => setTimeout(() => $('.loader')?.classList.add('done'), 450));

// Reveal sections with staggered timing. Content remains visible if IO is unavailable.
if ('IntersectionObserver' in window) {
  const revealObserver = new IntersectionObserver(entries => entries.forEach(entry => {
    if (entry.isIntersecting) { entry.target.classList.add('visible'); revealObserver.unobserve(entry.target); }
  }), { threshold: .12 });
  $$('.section-heading, .work-row, .concept-note, .about-left, .about-copy, .service-row, .toolkit, .playground-copy, .playground-stage, .contact-section h2, .contact-bottom').forEach((el, i) => {
    el.classList.add('reveal'); el.style.setProperty('--reveal-delay', `${(i % 4) * 75}ms`); revealObserver.observe(el);
  });
} else { $$('.reveal').forEach(el => el.classList.add('visible')); }

// Mobile navigation.
const menuButton = $('.menu-button'), mobileMenu = $('.mobile-menu');
function closeMenu() {
  menuButton?.setAttribute('aria-expanded', 'false'); mobileMenu?.classList.remove('open');
  mobileMenu?.setAttribute('aria-hidden', 'true'); document.body.classList.remove('menu-open');
}
menuButton?.addEventListener('click', () => {
  const open = menuButton.getAttribute('aria-expanded') !== 'true';
  menuButton.setAttribute('aria-expanded', String(open)); mobileMenu?.classList.toggle('open', open);
  mobileMenu?.setAttribute('aria-hidden', String(!open)); document.body.classList.toggle('menu-open', open);
});
$$('.mobile-menu a').forEach(a => a.addEventListener('click', closeMenu));
window.addEventListener('resize', () => { if (innerWidth > 650) closeMenu(); }, { passive: true });

// Custom cursor: native cursor is hidden only after JS has successfully enabled it.
const cursor = $('.cursor');
if (finePointer && cursor) {
  document.documentElement.classList.add('has-custom-cursor');
  let cx = innerWidth / 2, cy = innerHeight / 2, tx = cx, ty = cy, cursorFrame;
  const move = e => { tx = e.clientX; ty = e.clientY; cursor.classList.add('visible'); };
  function follow() {
    cx += (tx - cx) * .22; cy += (ty - cy) * .22;
    cursor.style.transform = `translate3d(${cx}px,${cy}px,0) translate(-50%,-50%)`;
    cursorFrame = requestAnimationFrame(follow);
  }
  window.addEventListener('pointermove', move, { passive: true });
  document.addEventListener('pointerover', e => {
    const target = e.target.closest('a, button, input, [role="button"]');
    cursor.classList.toggle('hover', !!target);
    const label = target?.dataset.cursor || (target?.matches('[data-project]') ? 'VIEW' : '');
    cursor.dataset.label = label; const labelNode = cursor.querySelector('b'); if (labelNode) labelNode.textContent = label;
  });
  document.addEventListener('pointerout', e => { if (!e.relatedTarget) cursor.classList.remove('visible'); });
  document.addEventListener('mouseleave', () => cursor.classList.remove('visible'));
  follow(); window.addEventListener('pagehide', () => cancelAnimationFrame(cursorFrame), { once: true });
}

// Honest project case studies: all current examples are explicitly concepts.
const projects = {
  north: { title: 'North Studio', kicker: 'SHOPIFY / LIFESTYLE STOREFRONT', description: 'A calm ecommerce direction for a modern lifestyle label. This concept explores a clear product hierarchy, restrained typography, and a simple path from discovering a product to adding it to a bag.', tags: ['Shopify concept', 'Ecommerce UX', 'Responsive layout'], art: 'north' },
  hayat: { title: 'Hayat & Company', kicker: 'WORDPRESS / BRAND WEBSITE', description: 'An editorial-style website direction for a home and lifestyle brand. Warm visual language, considered typography, and a content structure designed to make the brand feel welcoming and distinctive.', tags: ['WordPress concept', 'Elementor direction', 'Brand presentation'], art: 'hayat' },
  poshaq: { title: 'POSHAQ', kicker: 'SHOPIFY / FASHION ECOMMERCE', description: 'A visual direction for a contemporary fashion storefront. The concept uses strong type, a campaign-led homepage, and a focused seasonal collection presentation.', tags: ['Shopify concept', 'Fashion ecommerce', 'Art direction'], art: 'poshaq' }
};
const modal = $('#project-modal'), modalPreview = $('#modal-preview');
const artMarkup = {
  north: '<div class="work-preview preview-north"><span class="preview-nav">NORTH STUDIO <i>SHOP&nbsp;&nbsp; ABOUT&nbsp;&nbsp; JOURNAL</i></span><span class="preview-heading">Less,<br><i>but better.</i></span><span class="preview-bottle"></span><span class="preview-foot">OBJECTS FOR SLOW LIVING ↗</span></div>',
  hayat: '<div class="work-preview preview-hayat"><span class="hayat-brand">HAYAT <i>&amp; COMPANY</i></span><span class="hayat-heading">Make room<br>for <i>beautiful.</i></span><span class="hayat-shape"></span><span class="hayat-foot">THE ART OF LIVING ↗</span></div>',
  poshaq: '<div class="work-preview preview-poshaq"><span class="poshaq-nav">POSHAQ <i>NEW SEASON / 26</i></span><span class="poshaq-heading">FORM<br><i>follows</i><br>feeling.</span><span class="poshaq-disc"></span><span class="poshaq-foot">A STUDY IN MODERN ELEGANCE ↗</span></div>'
};
let lastFocused = null;
function openProject(key) {
  const p = projects[key]; if (!p || !modal) return;
  lastFocused = document.activeElement; $('#modal-kicker').textContent = p.kicker;
  $('#modal-title').textContent = p.title; $('#modal-description').textContent = p.description;
  modalPreview.innerHTML = artMarkup[p.art]; $('#modal-tags').innerHTML = p.tags.map(t => `<span>${t}</span>`).join('');
  modal.classList.add('open'); modal.setAttribute('aria-hidden', 'false'); document.body.style.overflow = 'hidden'; $('.modal-close')?.focus();
}
function closeProject() {
  if (!modal?.classList.contains('open')) return;
  modal.classList.remove('open'); modal.setAttribute('aria-hidden', 'true'); document.body.style.overflow = ''; lastFocused?.focus();
}
$$('[data-project]').forEach(b => b.addEventListener('click', () => openProject(b.dataset.project)));
$$('[data-close]').forEach(b => b.addEventListener('click', closeProject));
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') { closeProject(); closeMenu(); }
  if (e.key === 'Tab' && modal?.classList.contains('open')) {
    const f = $$('button, a, input, [tabindex]:not([tabindex="-1"])', modal).filter(x => !x.disabled);
    if (f.length && e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f.at(-1).focus(); }
    else if (f.length && !e.shiftKey && document.activeElement === f.at(-1)) { e.preventDefault(); f[0].focus(); }
  }
});

// HERO PARTICLE VORTEX. A real canvas simulation: mouse force, press/hold gravity,
// release shockwaves, click ripples, and scroll-reactive drift. It stays animated
// even when reduced-motion is requested, but runs a calmer, non-reactive field.
(() => {
  const canvas = $('#particle-field'), ctx = canvas?.getContext('2d', { alpha: true });
  if (!canvas || !ctx) return;
  let w = 0, h = 0, dpr = 1, particles = [], raf = 0, last = 0, scrollY = window.scrollY;
  const pointer = { x: -1000, y: -1000, down: false, inside: false };
  const waves = [], rand = (a, b) => Math.random() * (b - a) + a;
  const mobile = matchMedia('(max-width: 700px)').matches;
  const count = mobile ? 430 : 920;
  let center = { x: innerWidth * .72, y: innerHeight * .53 };
  function getCenter() {
    const art = $('.hero-art');
    if (art) { const r = art.getBoundingClientRect(); center = { x: r.left + r.width / 2, y: r.top + r.height / 2 }; }
  }
  function makeParticle(i) {
    const angle = rand(0, Math.PI * 2), radius = Math.sqrt(Math.random()) * Math.min(w, h) * (mobile ? .39 : .34);
    const arm = (i % 5) * Math.PI * 2 / 5;
    const a = angle + arm * .14;
    return { x: center.x + Math.cos(a) * radius, y: center.y + Math.sin(a) * radius * .78,
      ox: Math.cos(a) * radius, oy: Math.sin(a) * radius * .78,
      angle: a, radius, speed: rand(.00012, .00052) * (Math.random() > .5 ? 1 : -1),
      size: rand(.55, 1.8), alpha: rand(.24, .85), phase: rand(0, 6.28), hue: rand(72, 92), vx: 0, vy: 0 };
  }
  function resize() {
    dpr = Math.min(devicePixelRatio || 1, mobile ? 1.35 : 1.7); w = innerWidth; h = innerHeight;
    canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
    canvas.style.width = `${w}px`; canvas.style.height = `${h}px`; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    getCenter(); particles = Array.from({ length: count }, (_, i) => makeParticle(i));
  }
  function addWave(x, y, power = 1) { waves.push({ x, y, radius: 4, alpha: .9, power }); if (waves.length > 9) waves.shift(); }
  window.addEventListener('resize', resize, { passive: true });
  window.addEventListener('scroll', () => { scrollY = window.scrollY; getCenter(); }, { passive: true });
  window.addEventListener('pointermove', e => { pointer.x = e.clientX; pointer.y = e.clientY; pointer.inside = true; }, { passive: true });
  window.addEventListener('pointerdown', e => { pointer.down = true; pointer.x = e.clientX; pointer.y = e.clientY; pointer.inside = true; addWave(e.clientX, e.clientY, 1.25); }, { passive: true });
  window.addEventListener('pointerup', e => { if (pointer.down) addWave(e.clientX, e.clientY, 1.8); pointer.down = false; }, { passive: true });
  window.addEventListener('pointercancel', () => { pointer.down = false; });
  window.addEventListener('blur', () => { pointer.down = false; pointer.inside = false; });
  resize();
  function frame(now) {
    raf = requestAnimationFrame(frame);
    if (now - last < (mobile ? 28 : 20)) return; last = now;
    ctx.clearRect(0, 0, w, h);
    const heroFade = Math.max(0, Math.min(1, 1 - Math.max(0, scrollY - h * .15) / (h * .9)));
    const calm = reduceMotion ? .25 : 1;
    const cx = center.x, cy = center.y;
    // Soft atmospheric glow behind the particle spiral.
    const glow = ctx.createRadialGradient(cx, cy, 0, cx, cy, Math.min(w, h) * .46);
    glow.addColorStop(0, `rgba(130,180,70,${.10 * heroFade})`); glow.addColorStop(.45, `rgba(75,110,45,${.045 * heroFade})`); glow.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = glow; ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      p.angle += p.speed * (reduceMotion ? .3 : 1);
      const spiral = 1 + Math.sin(now * .00045 + p.phase) * .018;
      const targetX = cx + Math.cos(p.angle) * p.radius * spiral;
      const targetY = cy + Math.sin(p.angle) * p.radius * .78 * spiral;
      p.vx += (targetX - p.x) * .006; p.vy += (targetY - p.y) * .006;
      if (!reduceMotion && pointer.inside) {
        const dx = p.x - pointer.x, dy = p.y - pointer.y, d = Math.hypot(dx, dy) || 1;
        if (d < 190) { const f = (1 - d / 190) * (pointer.down ? -.34 : .19); p.vx += dx / d * f; p.vy += dy / d * f; }
      }
      for (const wave of waves) {
        const dx = p.x - wave.x, dy = p.y - wave.y, d = Math.hypot(dx, dy) || 1, ring = Math.abs(d - wave.radius);
        if (ring < 34) { const f = (1 - ring / 34) * wave.power * .72; p.vx += dx / d * f; p.vy += dy / d * f; }
      }
      p.vx *= .91; p.vy *= .91; p.x += p.vx * calm; p.y += p.vy * calm;
      const alpha = p.alpha * heroFade * (.75 + Math.sin(now * .0014 + p.phase) * .25);
      if (alpha > .015) {
        ctx.beginPath(); ctx.fillStyle = `hsla(${p.hue},85%,72%,${alpha})`; ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2); ctx.fill();
      }
      // Nearby particles form delicate strands; keep the connection budget low.
      if (i % 2 === 0 && heroFade > .15) {
        for (let j = i + 1; j < Math.min(i + 10, particles.length); j++) {
          const q = particles[j], d = Math.hypot(p.x - q.x, p.y - q.y);
          if (d < 36) { ctx.strokeStyle = `rgba(190,230,130,${(1 - d / 36) * .12 * heroFade})`; ctx.lineWidth = .45; ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y); ctx.stroke(); }
        }
      }
    }
    for (let i = waves.length - 1; i >= 0; i--) { const wave = waves[i]; wave.radius += 4.4; wave.alpha *= .965; if (wave.alpha < .025 || wave.radius > Math.max(w, h)) waves.splice(i, 1); else { ctx.beginPath(); ctx.strokeStyle = `rgba(213,255,107,${wave.alpha * heroFade})`; ctx.lineWidth = 1; ctx.arc(wave.x, wave.y, wave.radius, 0, Math.PI * 2); ctx.stroke(); } }
  }
  raf = requestAnimationFrame(frame); window.addEventListener('pagehide', () => cancelAnimationFrame(raf), { once: true });
})();

// Word playground: hundreds of points morph into the visitor's word.
(() => {
  const canvas = $('#word-canvas'), input = $('#word-input'), form = $('#word-form'), ctx = canvas?.getContext('2d');
  if (!canvas || !ctx) return;
  let w = 0, h = 0, dots = [], raf = 0; const rand = (a, b) => Math.random() * (b - a) + a;
  function shape(value, immediate = false) {
    const text = (value || 'DREAM').trim().slice(0, 14).toUpperCase(), off = document.createElement('canvas'), oc = off.getContext('2d');
    off.width = Math.max(1, Math.floor(w)); off.height = Math.max(1, Math.floor(h));
    let fs = Math.min(h * .42, w / Math.max(text.length, 3) * 1.35); oc.font = `800 ${fs}px Manrope, Arial`;
    while (oc.measureText(text).width > w * .82 && fs > 14) { fs -= 2; oc.font = `800 ${fs}px Manrope, Arial`; }
    oc.textAlign = 'center'; oc.textBaseline = 'middle'; oc.fillStyle = '#fff'; oc.fillText(text, w / 2, h / 2);
    const data = oc.getImageData(0, 0, off.width, off.height).data, targets = [], step = w < 400 ? 5 : 6;
    for (let y = 0; y < off.height; y += step) for (let x = 0; x < off.width; x += step) if (data[(y * off.width + x) * 4 + 3] > 100) targets.push({ x, y });
    const cap = w < 400 ? 850 : 1300, sampled = targets.length > cap ? Array.from({ length: cap }, (_, i) => targets[Math.floor(i * targets.length / cap)]) : targets;
    const old = dots; dots = sampled.map((t, i) => old[i] ? { ...old[i], tx: t.x, ty: t.y } : { x: rand(0, w), y: rand(0, h), tx: t.x, ty: t.y, vx: 0, vy: 0, size: rand(.7, 1.5), phase: rand(0, 6.28) });
    if (immediate) dots.forEach(d => { d.x = d.tx; d.y = d.ty; });
  }
  function resize() { const r = canvas.getBoundingClientRect(), dpr = Math.min(devicePixelRatio || 1, 1.5); w = r.width; h = r.height; canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr); ctx.setTransform(dpr, 0, 0, dpr, 0, 0); shape(input?.value || 'DREAM', true); }
  function draw() { ctx.clearRect(0, 0, w, h); const t = performance.now() * .001; for (const d of dots) { d.vx += (d.tx - d.x) * .018; d.vy += (d.ty - d.y) * .018; d.vx *= .82; d.vy *= .82; d.x += d.vx; d.y += d.vy; const a = .65 + Math.sin(t * 2 + d.phase) * .25; ctx.fillStyle = `rgba(213,255,107,${a})`; ctx.fillRect(d.x, d.y, d.size, d.size); } raf = requestAnimationFrame(draw); }
  form?.addEventListener('submit', e => { e.preventDefault(); const clean = (input.value || '').replace(/[^a-z0-9 .!?_-]/gi, '').trim().slice(0, 14); input.value = clean || 'DREAM'; shape(input.value); });
  input?.addEventListener('input', () => { clearTimeout(input._shapeTimer); input._shapeTimer = setTimeout(() => shape(input.value), 160); });
  window.addEventListener('resize', resize, { passive: true }); if ('ResizeObserver' in window) new ResizeObserver(resize).observe(canvas);
  resize(); draw(); window.addEventListener('pagehide', () => cancelAnimationFrame(raf), { once: true });
})();

// Scroll progress + magnetic CTA microinteraction.
const progress = document.createElement('div'); progress.className = 'scroll-progress'; document.body.append(progress);
let scrollTick = false;
window.addEventListener('scroll', () => { if (scrollTick) return; scrollTick = true; requestAnimationFrame(() => { const max = document.documentElement.scrollHeight - innerHeight; progress.style.transform = `scaleX(${max > 0 ? scrollY / max : 0})`; scrollTick = false; }); }, { passive: true });
if (finePointer && !reduceMotion) $$('.contact-link, .nav-contact').forEach(el => {
  el.addEventListener('pointermove', e => { const r = el.getBoundingClientRect(); el.style.setProperty('--mx', `${(e.clientX - r.left - r.width / 2) * .12}px`); el.style.setProperty('--my', `${(e.clientY - r.top - r.height / 2) * .18}px`); });
  el.addEventListener('pointerleave', () => { el.style.setProperty('--mx', '0px'); el.style.setProperty('--my', '0px'); });
});

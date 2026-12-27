'use strict';

const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const finePointer = window.matchMedia('(pointer: fine)').matches;

// Loader and current year.
window.addEventListener('load', () => window.setTimeout(() => $('.loader')?.classList.add('done'), 500));
$('#year').textContent = new Date().getFullYear();

// Reveal content as it enters the viewport.
if ('IntersectionObserver' in window && !reduceMotion) {
  const revealObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.13 });
  $$('.section-heading, .work-row, .concept-note, .about-left, .about-copy, .service-row, .toolkit, .playground-copy, .playground-stage, .contact-section h2, .contact-bottom').forEach(el => {
    el.classList.add('reveal');
    revealObserver.observe(el);
  });
}

// Mobile navigation.
const menuButton = $('.menu-button');
const mobileMenu = $('.mobile-menu');
function closeMenu() {
  menuButton?.setAttribute('aria-expanded', 'false');
  mobileMenu?.classList.remove('open');
  mobileMenu?.setAttribute('aria-hidden', 'true');
  document.body.classList.remove('menu-open');
}
menuButton?.addEventListener('click', () => {
  const open = menuButton.getAttribute('aria-expanded') !== 'true';
  menuButton.setAttribute('aria-expanded', String(open));
  mobileMenu.classList.toggle('open', open);
  mobileMenu.setAttribute('aria-hidden', String(!open));
  document.body.classList.toggle('menu-open', open);
});
$$('.mobile-menu a').forEach(link => link.addEventListener('click', closeMenu));
window.addEventListener('resize', () => { if (innerWidth > 650) closeMenu(); }, { passive: true });

// Custom cursor on devices with a precise pointer.
const cursor = $('.cursor');
if (finePointer && cursor && !reduceMotion) {
  window.addEventListener('pointermove', event => {
    cursor.style.left = `${event.clientX}px`;
    cursor.style.top = `${event.clientY}px`;
    cursor.classList.add('visible');
  }, { passive: true });
  document.addEventListener('pointerover', event => { const target = event.target.closest('a, button, input'); cursor.classList.toggle('hover', Boolean(target)); cursor.dataset.label = target?.matches('[data-project]') ? 'VIEW' : target?.matches('.contact-link') ? 'EMAIL' : 'OPEN'; });
  document.addEventListener('pointerleave', () => cursor.classList.remove('visible'));
}


// Scroll progress, back-to-top control, and subtle project-card tilt.
(() => {
  const progress = $('.scroll-progress i');
  const topButton = $('.back-to-top');
  let ticking = false;
  function updateScrollUI() {
    const max = document.documentElement.scrollHeight - innerHeight;
    const ratio = max > 0 ? Math.min(1, Math.max(0, scrollY / max)) : 0;
    if (progress) progress.style.width = `${ratio * 100}%`;
    topButton?.classList.toggle('visible', scrollY > 520);
    ticking = false;
  }
  window.addEventListener('scroll', () => {
    if (!ticking) { requestAnimationFrame(updateScrollUI); ticking = true; }
  }, { passive: true });
  window.addEventListener('resize', updateScrollUI, { passive: true });
  updateScrollUI();
  topButton?.addEventListener('click', () => window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' }));

  if (!finePointer || reduceMotion || innerWidth <= 900) return;
  $$('.work-row').forEach(card => {
    card.addEventListener('pointermove', event => {
      const rect = card.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width - .5;
      const y = (event.clientY - rect.top) / rect.height - .5;
      card.style.transform = `perspective(900px) rotateX(${y * -2.2}deg) rotateY(${x * 2.8}deg) translateY(-2px)`;
    });
    card.addEventListener('pointerleave', () => { card.style.transform = ''; });
  });
})();

// Clickable project rows open honest concept case studies.
const projects = {
  north: {
    title: 'North Studio', kicker: 'SHOPIFY / LIFESTYLE STOREFRONT',
    description: 'A calm ecommerce direction for a modern lifestyle label. This concept explores a clear product hierarchy, restrained typography, and a simple path from discovering a product to adding it to a bag.',
    tags: ['Shopify concept', 'Ecommerce UX', 'Responsive layout'], art: 'north'
  },
  hayat: {
    title: 'Hayat & Company', kicker: 'WORDPRESS / BRAND WEBSITE',
    description: 'An editorial-style website direction for a home and lifestyle brand. Warm visual language, considered typography, and a content structure designed to make the brand feel welcoming and distinctive.',
    tags: ['WordPress concept', 'Elementor direction', 'Brand presentation'], art: 'hayat'
  },
  poshaq: {
    title: 'POSHAQ', kicker: 'SHOPIFY / FASHION ECOMMERCE',
    description: 'A visual direction for a contemporary fashion storefront. The concept uses strong type, a campaign-led homepage, and a focused seasonal collection presentation.',
    tags: ['Shopify concept', 'Fashion ecommerce', 'Art direction'], art: 'poshaq'
  }
};
const modal = $('#project-modal');
const modalPreview = $('#modal-preview');
const artMarkup = {
  north: '<div class="work-preview preview-north"><span class="preview-nav">NORTH STUDIO <i>SHOP&nbsp;&nbsp; ABOUT&nbsp;&nbsp; JOURNAL</i></span><span class="preview-heading">Less,<br><i>but better.</i></span><span class="preview-bottle"></span><span class="preview-foot">OBJECTS FOR SLOW LIVING ↗</span></div>',
  hayat: '<div class="work-preview preview-hayat"><span class="hayat-brand">HAYAT <i>&amp; COMPANY</i></span><span class="hayat-heading">Make room<br>for <i>beautiful.</i></span><span class="hayat-shape"></span><span class="hayat-foot">THE ART OF LIVING ↗</span></div>',
  poshaq: '<div class="work-preview preview-poshaq"><span class="poshaq-nav">POSHAQ <i>NEW SEASON / 26</i></span><span class="poshaq-heading">FORM<br><i>follows</i><br>feeling.</span><span class="poshaq-disc"></span><span class="poshaq-foot">A STUDY IN MODERN ELEGANCE ↗</span></div>'
};
let lastFocused = null;
function openProject(key) {
  const project = projects[key];
  if (!project || !modal) return;
  lastFocused = document.activeElement;
  $('#modal-kicker').textContent = project.kicker;
  $('#modal-title').textContent = project.title;
  $('#modal-description').textContent = project.description;
  modalPreview.innerHTML = artMarkup[project.art];
  $('#modal-tags').innerHTML = project.tags.map(tag => `<span>${tag}</span>`).join('');
  modal.classList.add('open');
  modal.setAttribute('aria-hidden', 'false');
  document.body.style.overflow = 'hidden';
  $('.modal-close').focus();
}
function closeProject() {
  if (!modal?.classList.contains('open')) return;
  modal.classList.remove('open');
  modal.setAttribute('aria-hidden', 'true');
  document.body.style.overflow = '';
  lastFocused?.focus();
}
$$('[data-project]').forEach(button => button.addEventListener('click', () => openProject(button.dataset.project)));
$$('[data-close]').forEach(button => button.addEventListener('click', closeProject));
document.addEventListener('keydown', event => {
  if (event.key === 'Escape') { closeProject(); closeMenu(); }
  if (event.key === 'Tab' && modal?.classList.contains('open')) {
    const focusable = $$('button, a, input, [tabindex]:not([tabindex="-1"])', modal).filter(el => !el.disabled);
    if (!focusable.length) return;
    const first = focusable[0], last = focusable[focusable.length - 1];
    if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
    else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
  }
});

// Global particle field: pointer attraction/repulsion, click ripples, and scroll momentum.
(() => {
  const canvas = $('#particle-field');
  const ctx = canvas?.getContext('2d');
  if (!canvas || !ctx || reduceMotion) return;
  let width = 0, height = 0, dpr = 1, particles = [], frame = 0, scrollPush = 0, previousScroll = scrollY;
  const isMobile = matchMedia('(max-width: 650px)').matches;
  const pointer = { x: -9999, y: -9999, down: false, active: false };
  const ripples = [];
  const count = isMobile ? 42 : 92;
  const random = (min, max) => Math.random() * (max - min) + min;

  function resize() {
    dpr = Math.min(devicePixelRatio || 1, 1.6);
    width = innerWidth; height = innerHeight;
    canvas.width = Math.floor(width * dpr); canvas.height = Math.floor(height * dpr);
    canvas.style.width = `${width}px`; canvas.style.height = `${height}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    particles = Array.from({ length: count }, () => ({
      x: random(0, width), y: random(0, height),
      vx: random(-.22, .22), vy: random(-.22, .22),
      homeX: random(0, width), homeY: random(0, height),
      size: random(.65, 1.75), alpha: random(.2, .72), phase: random(0, Math.PI * 2)
    }));
  }
  function addRipple(x, y) { ripples.push({ x, y, radius: 4, alpha: .62 }); if (ripples.length > 5) ripples.shift(); }
  window.addEventListener('resize', resize, { passive: true });
  window.addEventListener('pointermove', event => { pointer.x = event.clientX; pointer.y = event.clientY; pointer.active = true; }, { passive: true });
  window.addEventListener('pointerdown', event => { pointer.down = true; pointer.x = event.clientX; pointer.y = event.clientY; pointer.active = true; addRipple(pointer.x, pointer.y); }, { passive: true });
  window.addEventListener('pointerup', () => { pointer.down = false; }, { passive: true });
  window.addEventListener('pointerleave', () => { pointer.active = false; pointer.down = false; });
  window.addEventListener('scroll', () => { scrollPush = Math.max(-7, Math.min(7, (scrollY - previousScroll) * .12)); previousScroll = scrollY; }, { passive: true });
  resize();

  function draw() {
    if (++frame % 2 === 0) {
      ctx.clearRect(0, 0, width, height);
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        const dx = pointer.x - p.x, dy = pointer.y - p.y, distance = Math.hypot(dx, dy);
        if (pointer.active && distance < 150 && distance > 0) {
          const force = (1 - distance / 150) * (pointer.down ? .052 : -.018);
          p.vx += dx / distance * force; p.vy += dy / distance * force;
        }
        p.vx += (p.homeX - p.x) * .000012;
        p.vy += (p.homeY - p.y) * .000012;
        p.vx *= .992; p.vy *= .992;
        p.x += p.vx; p.y += p.vy - scrollPush * .11;
        if (p.x < -8) p.x = width + 8; if (p.x > width + 8) p.x = -8;
        if (p.y < -8) p.y = height + 8; if (p.y > height + 8) p.y = -8;
        const pulse = .75 + Math.sin(frame * .012 + p.phase) * .25;
        ctx.beginPath(); ctx.fillStyle = `rgba(213,255,107,${p.alpha * pulse})`;
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2); ctx.fill();
        for (let j = i + 1; j < particles.length; j++) {
          const q = particles[j], linkDistance = Math.hypot(p.x - q.x, p.y - q.y);
          if (linkDistance < 90) {
            ctx.beginPath(); ctx.strokeStyle = `rgba(193,226,143,${(1 - linkDistance / 90) * .105})`;
            ctx.lineWidth = .55; ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y); ctx.stroke();
          }
        }
      }
      for (let i = ripples.length - 1; i >= 0; i--) {
        const ripple = ripples[i]; ripple.radius += 2.2; ripple.alpha *= .965;
        ctx.beginPath(); ctx.strokeStyle = `rgba(213,255,107,${ripple.alpha})`; ctx.lineWidth = .8;
        ctx.arc(ripple.x, ripple.y, ripple.radius, 0, Math.PI * 2); ctx.stroke();
        if (ripple.alpha < .025) ripples.splice(i, 1);
      }
    }
    scrollPush *= .9;
    requestAnimationFrame(draw);
  }
  draw();
})();

// Playground: sample rendered text and move tiny points into its shape.
(() => {
  const canvas = $('#word-canvas'), input = $('#word-input'), form = $('#word-form');
  const ctx = canvas?.getContext('2d');
  if (!canvas || !ctx) return;
  let width = 0, height = 0, dots = [], targets = [], animationFrame = 0;
  const reduced = reduceMotion;
  const rand = (min, max) => Math.random() * (max - min) + min;

  function resize() {
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(devicePixelRatio || 1, 1.5);
    width = rect.width; height = rect.height;
    canvas.width = Math.round(width * dpr); canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    shapeText(input.value || 'DREAM', true);
  }
  function shapeText(value, immediate = false) {
    const text = (value || 'DREAM').trim().slice(0, 14).toUpperCase();
    const off = document.createElement('canvas');
    const octx = off.getContext('2d');
    off.width = Math.max(1, Math.floor(width)); off.height = Math.max(1, Math.floor(height));
    let fontSize = Math.min(height * .42, width / Math.max(text.length, 3) * 1.35);
    octx.font = `800 ${fontSize}px Manrope, Arial, sans-serif`;
    while (octx.measureText(text).width > width * .82 && fontSize > 14) {
      fontSize -= 2; octx.font = `800 ${fontSize}px Manrope, Arial, sans-serif`;
    }
    octx.textAlign = 'center'; octx.textBaseline = 'middle'; octx.fillStyle = '#fff';
    octx.fillText(text, width / 2, height / 2);
    const pixels = octx.getImageData(0, 0, off.width, off.height).data;
    const nextTargets = [];
    const step = width < 400 ? 5 : 6;
    for (let y = 0; y < off.height; y += step) {
      for (let x = 0; x < off.width; x += step) {
        if (pixels[(y * off.width + x) * 4 + 3] > 100) nextTargets.push({ x, y });
      }
    }
    // Cap particle count on low-power devices while keeping the word legible.
    const cap = width < 400 ? 950 : 1450;
    if (nextTargets.length > cap) {
      const stride = nextTargets.length / cap;
      targets = Array.from({ length: cap }, (_, i) => nextTargets[Math.floor(i * stride)]);
    } else targets = nextTargets;
    const old = dots;
    dots = targets.map((target, index) => {
      const existing = old[index];
      return existing ? { ...existing, tx: target.x, ty: target.y } : {
        x: rand(0, width), y: rand(0, height), tx: target.x, ty: target.y,
        vx: rand(-1, 1), vy: rand(-1, 1), size: rand(.65, 1.4), phase: rand(0, 6.28)
      };
    });
    if (immediate) dots.forEach(dot => { dot.x = dot.tx; dot.y = dot.ty; });
  }
  function animate() {
    ctx.clearRect(0, 0, width, height);
    const time = performance.now() * .001;
    for (const dot of dots) {
      if (!reduced) {
        dot.vx += (dot.tx - dot.x) * .018; dot.vy += (dot.ty - dot.y) * .018;
        dot.vx *= .82; dot.vy *= .82; dot.x += dot.vx; dot.y += dot.vy;
      } else { dot.x = dot.tx; dot.y = dot.ty; }
      const flicker = .65 + Math.sin(time * 2 + dot.phase) * .22;
      ctx.fillStyle = `rgba(213,255,107,${flicker})`;
      ctx.fillRect(dot.x, dot.y, dot.size, dot.size);
    }
    animationFrame = requestAnimationFrame(animate);
  }
  form?.addEventListener('submit', event => {
    event.preventDefault();
    const clean = (input.value || '').replace(/[^a-z0-9 .!?_-]/gi, '').trim().slice(0, 14);
    input.value = clean || 'DREAM';
    shapeText(input.value);
  });
  input?.addEventListener('input', () => {
    if (!input.value.trim()) return;
    // Update the target word while typing, but debounce the expensive pixel sampling.
    clearTimeout(input._shapeTimer);
    input._shapeTimer = setTimeout(() => shapeText(input.value), 180);
  });
  window.addEventListener('resize', resize, { passive: true });
  if ('ResizeObserver' in window) new ResizeObserver(resize).observe(canvas);
  resize(); animate();
  window.addEventListener('pagehide', () => cancelAnimationFrame(animationFrame), { once: true });
})();

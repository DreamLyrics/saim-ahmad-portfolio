'use strict';

const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const finePointer = window.matchMedia('(pointer: fine)').matches;
const mobileQuery = window.matchMedia('(max-width: 650px)');
$('#year').textContent = new Date().getFullYear();

// Scroll-linked progress, section reveals and a light magnetic pull.
const progressBar = $('.scroll-progress span');
let scrollTick = false;
function updateScroll() {
  const maxScroll = Math.max(1, document.documentElement.scrollHeight - innerHeight);
  progressBar.style.width = `${Math.min(100, scrollY / maxScroll * 100)}%`;
  scrollTick = false;
}
window.addEventListener('scroll', () => {
  if (!scrollTick) { requestAnimationFrame(updateScroll); scrollTick = true; }
}, { passive: true });
updateScroll();

if ('IntersectionObserver' in window && !reduceMotion) {
  const revealObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });
  $$('.reveal').forEach((element, index) => {
    element.style.transitionDelay = `${Math.min(index % 4, 3) * 65}ms`;
    revealObserver.observe(element);
  });
} else {
  $$('.reveal').forEach(element => element.classList.add('is-visible'));
}

// Mobile navigation.
const menuButton = $('.menu-toggle');
const mobileMenu = $('.mobile-nav');
function closeMenu() {
  menuButton.setAttribute('aria-expanded', 'false');
  menuButton.setAttribute('aria-label', 'Open menu');
  mobileMenu.classList.remove('open');
  mobileMenu.setAttribute('aria-hidden', 'true');
  document.body.classList.remove('menu-open');
}
menuButton.addEventListener('click', () => {
  const opening = menuButton.getAttribute('aria-expanded') !== 'true';
  menuButton.setAttribute('aria-expanded', String(opening));
  menuButton.setAttribute('aria-label', opening ? 'Close menu' : 'Open menu');
  mobileMenu.classList.toggle('open', opening);
  mobileMenu.setAttribute('aria-hidden', String(!opening));
  document.body.classList.toggle('menu-open', opening);
});
$$('.mobile-nav a').forEach(link => link.addEventListener('click', closeMenu));
window.addEventListener('resize', () => { if (!mobileQuery.matches) closeMenu(); }, { passive: true });

// Real custom cursor: the native cursor is hidden only after the replacement is ready.
const cursor = $('.cursor');
if (finePointer && !reduceMotion && cursor) {
  document.body.classList.add('has-custom-cursor');
  let cursorX = innerWidth / 2, cursorY = innerHeight / 2, targetX = cursorX, targetY = cursorY;
  let cursorFrame = 0;
  const moveCursor = event => {
    targetX = event.clientX;
    targetY = event.clientY;
    cursor.classList.add('is-visible');
    if (!cursorFrame) cursorFrame = requestAnimationFrame(animateCursor);
  };
  function animateCursor() {
    cursorX += (targetX - cursorX) * .22;
    cursorY += (targetY - cursorY) * .22;
    cursor.style.transform = `translate3d(${cursorX}px,${cursorY}px,0) translate(-50%,-50%)`;
    if (Math.abs(targetX - cursorX) + Math.abs(targetY - cursorY) > .2) cursorFrame = requestAnimationFrame(animateCursor);
    else cursorFrame = 0;
  }
  window.addEventListener('pointermove', moveCursor, { passive: true });
  document.addEventListener('pointerover', event => {
    const target = event.target.closest('a,button,input,[data-cursor]');
    cursor.classList.toggle('is-hover', Boolean(target));
    const label = target?.dataset.cursor;
    cursor.classList.toggle('is-labeled', Boolean(label));
    $('.cursor-label').textContent = label || 'EXPLORE';
  });
  document.addEventListener('pointerout', event => {
    if (!event.relatedTarget) cursor.classList.remove('is-visible');
  });
  window.addEventListener('blur', () => cursor.classList.remove('is-visible'));
} else {
  cursor?.remove();
}

// Magnetic button motion with restrained movement.
if (finePointer && !reduceMotion) {
  $$('.magnetic').forEach(element => {
    element.addEventListener('pointermove', event => {
      const rect = element.getBoundingClientRect();
      const dx = (event.clientX - rect.left - rect.width / 2) / rect.width;
      const dy = (event.clientY - rect.top - rect.height / 2) / rect.height;
      element.style.transform = `translate(${dx * 7}px,${dy * 6}px)`;
    });
    element.addEventListener('pointerleave', () => { element.style.transform = ''; });
  });
}

// Interactive project case studies, using native dialog semantics and Escape support.
const projectInfo = {
  north: {
    kicker: '01 / SHOPIFY · LIFESTYLE STOREFRONT', title: 'North Studio', art: 'north',
    description: 'A calm ecommerce direction for a modern lifestyle label. The concept explores a clear product hierarchy, a strong editorial message and a simple path from discovering an object to adding it to a bag.',
    tags: ['Shopify concept', 'Ecommerce UX', 'Product storytelling', 'Responsive layout']
  },
  hayat: {
    kicker: '02 / WORDPRESS · BRAND WEBSITE', title: 'Hayat & Company', art: 'hayat',
    description: 'An editorial-style website direction for a home and lifestyle brand. Warm visual language, considered typography and a content structure designed to make the brand feel welcoming and distinctive.',
    tags: ['WordPress concept', 'Elementor direction', 'Brand presentation', 'Responsive layout']
  },
  poshaq: {
    kicker: '03 / SHOPIFY · FASHION ECOMMERCE', title: 'POSHAQ', art: 'poshaq',
    description: 'A visual direction for a contemporary fashion storefront. The concept uses strong type, a campaign-led homepage and a focused seasonal collection presentation.',
    tags: ['Shopify concept', 'Fashion ecommerce', 'Campaign direction', 'Mobile-first UX']
  }
};
const dialog = $('#project-dialog');
const artMarkup = {
  north: `<div class="project-art art-north"><span class="north-top"><b>NORTH / OBJECTS</b><i>SHOP&nbsp;&nbsp; STORY&nbsp;&nbsp; JOURNAL</i></span><span class="north-copy"><small>THE EVERYDAY, RECONSIDERED</small><strong>Less,<br><em>but better.</em></strong><span>OBJECTS FOR SLOW LIVING ↗</span></span><span class="north-product north-bottle"></span><span class="north-product north-vase"></span><span class="north-product north-cube"></span><span class="north-orbit"></span></div>`,
  hayat: `<div class="project-art art-hayat"><span class="hayat-top">HAYAT <i>&amp; COMPANY</i><small>OBJECTS / SPACES / LIFE</small></span><span class="hayat-copy">Make room<br>for <em>beautiful.</em></span><span class="hayat-shape shape-a"></span><span class="hayat-shape shape-b"></span><span class="hayat-bottom">THE ART OF LIVING — EST. 2026</span></div>`,
  poshaq: `<div class="project-art art-poshaq"><span class="poshaq-top"><b>POSHAQ</b><i>NEW SEASON / 26</i></span><span class="poshaq-title">FORM<br><em>follows</em><br>feeling.</span><span class="poshaq-sculpture"></span><span class="poshaq-caption">A STUDY IN MODERN ELEGANCE</span></div>`
};
$$('[data-project]').forEach(button => button.addEventListener('click', () => {
  const project = projectInfo[button.dataset.project];
  if (!project) return;
  $('#dialog-kicker').textContent = project.kicker;
  $('#dialog-title').textContent = project.title;
  $('#dialog-description').textContent = project.description;
  $('#dialog-art').innerHTML = artMarkup[project.art];
  $('#dialog-tags').innerHTML = project.tags.map(tag => `<span>${tag}</span>`).join('');
  dialog.showModal();
}));
$('.dialog-close').addEventListener('click', () => dialog.close());
dialog.addEventListener('click', event => {
  const rect = dialog.getBoundingClientRect();
  if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
});

// Project cards follow the pointer with a restrained 3D tilt.
if (finePointer && !reduceMotion) {
  $$('.project-card').forEach(card => {
    card.addEventListener('pointermove', event => {
      const rect = card.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width - .5;
      const y = (event.clientY - rect.top) / rect.height - .5;
      card.style.transform = `perspective(1100px) rotateY(${x * 3.4}deg) rotateX(${y * -2.8}deg) translateY(-3px)`;
    });
    card.addEventListener('pointerleave', () => { card.style.transform = ''; });
  });
}

// Expandable service rows.
$$('.service-trigger').forEach(button => button.addEventListener('click', () => {
  const item = button.closest('.service-item');
  const shouldOpen = button.getAttribute('aria-expanded') !== 'true';
  $$('.service-item').forEach(other => {
    other.classList.remove('open');
    $('.service-trigger', other).setAttribute('aria-expanded', 'false');
  });
  if (shouldOpen) {
    item.classList.add('open');
    button.setAttribute('aria-expanded', 'true');
  }
}));

// Copy contact address with a visible confirmation.
const toast = $('.toast');
let toastTimer;
function showToast(message) {
  toast.textContent = message;
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), 2200);
}
$('[data-copy-email]').addEventListener('click', async () => {
  const email = 'www.dreamlyrics@gmail.com';
  try {
    await navigator.clipboard.writeText(email);
    showToast('EMAIL COPIED');
  } catch {
    const helper = document.createElement('textarea');
    helper.value = email;
    helper.style.position = 'fixed'; helper.style.opacity = '0';
    document.body.append(helper); helper.select();
    const copied = document.execCommand('copy'); helper.remove();
    showToast(copied ? 'EMAIL COPIED' : email);
  }
});

// Global particle field: orbital structure, pointer attraction/repulsion, press well, release shockwave and scroll momentum.
(() => {
  const canvas = $('#particle-field');
  const ctx = canvas?.getContext('2d', { alpha: true });
  if (!canvas || !ctx) return;
  let width = 0, height = 0, dpr = 1, particles = [], frame = 0, scrollKick = 0, previousScroll = scrollY;
  const pointer = { x: -9999, y: -9999, down: false, active: false, lastX: -9999, lastY: -9999 };
  const waves = [];
  const random = (min, max) => Math.random() * (max - min) + min;
  const countForScreen = () => mobileQuery.matches ? 240 : Math.min(980, Math.floor(innerWidth * innerHeight / 1450));
  function resize() {
    dpr = Math.min(devicePixelRatio || 1, mobileQuery.matches ? 1.35 : 1.7);
    width = innerWidth; height = innerHeight;
    canvas.width = Math.round(width * dpr); canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const count = countForScreen();
    particles = Array.from({ length: count }, (_, index) => {
      const t = index / count;
      const theta = random(0, Math.PI * 2);
      const radius = Math.sqrt(Math.random()) * Math.min(width, height) * (mobileQuery.matches ? .43 : .47);
      const coreX = width * (mobileQuery.matches ? .56 : .70);
      const coreY = height * (mobileQuery.matches ? .43 : .48);
      const orbital = index < count * .78;
      const baseX = orbital ? coreX + Math.cos(theta) * radius : random(0, width);
      const baseY = orbital ? coreY + Math.sin(theta) * radius * .78 : random(0, height);
      const spiral = orbital ? theta + radius * .0027 : theta;
      return {
        x: baseX, y: baseY, homeX: baseX, homeY: baseY,
        vx: Math.cos(spiral) * random(-.19,.19), vy: Math.sin(spiral) * random(-.19,.19),
        angle: theta, radius, orbital, size: random(.55, 1.75), alpha: random(.2,.68), phase: random(0,Math.PI*2), seed: t
      };
    });
  }
  function addWave(x, y, strength = 1) {
    waves.push({ x, y, radius: 5, alpha: .82, strength });
    if (waves.length > 7) waves.shift();
  }
  window.addEventListener('resize', resize, { passive: true });
  window.addEventListener('pointermove', event => {
    pointer.lastX = pointer.x; pointer.lastY = pointer.y;
    pointer.x = event.clientX; pointer.y = event.clientY; pointer.active = true;
  }, { passive: true });
  window.addEventListener('pointerdown', event => {
    pointer.down = true; pointer.x = event.clientX; pointer.y = event.clientY; pointer.active = true;
    addWave(pointer.x, pointer.y, .85);
  }, { passive: true });
  window.addEventListener('pointerup', () => {
    if (pointer.down) addWave(pointer.x, pointer.y, 1.6);
    pointer.down = false;
  }, { passive: true });
  window.addEventListener('pointerleave', () => { pointer.active = false; pointer.down = false; });
  window.addEventListener('scroll', () => {
    scrollKick = Math.max(-18, Math.min(18, (scrollY - previousScroll) * .2));
    previousScroll = scrollY;
  }, { passive: true });
  resize();
  let running = true;
  function draw() {
    if (!running) return;
    frame++;
    ctx.clearRect(0, 0, width, height);
    const centerX = width * (mobileQuery.matches ? .56 : .70);
    const centerY = height * (mobileQuery.matches ? .43 : .48);
    const drift = scrollY * .0009;
    // A soft warm central bloom anchors the field without turning it into a static image.
    const glow = ctx.createRadialGradient(centerX, centerY, 0, centerX, centerY, Math.min(width,height)*.53);
    glow.addColorStop(0, 'rgba(255,118,86,0.075)');
    glow.addColorStop(.42, 'rgba(215,239,131,0.025)');
    glow.addColorStop(1, 'rgba(13,15,13,0)');
    ctx.fillStyle = glow; ctx.fillRect(0,0,width,height);
    const positions = new Array(particles.length);
    const connectionLimit = mobileQuery.matches ? 57 : 86;
    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      if (!reduceMotion) {
        if (p.orbital) {
          const wobble = Math.sin(frame * .005 + p.phase) * .42;
          const angle = p.angle + frame * .00042 * (p.radius < 150 ? 1.4 : .75) + drift * (p.seed - .4);
          const targetX = centerX + Math.cos(angle) * (p.radius + wobble);
          const targetY = centerY + Math.sin(angle) * (p.radius + wobble) * .78;
          p.vx += (targetX - p.x) * .0008;
          p.vy += (targetY - p.y) * .0008;
        } else {
          p.vx += Math.sin(frame * .008 + p.phase) * .0012;
          p.vy += Math.cos(frame * .007 + p.phase) * .0012;
        }
        if (pointer.active) {
          const dx = pointer.x - p.x, dy = pointer.y - p.y;
          const distance = Math.hypot(dx, dy);
          const radius = pointer.down ? 250 : 155;
          if (distance < radius && distance > 0.01) {
            const force = (1 - distance / radius) * (pointer.down ? .085 : -.036);
            p.vx += dx / distance * force + (pointer.down ? -dy / distance : dy / distance) * force * .15;
            p.vy += dy / distance * force;
          }
        }
        for (const wave of waves) {
          const dx = p.x - wave.x, dy = p.y - wave.y, distance = Math.hypot(dx,dy);
          const band = Math.abs(distance - wave.radius);
          if (band < 25 && distance > 0) {
            const impulse = (1 - band / 25) * .17 * wave.strength;
            p.vx += dx / distance * impulse; p.vy += dy / distance * impulse;
          }
        }
        p.vx += (p.homeX - p.x) * .000012;
        p.vy += (p.homeY - p.y) * .000012;
        p.vx *= .986; p.vy *= .986;
        p.x += p.vx; p.y += p.vy - scrollKick * .14;
      } else {
        p.x = p.homeX; p.y = p.homeY;
      }
      // Wrap gently at screen edges so the field remains continuous while scrolling.
      if (p.x < -30) p.x = width + 30; if (p.x > width + 30) p.x = -30;
      if (p.y < -30) p.y = height + 30; if (p.y > height + 30) p.y = -30;
      positions[i] = p;
    }
    // Sparse nearby connections create a responsive mesh rather than a static starfield.
    for (let i = 0; i < positions.length; i++) {
      const p = positions[i];
      let links = 0;
      for (let j = i + 1; j < positions.length && links < 4; j++) {
        const q = positions[j];
        const dx = p.x-q.x, dy = p.y-q.y, distance = Math.hypot(dx,dy);
        if (distance < connectionLimit) {
          const alpha = (1-distance/connectionLimit) * .13;
          ctx.strokeStyle = `rgba(255,190,145,${alpha})`;
          ctx.lineWidth = .55; ctx.beginPath(); ctx.moveTo(p.x,p.y); ctx.lineTo(q.x,q.y); ctx.stroke();
          links++;
        }
      }
    }
    for (const p of positions) {
      const pulse = .76 + Math.sin(frame * .016 + p.phase) * .24;
      const warm = p.seed > .9;
      ctx.fillStyle = warm ? `rgba(215,239,131,${p.alpha*pulse})` : `rgba(255,185,144,${p.alpha*pulse})`;
      ctx.beginPath(); ctx.arc(p.x,p.y,p.size,0,Math.PI*2); ctx.fill();
    }
    for (let i = waves.length - 1; i >= 0; i--) {
      const wave = waves[i];
      wave.radius += 4.3; wave.alpha *= .972;
      ctx.beginPath(); ctx.arc(wave.x,wave.y,wave.radius,0,Math.PI*2);
      ctx.strokeStyle = `rgba(255,118,86,${wave.alpha})`; ctx.lineWidth = 1; ctx.stroke();
      if (wave.alpha < .025) waves.splice(i,1);
    }
    scrollKick *= .9;
    requestAnimationFrame(draw);
  }
  draw();
  document.addEventListener('visibilitychange', () => { running = !document.hidden; if (running) requestAnimationFrame(draw); });
})();

// Word playground: sample the rendered word into a particle target, then spring dots into place.
(() => {
  const canvas = $('#word-canvas'), input = $('#word-input'), form = $('#word-form');
  const ctx = canvas?.getContext('2d');
  if (!canvas || !ctx) return;
  let width = 0, height = 0, dots = [], targets = [], raf = 0, resizeObserver;
  const random = (min,max) => Math.random()*(max-min)+min;
  function resize() {
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(devicePixelRatio || 1, 1.5);
    width = Math.max(1,rect.width); height = Math.max(1,rect.height);
    canvas.width = Math.round(width*dpr); canvas.height = Math.round(height*dpr);
    ctx.setTransform(dpr,0,0,dpr,0,0);
    shapeText(input.value || 'CREATE', true);
  }
  function shapeText(value, immediate = false) {
    const text = (value || 'CREATE').trim().replace(/[^a-z0-9 .!?_-]/gi,'').slice(0,12).toUpperCase() || 'CREATE';
    const off = document.createElement('canvas');
    const octx = off.getContext('2d');
    off.width = Math.max(1,Math.floor(width)); off.height = Math.max(1,Math.floor(height));
    let size = Math.min(height*.43,width/(text.length*.64));
    octx.font = `700 ${size}px Space Grotesk, Arial, sans-serif`;
    while(octx.measureText(text).width > width*.82 && size > 13){size-=2;octx.font=`700 ${size}px Space Grotesk, Arial, sans-serif`;}
    octx.textAlign='center';octx.textBaseline='middle';octx.fillStyle='#fff';octx.fillText(text,width/2,height/2);
    const pixels=octx.getImageData(0,0,off.width,off.height).data;
    const next=[];const step=width<420?5:6;
    for(let y=0;y<off.height;y+=step) for(let x=0;x<off.width;x+=step) if(pixels[(y*off.width+x)*4+3]>100) next.push({x,y});
    const cap=width<420?680:1150;targets=next.length>cap?Array.from({length:cap},(_,i)=>next[Math.floor(i*next.length/cap)]):next;
    const old=dots;
    dots=targets.map((target,index)=>{
      const existing=old[index];
      return existing?{...existing,tx:target.x,ty:target.y}:{x:random(0,width),y:random(0,height),tx:target.x,ty:target.y,vx:random(-1.4,1.4),vy:random(-1.4,1.4),size:random(.7,1.45),phase:random(0,6.28)};
    });
    if(immediate) dots.forEach(dot=>{dot.x=dot.tx;dot.y=dot.ty;});
  }
  function animate(){
    ctx.clearRect(0,0,width,height);const time=performance.now()*.001;
    for(const dot of dots){
      if(!reduceMotion){
        dot.vx+=(dot.tx-dot.x)*.023;dot.vy+=(dot.ty-dot.y)*.023;
        const rect=canvas.getBoundingClientRect();
        if(pointerWithinCanvas){const dx=pointerX-dot.x,dy=pointerY-dot.y,dist=Math.hypot(dx,dy);if(dist<70&&dist>0){const f=(1-dist/70)*-.9;dot.vx+=dx/dist*f;dot.vy+=dy/dist*f;}}
        dot.vx*=.84;dot.vy*=.84;dot.x+=dot.vx;dot.y+=dot.vy;
      }else{dot.x=dot.tx;dot.y=dot.ty;}
      const shimmer=.72+Math.sin(time*2.1+dot.phase)*.2;
      ctx.fillStyle=`rgba(215,239,131,${shimmer})`;ctx.fillRect(dot.x,dot.y,dot.size,dot.size);
    }
    raf=requestAnimationFrame(animate);
  }
  let pointerWithinCanvas=false,pointerX=0,pointerY=0;
  canvas.addEventListener('pointermove',event=>{const rect=canvas.getBoundingClientRect();pointerWithinCanvas=true;pointerX=event.clientX-rect.left;pointerY=event.clientY-rect.top;});
  canvas.addEventListener('pointerleave',()=>{pointerWithinCanvas=false;});
  form.addEventListener('submit',event=>{event.preventDefault();const clean=(input.value||'').replace(/[^a-z0-9 .!?_-]/gi,'').trim().slice(0,12);input.value=clean||'CREATE';shapeText(input.value);});
  input.addEventListener('input',()=>{clearTimeout(input._shapeTimer);input._shapeTimer=setTimeout(()=>shapeText(input.value),170);});
  window.addEventListener('resize',resize,{passive:true});
  if('ResizeObserver'in window){resizeObserver=new ResizeObserver(resize);resizeObserver.observe(canvas);}
  resize();animate();
  window.addEventListener('pagehide',()=>{cancelAnimationFrame(raf);resizeObserver?.disconnect();},{once:true});
})();

// Saim Ahmad portfolio V3 — interactions
const $ = (s, root=document) => root.querySelector(s);
const $$ = (s, root=document) => [...root.querySelectorAll(s)];
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const finePointer = matchMedia('(pointer:fine)').matches;

// Loader
window.addEventListener('load', () => setTimeout(() => $('.page-loader')?.classList.add('done'), 650));

// Theme toggle (preference is stored locally in the browser).
const themeButton = $('.theme-toggle');
if (localStorage.getItem('saim-theme') === 'light') document.body.classList.add('light');
function updateThemeIcon(){ if(themeButton) $('.theme-icon',themeButton).textContent = document.body.classList.contains('light') ? '☾' : '☼'; }
updateThemeIcon();
themeButton?.addEventListener('click', () => {
  document.body.classList.toggle('light');
  localStorage.setItem('saim-theme', document.body.classList.contains('light') ? 'light' : 'dark');
  updateThemeIcon();
});

// Cursor and ambient glow
const glow = $('.cursor-glow'), cursor = $('.custom-cursor');
if (finePointer) {
  addEventListener('pointermove', e => {
    if(glow){glow.style.left=`${e.clientX}px`;glow.style.top=`${e.clientY}px`;}
    if(cursor){cursor.style.left=`${e.clientX}px`;cursor.style.top=`${e.clientY}px`;cursor.classList.add('cursor-visible');}
  }, {passive:true});
  document.addEventListener('pointerover', e => cursor?.classList.toggle('cursor-hover', !!e.target.closest('a,button,.project-card,.service-row')));
  document.addEventListener('pointerleave', () => cursor?.classList.remove('cursor-visible'));
}

// Scroll reveal and skill meter animation
const revealObserver = new IntersectionObserver(entries => entries.forEach(entry => {
  if(entry.isIntersecting){
    const siblings = [...entry.target.parentElement.children].filter(el=>el.classList.contains('reveal'));
    entry.target.style.transitionDelay = `${Math.max(0,siblings.indexOf(entry.target))*65}ms`;
    entry.target.classList.add('visible'); revealObserver.unobserve(entry.target);
  }
}), {threshold:.12});
$$('.reveal').forEach(el=>revealObserver.observe(el));
const skillObserver = new IntersectionObserver(entries => entries.forEach(entry => {
  if(entry.isIntersecting){
    $$('.skill-track i',entry.target).forEach(bar=>bar.style.setProperty('--level',bar.dataset.level));
    entry.target.classList.add('animated');skillObserver.unobserve(entry.target);
  }
}),{threshold:.3});
$$('.skill').forEach(el=>skillObserver.observe(el));

// Mobile navigation
const menuButton=$('.menu-toggle'), navLinks=$('.nav-links');
menuButton?.addEventListener('click',()=>{const open=navLinks.classList.toggle('open');menuButton.setAttribute('aria-expanded',String(open));});
$$('.nav-links a').forEach(a=>a.addEventListener('click',()=>{navLinks.classList.remove('open');menuButton?.setAttribute('aria-expanded','false');}));

// Project modal data. These are concept descriptions, not client case studies.
const projects = {
 north:{title:'North Studio',kicker:'SHOPIFY STOREFRONT CONCEPT',description:'A calm, minimal ecommerce direction for a modern lifestyle brand. The concept focuses on clear product hierarchy, restrained typography and a simple path from discovery to shopping.',tags:['Shopify','Ecommerce UX','Responsive design'],visual:'<div class="mock-browser"><div class="browser-bar"><i></i><i></i><i></i><span>northstudio.store</span></div><div class="store-layout"><div class="store-nav">NORTH<span>STUDIO</span><small>SHOP&nbsp;&nbsp; ABOUT&nbsp;&nbsp; JOURNAL</small></div><div class="store-hero"><small>DESIGNED FOR EVERYDAY</small><strong>Less, but<br>better.</strong><button>EXPLORE COLLECTION ↗</button></div><div class="store-product"></div></div></div>'},
 hayat:{title:'Hayat & Company',kicker:'WORDPRESS WEBSITE CONCEPT',description:'An editorial-style brand website direction with warm tones, considered typography and a clear content structure. Designed to make a home and lifestyle brand feel welcoming and distinctive.',tags:['WordPress','Brand presentation','Responsive design'],visual:'<div class="wp-window"><div class="wp-top">HAYAT <span>&amp; COMPANY</span><small>HOME&nbsp;&nbsp; COLLECTION&nbsp;&nbsp; STORY</small></div><div class="wp-copy"><small>THE ART OF LIVING</small><strong>Make room<br>for beautiful.</strong><span>DISCOVER THE COLLECTION ↗</span></div><div class="wp-shape"></div></div>'},
 poshaq:{title:'POSHAQ',kicker:'FASHION ECOMMERCE CONCEPT',description:'A bold visual direction for a contemporary fashion storefront. The concept uses strong type, editorial composition and a focused seasonal campaign layout.',tags:['Shopify direction','Fashion ecommerce','Art direction'],visual:'<div class="poshaq"><div class="poshaq-top">POSHAQ <span>NEW SEASON / 26</span></div><div class="poshaq-main">FORM<br><i>follows</i><br>feeling.</div><div class="poshaq-bottom">A STUDY IN MODERN ELEGANCE&nbsp;&nbsp; ↗</div></div>'}
};
const modal=$('#project-modal');
function openProject(key){
  const p=projects[key];if(!p)return;
  $('#modal-kicker').textContent=p.kicker;$('#modal-title').textContent=p.title;$('#modal-description').textContent=p.description;
  $('#modal-visual').innerHTML=p.visual;$('#modal-tags').innerHTML=p.tags.map(t=>`<span>${t}</span>`).join('');
  modal.classList.add('open');modal.setAttribute('aria-hidden','false');document.body.style.overflow='hidden';$('.modal-close').focus();
}
function closeProject(){modal.classList.remove('open');modal.setAttribute('aria-hidden','true');document.body.style.overflow='';}
$$('[data-project]').forEach(card=>{
  card.addEventListener('click',()=>openProject(card.dataset.project));
  card.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();openProject(card.dataset.project);}});
});
$$('[data-close]').forEach(el=>el.addEventListener('click',closeProject));
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&modal.classList.contains('open'))closeProject();});

// 3D tilt, magnetic button and hero parallax
if(finePointer&&!reduceMotion){
  $$('[data-tilt]').forEach(card=>{
    card.addEventListener('pointermove',e=>{const r=card.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;card.style.transform=`perspective(900px) rotateX(${-y*5}deg) rotateY(${x*6}deg) translateY(-3px)`;});
    card.addEventListener('pointerleave',()=>card.style.transform='');
  });
  $$('.magnetic').forEach(btn=>{
    btn.addEventListener('pointermove',e=>{const r=btn.getBoundingClientRect(),dx=e.clientX-r.left-r.width/2,dy=e.clientY-r.top-r.height/2;btn.style.transform=`translate(${dx*.1}px,${dy*.13}px)`;});
    btn.addEventListener('pointerleave',()=>btn.style.transform='');
  });
  const hero=$('.hero-visual');
  hero?.addEventListener('pointermove',e=>{const r=hero.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5,orb=$('.orb-core',hero);if(orb)orb.style.transform=`rotateX(${-y*10}deg) rotateY(${x*13}deg) translateY(-5px)`;});
  hero?.addEventListener('pointerleave',()=>{const orb=$('.orb-core',hero);if(orb)orb.style.transform='';});
}

// Contact form: prepares a mailto draft. Configure a form backend for true in-page submissions.
$('#contact-form')?.addEventListener('submit',e=>{
  e.preventDefault();const form=e.currentTarget,data=new FormData(form);
  const recipient='hello@yourdomain.com'; // Replace with your real email address.
  const subject=encodeURIComponent(`Portfolio enquiry: ${data.get('service')}`);
  const body=encodeURIComponent(`Name: ${data.get('name')}\nEmail: ${data.get('email')}\nService: ${data.get('service')}\n\nProject details:\n${data.get('message')}`);
  $('#form-note').textContent='Opening your email app with the enquiry details…';
  location.href=`mailto:${recipient}?subject=${subject}&body=${body}`;
});

// Canvas particle field: ambient drift, pointer repulsion, linked constellations, scroll momentum.
(()=>{
  const canvas=$('#particle-canvas'),ctx=canvas?.getContext('2d');if(!canvas||!ctx||reduceMotion)return;
  let w=0,h=0,particles=[],scrollKick=0,lastY=scrollY,frame=0;
  const pointer={x:-1000,y:-1000},mobile=matchMedia('(max-width:700px)').matches,count=mobile?30:62;
  function resize(){const dpr=Math.min(devicePixelRatio||1,1.6);w=innerWidth;h=innerHeight;canvas.width=w*dpr;canvas.height=h*dpr;canvas.style.width=w+'px';canvas.style.height=h+'px';ctx.setTransform(dpr,0,0,dpr,0,0);particles=Array.from({length:count},()=>({x:Math.random()*w,y:Math.random()*h,vx:(Math.random()-.5)*.32,vy:(Math.random()-.5)*.32,r:Math.random()*1.4+.5,a:Math.random()*.35+.12,hue:Math.random()>.75?305:258}));}
  addEventListener('resize',resize,{passive:true});addEventListener('pointermove',e=>{pointer.x=e.clientX;pointer.y=e.clientY;},{passive:true});addEventListener('scroll',()=>{scrollKick=Math.max(-8,Math.min(8,(scrollY-lastY)*.18));lastY=scrollY;},{passive:true});resize();
  function draw(){if(++frame%2===0){ctx.clearRect(0,0,w,h);for(let i=0;i<particles.length;i++){const p=particles[i],dx=p.x-pointer.x,dy=p.y-pointer.y,d=Math.hypot(dx,dy);if(d<115&&d>0){const f=(115-d)/115;p.vx+=dx/d*f*.018;p.vy+=dy/d*f*.018;}p.vx*=.995;p.vy*=.995;p.x+=p.vx;p.y+=p.vy-scrollKick*.1;if(p.x<-8)p.x=w+8;if(p.x>w+8)p.x=-8;if(p.y<-8)p.y=h+8;if(p.y>h+8)p.y=-8;ctx.beginPath();ctx.fillStyle=`hsla(${p.hue},90%,78%,${p.a})`;ctx.arc(p.x,p.y,p.r,0,Math.PI*2);ctx.fill();for(let j=i+1;j<particles.length;j++){const q=particles[j],dist=Math.hypot(p.x-q.x,p.y-q.y);if(dist<100){ctx.beginPath();ctx.strokeStyle=`rgba(174,146,235,${(1-dist/100)*.12})`;ctx.lineWidth=.6;ctx.moveTo(p.x,p.y);ctx.lineTo(q.x,q.y);ctx.stroke();}}}}scrollKick*=.88;requestAnimationFrame(draw);}
  draw();
})();

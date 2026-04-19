/* main.js - Upgraded Anti-Gravity Portfolio Interactions  */

const state = {
  mouseX: window.innerWidth / 2,
  mouseY: window.innerHeight / 2,
  cursorX: window.innerWidth / 2,
  cursorY: window.innerHeight / 2,
  followerX: window.innerWidth / 2,
  followerY: window.innerHeight / 2,
  followerSize: 40,
  targetFollowerSize: 40,
  followerBg: 'transparent',
  targetFollowerBg: 'transparent',
  cursorScale: 1,
  targetCursorScale: 1,
  cursorText: '',
  targetCursorText: '',
  hoveringFeatured: false,
  isTouch: 'ontouchstart' in window || navigator.maxTouchPoints > 0 || window.matchMedia('(pointer: coarse)').matches,
  reducedMotion: window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  cursorEl: null,
  followerEl: null,
  auraOrbs: [],
  magneticElements: [],
  parallaxElements: [],
  width: window.innerWidth,
  height: window.innerHeight
};

document.addEventListener('DOMContentLoaded', () => {
  if (typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined') {
    gsap.registerPlugin(ScrollTrigger);
  }

  // Lenis Smooth Scroll Setup
  if (typeof Lenis !== 'undefined') {
    const lenis = new Lenis({
      duration: 1.2,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t))
    });
    
    function rafLenis(time) {
      lenis.raf(time);
      requestAnimationFrame(rafLenis);
    }
    requestAnimationFrame(rafLenis);
  }

  // Pure mouse tracking without updating DOM
  document.addEventListener('mousemove', (e) => {
    state.mouseX = e.clientX;
    state.mouseY = e.clientY;
  });

  window.addEventListener('resize', () => {
    state.width = window.innerWidth;
    state.height = window.innerHeight;
  });

  initTheme();
  setupCursor();
  setupAura();
  setupMagneticElements();
  setupParallaxElements();
  initAnimations();

  // Unified Physics Loop
  requestAnimationFrame(masterRender);
});

// Master pure-physics render loop with FPS protection
let lastRenderTime = 0;

function masterRender(time) {
  // Call RAF first to prevent loop-breaking
  requestAnimationFrame(masterRender);
  
  // FPS Protection (prevents >60fps over-rendering and CPU spikes on low end devices)
  if (time - lastRenderTime < 16) return;
  lastRenderTime = time;

  renderCursor();
  renderAura(time);
  renderMagneticElements();
  renderParallaxElements();
}

function initTheme() {
  const toggleBtn = document.getElementById('theme-toggle');
  const body = document.body;
  if (!toggleBtn) return;
  
  updateIcon();

  toggleBtn.addEventListener('click', () => {
    body.classList.toggle('dark-mode');
    const isDark = body.classList.contains('dark-mode');
    localStorage.setItem('theme', isDark ? 'dark' : 'light');
    updateIcon();
  });

  function updateIcon() {
    const isDark = body.classList.contains('dark-mode');
    toggleBtn.innerHTML = isDark 
      ? '<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="5"></circle><line x1="12" y1="1" x2="12" y2="3"></line><line x1="12" y1="21" x2="12" y2="23"></line><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"></line><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"></line><line x1="1" y1="12" x2="3" y2="12"></line><line x1="21" y1="12" x2="23" y2="12"></line><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"></line><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"></line></svg>'
      : '<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path></svg>';
  }
}

function setupCursor() {
  state.cursorEl = document.querySelector('.cursor');
  state.followerEl = document.querySelector('.cursor-follower');

  if (state.isTouch || state.reducedMotion || !state.cursorEl) return;

  // Context-aware hovering
  document.addEventListener('mouseover', (e) => {
    const hoveringButton = e.target.closest('a, button, .card, .btn');
    const hoveringText = e.target.closest('p, h1, h2, h3, h4, h5, h6, li, span');
    const hoveringFeaturedVisual = e.target.closest('.featured-visual');

    if (hoveringFeaturedVisual) {
      state.cursorEl.classList.add('active'); // hide inner dot
      state.targetFollowerSize = 100;
      state.targetCursorScale = 0; 
      state.targetCursorText = 'VIEW';
      state.targetFollowerBg = '#ffffff';
      state.hoveringFeatured = true;
    }
    else if (hoveringButton) {
      state.cursorEl.classList.add('active');
      state.targetFollowerSize = 60;
      state.targetCursorScale = 1.8;
      state.targetCursorText = '';
      const rootStyles = getComputedStyle(document.body);
      state.targetFollowerBg = rootStyles.getPropertyValue('--cursor-follower-bg').trim();
      state.hoveringFeatured = false;
    } 
    else if (hoveringText) {
      state.cursorEl.classList.remove('active');
      state.targetFollowerSize = 40;
      state.targetCursorScale = 0.8;
      state.targetCursorText = '';
      state.targetFollowerBg = 'transparent';
      state.hoveringFeatured = false;
    } 
    else {
      state.cursorEl.classList.remove('active');
      state.targetFollowerSize = 40;
      state.targetCursorScale = 1;
      state.targetCursorText = '';
      state.targetFollowerBg = 'transparent';
      state.hoveringFeatured = false;
    }
  });
}

function renderCursor() {
  if (state.isTouch || state.reducedMotion || !state.cursorEl) return;

  state.cursorX += (state.mouseX - state.cursorX) * 0.3; 
  state.cursorY += (state.mouseY - state.cursorY) * 0.3;
  
  state.followerX += (state.mouseX - state.followerX) * 0.08; 
  state.followerY += (state.mouseY - state.followerY) * 0.08;

  state.followerSize += (state.targetFollowerSize - state.followerSize) * 0.15;
  state.cursorScale += (state.targetCursorScale - state.cursorScale) * 0.1;

  if (state.cursorText !== state.targetCursorText) {
    state.cursorText = state.targetCursorText;
    state.followerEl.textContent = state.cursorText;
  }

  const time = performance.now();
  const noiseX = Math.sin(time * 0.002) * 2;
  const noiseY = Math.cos(time * 0.0015) * 2;

  // Apply Transform + Scale to core cursor
  state.cursorEl.style.transform = `translate3d(${state.cursorX}px, ${state.cursorY}px, 0) translate(-50%, -50%) scale(${state.cursorScale})`;
  
  // Follower includes organic trigonometric noise
  state.followerEl.style.transform = `translate3d(${state.followerX + noiseX}px, ${state.followerY + noiseY}px, 0) translate(-50%, -50%)`;
  state.followerEl.style.width = `${state.followerSize}px`;
  state.followerEl.style.height = `${state.followerSize}px`;
  state.followerEl.style.backgroundColor = state.targetFollowerBg;
}

function setupAura() {
  const orbs = document.querySelectorAll('.aura-orb');
  if (!orbs.length) return;
  
  orbs.forEach((orb, index) => {
    state.auraOrbs.push({
      el: orb,
      x: state.width / 2,
      y: state.height / 2,
      lerp: [0.015, 0.025, 0.01][index] || 0.02,
      index: index,
      intensity: 0
    });
  });
}

function renderAura(time) {
  if (state.reducedMotion) return;
  if (!time) time = performance.now(); 
  
  const targetIntensity = state.hoveringFeatured ? 0.6 : 0; 

  state.auraOrbs.forEach(orb => {
    orb.intensity += (targetIntensity - orb.intensity) * 0.05;

    orb.x += (state.mouseX - orb.x) * orb.lerp;
    orb.y += (state.mouseY - orb.y) * orb.lerp;
    
    // Alive Background Drift (scales up when hovering featured)
    const driftX = Math.sin(time * 0.001 + orb.index) * (0.3 + orb.intensity);
    const driftY = Math.cos(time * 0.001 + orb.index) * (0.3 + orb.intensity);
    
    orb.x += driftX;
    orb.y += driftY;
    
    const scale = 1 + orb.intensity * 0.3; // Orbit grows slightly
    orb.el.style.transform = `translate3d(${orb.x}px, ${orb.y}px, 0) translate(-50%, -50%) scale(${scale})`;
  });
}

function setupParallaxElements() {
  if (state.isTouch || state.reducedMotion) return;
  const elements = document.querySelectorAll('.parallax-element');
  
  elements.forEach(el => {
    state.parallaxElements.push({
      el: el,
      x: 0,
      y: 0,
      targetX: 0,
      targetY: 0
    });
  });
}

function renderParallaxElements() {
  if (state.isTouch || state.reducedMotion) return;
  
  const offsetX = (state.mouseX - state.width / 2) * 0.05;
  const offsetY = (state.mouseY - state.height / 2) * 0.05;
  
  state.parallaxElements.forEach(data => {
    data.targetX = offsetX;
    data.targetY = offsetY;
    
    data.x += (data.targetX - data.x) * 0.08;
    data.y += (data.targetY - data.y) * 0.08;
    
    if (Math.abs(data.x) > 0.01 || Math.abs(data.targetX) > 0.01) {
       const tiltX = data.y * -0.2;
       const tiltY = data.x * 0.2;
       data.el.style.transform = `translate3d(${data.x}px, ${data.y}px, 0) rotateX(${tiltX}deg) rotateY(${tiltY}deg)`;
    }
  });
}

function setupMagneticElements() {
  if (state.isTouch || state.reducedMotion) return;
  
  const interactives = document.querySelectorAll('.card, .btn');
  
  interactives.forEach(el => {
    const isCard = el.classList.contains('card');
    const strength = isCard ? 0.05 : 0.2; // Weaker strength for heavy cards
    
    const magneticData = {
      el: el,
      x: 0,
      y: 0,
      targetX: 0,
      targetY: 0,
      strength: strength
    };
    
    state.magneticElements.push(magneticData);

    el.addEventListener('mousemove', (e) => {
      const rect = el.getBoundingClientRect();
      const centerX = rect.left + rect.width / 2;
      const centerY = rect.top + rect.height / 2;
      
      magneticData.targetX = (e.clientX - centerX) * magneticData.strength;
      magneticData.targetY = (e.clientY - centerY) * magneticData.strength;
    });

    el.addEventListener('mouseleave', () => {
      magneticData.targetX = 0;
      magneticData.targetY = 0;
    });
  });
}

function renderMagneticElements() {
  if (state.isTouch || state.reducedMotion) return;
  
  state.magneticElements.forEach(data => {
    data.x += (data.targetX - data.x) * 0.1;
    data.y += (data.targetY - data.y) * 0.1;
    
    // Only apply transform if moved slightly to save performance
    if (Math.abs(data.x) > 0.01 || Math.abs(data.targetX) > 0.01) {
       data.el.style.transform = `translate3d(${data.x}px, ${data.y}px, 0)`;
    }
  });
}

function initAnimations() {
  if (typeof gsap === 'undefined') return;

  const premiumEase = 'power4.out'; 
  
  const tl = gsap.timeline();
  tl.fromTo('.hero-title .mask-text-inner', 
      { y: '100%' }, 
      { y: '0%', duration: 1.2, ease: premiumEase })
    .fromTo('.lead .mask-text-inner', 
      { y: '100%' }, 
      { y: '0%', duration: 1.2, ease: premiumEase }, '-=0.9')
    .from('.hero-ctas', { y: 20, opacity: 0, duration: 0.8 }, '-=0.6')
    .from('.avatar-wrapper', { scale: 0.8, opacity: 0, duration: 1 }, '-=0.8');

  // Featured Project Reveal
  if (document.querySelector('.featured-project')) {
    const featuredTl = gsap.timeline({
      scrollTrigger: {
        trigger: '.featured-project',
        start: 'top 75%'
      }
    });
    
    featuredTl.fromTo('.featured-project .section-title .mask-text-inner', 
        { y: '100%' }, { y: '0%', duration: 1, ease: premiumEase })
      .fromTo('.featured-content h3 .mask-text-inner', 
        { y: '100%' }, { y: '0%', duration: 1, ease: premiumEase }, '-=0.8')
      .fromTo('.featured-content .featured-block .mask-text-inner', 
        { y: '100%' }, { y: '0%', duration: 1, ease: premiumEase, stagger: 0.1 }, '-=0.8')
      .fromTo('.featured-tags .mask-text-inner', 
        { y: '100%' }, { y: '0%', duration: 1, ease: premiumEase }, '-=0.8')
      .fromTo('.featured-ctas .mask-text-inner', 
        { y: '100%' }, { y: '0%', duration: 1, ease: premiumEase }, '-=0.8')
      .from('.featured-visual', { scale: 0.9, opacity: 0, duration: 1.2, ease: premiumEase }, '-=0.8');
  }

  // Navbar Scroll
  window.addEventListener('scroll', () => {
    const nav = document.querySelector('.nav');
    if (window.scrollY > 50) nav.classList.add('scrolled');
    else nav.classList.remove('scrolled');
  });

  gsap.utils.toArray('.section-title').forEach(title => {
    if (title.closest('.featured-project')) return; // handled by custom TL

    gsap.from(title, {
      scrollTrigger: {
        trigger: title,
        start: 'top 80%',
        toggleActions: 'play none none reverse'
      },
      y: 30,
      opacity: 0,
      duration: 0.8,
      ease: premiumEase
    });
  });

  gsap.from('.project-card', {
    scrollTrigger: {
      trigger: '.projects',
      start: 'top 75%'
    },
    y: 50,
    opacity: 0,
    stagger: 0.2,
    duration: 1,
    ease: premiumEase
  });
}

/* main.js - Upgraded Anti-Gravity Portfolio Interactions with Accessibility, Security, and Performance fixes */

// Global Configuration
const CONFIG = {
  FORM_ENDPOINT: '#', // Easily replaceable form submission API endpoint
  SUCCESS_MSG: 'Transmission sent successfully!',
  ERROR_MSG: 'Failed to transmit. Please check your connections and try again.',
  
  // Validation bounds
  NAME_MIN: 2,
  NAME_MAX: 50,
  EMAIL_MIN: 5,
  EMAIL_MAX: 100,
  MSG_MIN: 10,
  MSG_MAX: 1000,
  
  // Cursor constants
  CURSOR_LERP: 0.3,
  FOLLOWER_LERP: 0.08,
  ORB_LERP: [0.015, 0.025, 0.01]
};

// Application State
const state = {
  mouseX: window.innerWidth / 2,
  mouseY: window.innerHeight / 2,
  lastMouseX: window.innerWidth / 2,
  lastMouseY: window.innerHeight / 2,
  velocityX: 0,
  velocityY: 0,
  velocity: 0,
  smoothedVelocity: 0,
  lastScrollY: window.scrollY || 0,
  scrollVelocity: 0,
  connectedEnergy: 0,
  cursorAngle: 0,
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
  height: window.innerHeight,
  isTabActive: true // For visibility change pausing
};

document.addEventListener('DOMContentLoaded', () => {
  if (typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined') {
    gsap.registerPlugin(ScrollTrigger);
  }

  // Lenis Smooth Scroll Setup with ScrollTrigger & Ticker Synchronization
  let lenisInstance = null;
  if (typeof Lenis !== 'undefined') {
    lenisInstance = new Lenis({
      duration: 1.2,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      touchMultiplier: 1.5
    });

    if (typeof ScrollTrigger !== 'undefined' && typeof gsap !== 'undefined') {
      lenisInstance.on('scroll', ScrollTrigger.update);
      gsap.ticker.add((time) => {
        if (state.isTabActive) {
          lenisInstance.raf(time * 1000);
        }
      });
      gsap.ticker.lagSmoothing(0);
    } else {
      function rafLenis(time) {
        if (state.isTabActive) {
          lenisInstance.raf(time);
        }
        requestAnimationFrame(rafLenis);
      }
      requestAnimationFrame(rafLenis);
    }

    // Smooth Anchor Navigation via Lenis
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
      anchor.addEventListener('click', (e) => {
        const href = anchor.getAttribute('href');
        if (href && href !== '#') {
          const targetEl = document.querySelector(href);
          if (targetEl) {
            e.preventDefault();
            lenisInstance.scrollTo(targetEl, { offset: -70, duration: 1.2 });
          }
        }
      });
    });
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

  // Feature Initializations
  initTheme();
  setupCursor();
  setupAura();
  setupMagneticElements();
  setupParallaxElements();
  initAnimations();
  
  // New Optimized Integrations
  initMobileMenu();
  initContactForm();
  initVisibilityListeners();
  initScrollHighlight();

  // Unified Physics Loop
  requestAnimationFrame(masterRender);
});

// Master pure-physics render loop with FPS protection & visibility check
let lastRenderTime = 0;

function masterRender(time) {
  // Call RAF first to prevent loop-breaking
  requestAnimationFrame(masterRender);
  
  // Pause rendering when tab is inactive to optimize GPU/CPU resource load
  if (!state.isTabActive) return;
  
  // FPS Protection (prevents >60fps over-rendering and CPU spikes on low end devices)
  if (time - lastRenderTime < 16) return;
  lastRenderTime = time;

  // Velocity calculations
  const vx = state.mouseX - state.lastMouseX;
  const vy = state.mouseY - state.lastMouseY;
  state.lastMouseX = state.mouseX;
  state.lastMouseY = state.mouseY;

  state.velocityX += (vx - state.velocityX) * 0.3;
  state.velocityY += (vy - state.velocityY) * 0.3;
  state.velocity = Math.sqrt(state.velocityX * state.velocityX + state.velocityY * state.velocityY);
  state.smoothedVelocity += (state.velocity - state.smoothedVelocity) * 0.1;

  // Scroll velocity tracking
  const curScrollY = window.scrollY || window.pageYOffset || 0;
  const sv = Math.abs(curScrollY - state.lastScrollY);
  state.lastScrollY = curScrollY;
  state.scrollVelocity += (sv - state.scrollVelocity) * 0.2;

  // Connected interaction system energy (Phase 4):
  // energy = clamp(mouseVelocityContribution + scrollVelocityContribution, minimum, maximum)
  const mouseContrib = Math.min(1, state.smoothedVelocity / 35);
  const scrollContrib = Math.min(1, state.scrollVelocity / 30);
  const targetEnergy = Math.min(1, mouseContrib * 0.35 + scrollContrib * 0.65 + (state.hoveringFeatured ? 0.3 : 0));
  state.connectedEnergy += (targetEnergy - state.connectedEnergy) * 0.08;
  state.connectedEnergy = Math.max(0, Math.min(1, state.connectedEnergy));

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

  // Disable custom cursor on touch screens and prefers-reduced-motion to allow system fallbacks
  if (state.isTouch || state.reducedMotion || !state.cursorEl) {
    document.documentElement.classList.remove('has-custom-cursor');
    if (state.cursorEl) state.cursorEl.style.display = 'none';
    if (state.followerEl) state.followerEl.style.display = 'none';
    return;
  }

  // Active custom cursor class on html element so CSS hides the default cursor
  document.documentElement.classList.add('has-custom-cursor');

  // Context-aware hovering
  document.addEventListener('mouseover', (e) => {
    const hoveringButton = e.target.closest('a, button, .btn');
    const hoveringCard = e.target.closest('.card, .skill-category-card, .exploring-card, .metric-card, .focus-card, .about-cta-banner, .experience-card');
    const hoveringText = e.target.closest('p, h1, h2, h3, h4, h5, h6, li, span');
    const hoveringFeaturedVisual = e.target.closest('.featured-visual, .browser-preview-wrapper');

    if (hoveringFeaturedVisual) {
      state.cursorEl.classList.add('active'); // hide inner dot
      state.targetFollowerSize = 90;
      state.targetCursorScale = 1; 
      state.targetCursorText = 'VIEW';
      state.targetFollowerBg = document.body.classList.contains('dark-mode') ? '#ffffff' : '#4f46e5';
      state.hoveringFeatured = true;
    }
    else if (hoveringButton) {
      state.cursorEl.classList.add('active');
      state.targetFollowerSize = 56;
      state.targetCursorScale = 1.4;
      state.targetCursorText = '';
      const rootStyles = getComputedStyle(document.body);
      state.targetFollowerBg = rootStyles.getPropertyValue('--cursor-follower-bg').trim() || 'rgba(79, 70, 229, 0.15)';
      state.hoveringFeatured = false;
    } 
    else if (hoveringCard) {
      state.cursorEl.classList.remove('active');
      state.targetFollowerSize = 48;
      state.targetCursorScale = 1.1;
      state.targetCursorText = '';
      state.targetFollowerBg = 'transparent';
      state.hoveringFeatured = false;
    }
    else if (hoveringText) {
      state.cursorEl.classList.remove('active');
      state.targetFollowerSize = 32;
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

  state.cursorX += (state.mouseX - state.cursorX) * CONFIG.CURSOR_LERP; 
  state.cursorY += (state.mouseY - state.cursorY) * CONFIG.CURSOR_LERP;
  
  state.followerX += (state.mouseX - state.followerX) * CONFIG.FOLLOWER_LERP; 
  state.followerY += (state.mouseY - state.followerY) * CONFIG.FOLLOWER_LERP;

  state.followerSize += (state.targetFollowerSize - state.followerSize) * 0.15;
  state.cursorScale += (state.targetCursorScale - state.cursorScale) * 0.1;

  if (state.cursorText !== state.targetCursorText) {
    state.cursorText = state.targetCursorText;
    state.followerEl.textContent = state.cursorText;
    if (state.cursorText) {
      state.followerEl.classList.add('has-text');
    } else {
      state.followerEl.classList.remove('has-text');
    }
  }

  // Velocity-based subtle stretching (Phase 2)
  const speed = Math.min(state.smoothedVelocity, 35);
  const stretch = 1 + (speed / 35) * 0.12; // Max 1.12 subtle stretch
  const shrink = 1 - (speed / 35) * 0.06;
  const angle = Math.atan2(state.velocityY, state.velocityX) * (180 / Math.PI);
  state.cursorAngle += (angle - state.cursorAngle) * 0.15;

  const time = performance.now();
  const noiseX = Math.sin(time * 0.002) * 1.5;
  const noiseY = Math.cos(time * 0.0015) * 1.5;

  // Apply Transform + Scale to core cursor
  state.cursorEl.style.transform = `translate3d(${state.cursorX}px, ${state.cursorY}px, 0) translate(-50%, -50%) scale(${state.cursorScale})`;
  
  // Follower includes organic trigonometric noise & velocity stretch
  if (state.hoveringFeatured) {
    state.followerEl.style.transform = `translate3d(${state.followerX + noiseX}px, ${state.followerY + noiseY}px, 0) translate(-50%, -50%) scale(1)`;
  } else {
    state.followerEl.style.transform = `translate3d(${state.followerX + noiseX}px, ${state.followerY + noiseY}px, 0) translate(-50%, -50%) rotate(${state.cursorAngle}deg) scale(${stretch}, ${shrink})`;
  }
  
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
      lerp: CONFIG.ORB_LERP[index] || 0.02,
      index: index,
      intensity: 0
    });
  });
}

function renderAura(time) {
  if (state.reducedMotion) return;
  if (!time) time = performance.now(); 
  
  const targetIntensity = state.hoveringFeatured ? 0.5 : (state.connectedEnergy * 0.35); 

  state.auraOrbs.forEach(orb => {
    orb.intensity += (targetIntensity - orb.intensity) * 0.05;

    orb.x += (state.mouseX - orb.x) * orb.lerp;
    orb.y += (state.mouseY - orb.y) * orb.lerp;
    
    // Alive Background Drift (scales up with connected energy)
    const driftX = Math.sin(time * 0.0008 + orb.index * 2) * (15 + orb.intensity * 20);
    const driftY = Math.cos(time * 0.0006 + orb.index * 2) * (15 + orb.intensity * 20);
    
    const finalX = orb.x + driftX;
    const finalY = orb.y + driftY;
    
    const scale = 1 + orb.intensity * 0.25; // Orbit grows slightly
    orb.el.style.transform = `translate3d(${finalX}px, ${finalY}px, 0) translate(-50%, -50%) scale(${scale})`;
  });
}

function setupParallaxElements() {
  if (state.isTouch || state.reducedMotion) return;
  const elements = document.querySelectorAll('.parallax-element, .featured-visual, .browser-preview-wrapper');
  
  elements.forEach(el => {
    state.parallaxElements.push({
      el: el,
      x: 0,
      y: 0,
      targetX: 0,
      targetY: 0,
      rotateX: 0,
      rotateY: 0
    });
  });
}

function renderParallaxElements() {
  if (state.isTouch || state.reducedMotion) return;
  
  const time = performance.now();
  const breath = Math.sin(time * 0.0015) * 3; // Idle floating motion
  
  const offsetX = (state.mouseX - state.width / 2) * 0.04;
  const offsetY = (state.mouseY - state.height / 2) * 0.04;
  
  state.parallaxElements.forEach(data => {
    data.targetX = offsetX;
    data.targetY = offsetY;
    
    data.x += (data.targetX - data.x) * 0.08;
    data.y += (data.targetY - data.y) * 0.08;
    
    // Clamped 3D rotation bounds (Phase 3): rotateX max +-7deg, rotateY max +-9deg
    const targetRotX = Math.max(-7, Math.min(7, (data.y * -0.18) + (state.connectedEnergy * 2)));
    const targetRotY = Math.max(-9, Math.min(9, (data.x * 0.18)));
    
    data.rotateX += (targetRotX - data.rotateX) * 0.1;
    data.rotateY += (targetRotY - data.rotateY) * 0.1;
    
    const depthScale = 1 + state.connectedEnergy * 0.02;

    if (Math.abs(data.x) > 0.01 || Math.abs(data.targetX) > 0.01 || Math.abs(data.rotateX) > 0.01) {
       data.el.style.transform = `translate3d(${data.x}px, ${data.y + breath}px, 0) rotateX(${data.rotateX}deg) rotateY(${data.rotateY}deg) scale(${depthScale})`;
    }
  });
}

function setupMagneticElements() {
  if (state.isTouch || state.reducedMotion) return;
  
  const interactives = document.querySelectorAll('.card, .btn, .skill-category-card, .exploring-card, .metric-card, .focus-card, .about-cta-banner, .experience-card');
  
  interactives.forEach(el => {
    const isCard = el.classList.contains('card') || el.classList.contains('skill-category-card') || el.classList.contains('exploring-card') || el.classList.contains('about-cta-banner') || el.classList.contains('experience-card');
    const strength = isCard ? 0.04 : 0.12;
    
    const magneticData = {
      el: el,
      x: 0,
      y: 0,
      targetX: 0,
      targetY: 0,
      strength: strength,
      centerX: null,
      centerY: null
    };
    
    state.magneticElements.push(magneticData);

    const updateBounds = () => {
      const rect = el.getBoundingClientRect();
      magneticData.centerX = rect.left + rect.width / 2;
      magneticData.centerY = rect.top + rect.height / 2;
    };

    el.addEventListener('mouseenter', updateBounds);
    window.addEventListener('scroll', () => { magneticData.centerX = null; }, { passive: true });

    el.addEventListener('mousemove', (e) => {
      if (!magneticData.centerX) {
        updateBounds();
      }
      magneticData.targetX = (e.clientX - magneticData.centerX) * magneticData.strength;
      magneticData.targetY = (e.clientY - magneticData.centerY) * magneticData.strength;
    });

    el.addEventListener('mouseleave', () => {
      magneticData.centerX = null;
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
  
  // Respect user preference for reduced motion: disable movement, display elements instantly
  if (state.reducedMotion) {
    gsap.set('.hero-subtitle .mask-text-inner, .hero-title .mask-text-inner, .hero-headline .mask-text-inner, .lead .mask-text-inner, .avatar-wrapper, .hero-ctas, .hero-socials', { y: 0, opacity: 1, scale: 1 });
    gsap.set('.section-title, .project-card, .featured-project, .featured-project-showcase, .project-info-col, .repo-meta-row, .browser-preview-wrapper, .project-overview-strip, .problem-card, .solution-card, .feature-card, .arch-node, .tech-pill, .decision-card, .dev-process-card, .process-node, .challenge-solution-card, .case-card, .enhancement-card, .featured-content h3 .mask-text-inner, .featured-block .mask-text-inner, .featured-tags .mask-text-inner, .featured-ctas .mask-text-inner, .featured-visual, .bio-card, .career-goal-card, .metric-card, .focus-card, .about-cta-banner, .skill-category-card, .tech-card, .exploring-card, .experience-card, .proof-card', { opacity: 1, y: 0, scale: 1 });
    
    // Navbar scroll listener still needed
    window.addEventListener('scroll', () => {
      const nav = document.querySelector('.nav');
      if (window.scrollY > 50) nav.classList.add('scrolled');
      else nav.classList.remove('scrolled');
    });
    return;
  }
  
  const tl = gsap.timeline();
  tl.fromTo('.hero-subtitle .mask-text-inner', 
      { y: '100%' }, 
      { y: '0%', duration: 0.5, ease: premiumEase })
    .fromTo('.hero-title .mask-text-inner', 
      { y: '100%' }, 
      { y: '0%', duration: 0.6, ease: premiumEase }, '-=0.45')
    .fromTo('.hero-headline .mask-text-inner', 
      { y: '100%' }, 
      { y: '0%', duration: 0.6, ease: premiumEase }, '-=0.45')
    .fromTo('.lead .mask-text-inner', 
      { y: '100%' }, 
      { y: '0%', duration: 0.6, ease: premiumEase }, '-=0.45')
    .from('.hero-ctas', { y: 15, opacity: 0, duration: 0.4, ease: premiumEase }, '-=0.3')
    .from('.hero-socials', { y: 10, opacity: 0, duration: 0.4, ease: premiumEase }, '-=0.3')
    .from('.avatar-wrapper', { scale: 0.95, opacity: 0, duration: 0.5, ease: premiumEase }, '-=0.4');

  // About Section Animations
  if (document.querySelector('.about')) {
    gsap.from('.bio-card, .career-goal-card', {
      scrollTrigger: {
        trigger: '.about',
        start: 'top 75%'
      },
      y: 25,
      opacity: 0,
      stagger: 0.15,
      duration: 0.6,
      ease: premiumEase
    });

    gsap.from('.metric-card, .focus-card', {
      scrollTrigger: {
        trigger: '.side-facts',
        start: 'top 80%'
      },
      y: 20,
      opacity: 0,
      stagger: 0.06,
      duration: 0.5,
      ease: premiumEase
    });

    gsap.from('.about-cta-banner', {
      scrollTrigger: {
        trigger: '.about-cta-banner',
        start: 'top 90%'
      },
      y: 20,
      opacity: 0,
      duration: 0.5,
      ease: premiumEase
    });
  }

  // Featured Project Showcase Animations (Phase 6 Reveal)
  if (document.querySelector('.featured-project-showcase')) {
    const featuredTl = gsap.timeline({
      scrollTrigger: {
        trigger: '.featured-project-showcase',
        start: 'top 75%'
      }
    });

    featuredTl.from('.featured-project-showcase .section-header', {
      y: 30,
      opacity: 0,
      duration: 0.6,
      ease: premiumEase
    })
    .from('.project-info-col', {
      x: -30,
      opacity: 0,
      duration: 0.6,
      ease: premiumEase
    }, '-=0.3')
    .from('.browser-preview-wrapper', {
      x: 30,
      scale: 0.96,
      opacity: 0,
      duration: 0.6,
      ease: premiumEase
    }, '-=0.45');

    // Project Overview Strip Reveal
    gsap.from('.project-overview-strip', {
      scrollTrigger: {
        trigger: '.project-overview-strip',
        start: 'top 85%'
      },
      y: 20,
      opacity: 0,
      duration: 0.5,
      ease: premiumEase
    });

    // Problem & Solution Stagger
    gsap.from('.problem-card, .solution-card', {
      scrollTrigger: {
        trigger: '.problem-solution-grid',
        start: 'top 80%'
      },
      y: 25,
      opacity: 0,
      stagger: 0.15,
      duration: 0.6,
      ease: premiumEase
    });

    // Key Features Stagger
    gsap.from('.feature-card', {
      scrollTrigger: {
        trigger: '.features-grid',
        start: 'top 80%'
      },
      y: 25,
      opacity: 0,
      stagger: 0.08,
      duration: 0.5,
      ease: premiumEase
    });

    // Architecture Diagram Stagger
    gsap.from('.arch-node', {
      scrollTrigger: {
        trigger: '.architecture-card',
        start: 'top 80%'
      },
      y: 20,
      opacity: 0,
      stagger: 0.06,
      duration: 0.5,
      ease: premiumEase
    });

    // Tech Pills Stagger
    gsap.from('.tech-pill', {
      scrollTrigger: {
        trigger: '.tech-pills-grid',
        start: 'top 85%'
      },
      scale: 0.9,
      opacity: 0,
      stagger: 0.05,
      duration: 0.4,
      ease: premiumEase
    });

    // Technical Decisions Stagger
    gsap.from('.decision-card', {
      scrollTrigger: {
        trigger: '.tech-decisions-grid',
        start: 'top 80%'
      },
      y: 20,
      opacity: 0,
      stagger: 0.08,
      duration: 0.5,
      ease: premiumEase
    });

    // Development Process Stagger
    gsap.from('.process-node', {
      scrollTrigger: {
        trigger: '.dev-process-card',
        start: 'top 80%'
      },
      y: 20,
      opacity: 0,
      stagger: 0.06,
      duration: 0.5,
      ease: premiumEase
    });

    // Challenges & Solutions Stagger
    gsap.from('.challenge-solution-card', {
      scrollTrigger: {
        trigger: '.challenges-solutions-grid',
        start: 'top 80%'
      },
      y: 20,
      opacity: 0,
      stagger: 0.1,
      duration: 0.5,
      ease: premiumEase
    });

    // Deep Dive Cards Stagger
    gsap.from('.case-card', {
      scrollTrigger: {
        trigger: '.deep-dive-grid',
        start: 'top 80%'
      },
      y: 25,
      opacity: 0,
      stagger: 0.1,
      duration: 0.5,
      ease: premiumEase
    });

    // Future Enhancements Stagger
    gsap.from('.enhancement-card', {
      scrollTrigger: {
        trigger: '.future-enhancements-grid',
        start: 'top 80%'
      },
      y: 20,
      opacity: 0,
      stagger: 0.08,
      duration: 0.5,
      ease: premiumEase
    });
  }

  // Skills Section Animations
  if (document.querySelector('.skills')) {
    gsap.from('.skill-category-card', {
      scrollTrigger: {
        trigger: '.skills-categories-grid',
        start: 'top 80%'
      },
      y: 30,
      opacity: 0,
      stagger: 0.1,
      duration: 0.6,
      ease: premiumEase
    });

    gsap.from('.exploring-card', {
      scrollTrigger: {
        trigger: '.exploring-grid',
        start: 'top 85%'
      },
      y: 25,
      opacity: 0,
      stagger: 0.1,
      duration: 0.5,
      ease: premiumEase
    });
  }

  // Experience Section Animations
  if (document.querySelector('.experience')) {
    gsap.from('.experience-card', {
      scrollTrigger: {
        trigger: '.experience-cards-wrapper',
        start: 'top 80%'
      },
      y: 30,
      opacity: 0,
      stagger: 0.2,
      duration: 0.6,
      ease: premiumEase
    });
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
      y: 20,
      opacity: 0,
      duration: 0.5,
      ease: premiumEase
    });
  });

  gsap.from('.project-card', {
    scrollTrigger: {
      trigger: '.projects',
      start: 'top 75%'
    },
    y: 30,
    opacity: 0,
    stagger: 0.15,
    duration: 0.6,
    ease: premiumEase
  });
}

// -------------------------------------------------------------
// NEW FEATURE INTEGRATIONS
// -------------------------------------------------------------

// Mobile Hamburger and Drawer with Focus Trapping & Esc Key Listeners
function initMobileMenu() {
  const navToggle = document.getElementById('navToggle');
  const navLinks = document.getElementById('navLinks');
  if (!navToggle || !navLinks) return;

  const links = navLinks.querySelectorAll('a');
  
  // Focus trap list: toggle button + drawer navigation links
  const focusableElements = [navToggle, ...links];

  function openMenu() {
    navToggle.classList.add('open');
    navLinks.classList.add('open');
    navToggle.setAttribute('aria-expanded', 'true');
    document.body.classList.add('no-scroll');

    // Slight delay to ensure focus applies after animation starts
    setTimeout(() => {
      links[0].focus();
    }, 100);

    document.addEventListener('keydown', handleKeydown);
    document.addEventListener('click', handleOutsideClick);
  }

  function closeMenu() {
    navToggle.classList.remove('open');
    navLinks.classList.remove('open');
    navToggle.setAttribute('aria-expanded', 'false');
    document.body.classList.remove('no-scroll');

    // Return focus to hamburger button
    navToggle.focus();

    document.removeEventListener('keydown', handleKeydown);
    document.removeEventListener('click', handleOutsideClick);
  }

  function handleKeydown(e) {
    if (e.key === 'Escape') {
      closeMenu();
      return;
    }

    if (e.key === 'Tab') {
      const firstFocusable = focusableElements[0];
      const lastFocusable = focusableElements[focusableElements.length - 1];

      if (e.shiftKey) {
        // Shift + Tab (navigating backward)
        if (document.activeElement === firstFocusable) {
          e.preventDefault();
          lastFocusable.focus();
        }
      } else {
        // Tab (navigating forward)
        if (document.activeElement === lastFocusable) {
          e.preventDefault();
          firstFocusable.focus();
        }
      }
    }
  }

  function handleOutsideClick(e) {
    if (!navLinks.contains(e.target) && !navToggle.contains(e.target)) {
      closeMenu();
    }
  }

  navToggle.addEventListener('click', (e) => {
    e.stopPropagation();
    const isOpen = navLinks.classList.contains('open');
    if (isOpen) closeMenu();
    else openMenu();
  });

  // Close menu drawer when clicking a link
  links.forEach(link => {
    link.addEventListener('click', () => {
      if (navLinks.classList.contains('open')) {
        closeMenu();
      }
    });
  });
}

// Input Sanitization Helper to Prevent XSS
function sanitizeInput(str) {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#x27;')
    .replace(/\//g, '&#x2F;');
}

// Secure Contact Form with Validation, Sanitization, Honeypot spam filter
function initContactForm() {
  const form = document.getElementById('contactForm');
  if (!form) return;

  const nameInput = document.getElementById('name');
  const emailInput = document.getElementById('email');
  const messageInput = document.getElementById('message');
  const honeyInput = document.getElementById('username_honey');
  const submitBtn = document.getElementById('submitBtn');
  const submitLoader = document.getElementById('submitLoader');

  const nameError = document.getElementById('nameError');
  const emailError = document.getElementById('emailError');
  const messageError = document.getElementById('messageError');

  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    // Reset validation states
    let isValid = true;
    [nameInput, emailInput, messageInput].forEach(inp => inp.classList.remove('invalid'));
    [nameError, emailError, messageError].forEach(err => {
      err.textContent = '';
      err.style.opacity = '0';
    });

    // 1. Honeypot Spam Protection check
    if (honeyInput && honeyInput.value !== '') {
      console.warn('Bot submission caught via honeypot.');
      // Fake successful response to trick bot while discarding submission
      showToast(CONFIG.SUCCESS_MSG, 'success');
      form.reset();
      return;
    }

    const nameVal = nameInput.value.trim();
    const emailVal = emailInput.value.trim();
    const messageVal = messageInput.value.trim();

    // 2. Input validation bounds checks
    // Name validation
    if (nameVal.length < CONFIG.NAME_MIN || nameVal.length > CONFIG.NAME_MAX) {
      nameError.textContent = `Name must be between ${CONFIG.NAME_MIN} and ${CONFIG.NAME_MAX} characters.`;
      nameError.style.opacity = '1';
      nameInput.classList.add('invalid');
      isValid = false;
    }

    // Email pattern validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (emailVal.length < CONFIG.EMAIL_MIN || emailVal.length > CONFIG.EMAIL_MAX || !emailRegex.test(emailVal)) {
      emailError.textContent = 'Please enter a valid email address (e.g. name@domain.com).';
      emailError.style.opacity = '1';
      emailInput.classList.add('invalid');
      isValid = false;
    }

    // Message validation
    if (messageVal.length < CONFIG.MSG_MIN || messageVal.length > CONFIG.MSG_MAX) {
      messageError.textContent = `Message must be between ${CONFIG.MSG_MIN} and ${CONFIG.MSG_MAX} characters.`;
      messageError.style.opacity = '1';
      messageInput.classList.add('invalid');
      isValid = false;
    }

    if (!isValid) return;

    // 3. HTML sanitizing
    const sanitizedData = {
      name: sanitizeInput(nameVal),
      email: sanitizeInput(emailVal),
      message: sanitizeInput(messageVal)
    };

    // 4. Loading States: disable trigger actions to block duplicate submissions
    submitBtn.disabled = true;
    if (submitLoader) submitLoader.style.display = 'inline-block';
    
    const btnTextEl = submitBtn.querySelector('.btn-text');
    const originalText = btnTextEl.textContent;
    btnTextEl.textContent = 'Transmitting...';

    try {
      // Endpoint submission. Fallback to simulation if config is '#'
      if (CONFIG.FORM_ENDPOINT === '#' || CONFIG.FORM_ENDPOINT.includes('example') || !CONFIG.FORM_ENDPOINT) {
        await new Promise(resolve => setTimeout(resolve, 1500));
        showToast(CONFIG.SUCCESS_MSG, 'success');
        form.reset();
      } else {
        const response = await fetch(CONFIG.FORM_ENDPOINT, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json'
          },
          body: JSON.stringify(sanitizedData)
        });

        if (response.ok) {
          showToast(CONFIG.SUCCESS_MSG, 'success');
          form.reset();
        } else {
          throw new Error('Server submission error');
        }
      }
    } catch (err) {
      console.error(err);
      showToast(CONFIG.ERROR_MSG, 'error');
    } finally {
      // Restore Button interaction states
      submitBtn.disabled = false;
      if (submitLoader) submitLoader.style.display = 'none';
      btnTextEl.textContent = originalText;
    }
  });
}

// Toast Popup Notification Builder
function showToast(message, type = 'success') {
  let container = document.querySelector('.toast-container');
  if (!container) {
    container = document.createElement('div');
    container.className = 'toast-container';
    document.body.appendChild(container);
  }

  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;
  
  const icon = type === 'success' ? '✓' : '✗';
  toast.innerHTML = `
    <span class="toast-icon">${icon}</span>
    <span class="toast-message">${message}</span>
  `;

  container.appendChild(toast);

  // Trigger browser visual render
  setTimeout(() => {
    toast.classList.add('show');
  }, 50);

  // Auto-remove toast notification after 4s
  setTimeout(() => {
    toast.classList.remove('show');
    setTimeout(() => {
      toast.remove();
    }, 400);
  }, 4000);
}

// Visibility change listeners: Pause animations and loops when tab goes inactive
function initVisibilityListeners() {
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      state.isTabActive = false;
      if (typeof gsap !== 'undefined') {
        gsap.globalTimeline.pause();
      }
    } else {
      state.isTabActive = true;
      if (typeof gsap !== 'undefined') {
        gsap.globalTimeline.play();
      }
    }
  });
}

// Observer checking visible coordinates to highlight corresponding navbar headers
function initScrollHighlight() {
  const sections = document.querySelectorAll('section, header');
  const navItems = document.querySelectorAll('.nav-links a');
  if (!sections.length || !navItems.length) return;

  const observerOptions = {
    root: null,
    rootMargin: '-30% 0px -50% 0px', // Trigger highlight near the middle-upper part of viewport
    threshold: 0
  };

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        let id = entry.target.getAttribute('id');
        
        // Map header 'hero' to empty or hero target
        if (!id) return;
        
        navItems.forEach(item => {
          const href = item.getAttribute('href');
          if (href === `#${id}`) {
            item.classList.add('active');
          } else {
            item.classList.remove('active');
          }
        });
      }
    });
  }, observerOptions);

  sections.forEach(section => observer.observe(section));
}

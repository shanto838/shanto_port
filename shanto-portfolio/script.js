(function(){
  "use strict";

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Footer year ---------- */
  const yearEl = document.getElementById('year');
  if(yearEl) yearEl.textContent = new Date().getFullYear();

  /* ---------- Navbar scroll state ---------- */
  const navbar = document.getElementById('navbar');
  const onScrollNav = () => {
    if(window.scrollY > 40) navbar.classList.add('scrolled');
    else navbar.classList.remove('scrolled');
  };
  onScrollNav();
  window.addEventListener('scroll', onScrollNav, { passive:true });

  /* ---------- Mobile nav toggle ---------- */
  const navToggle = document.getElementById('navToggle');
  navToggle.addEventListener('click', () => {
    const isOpen = navbar.classList.toggle('open');
    navToggle.setAttribute('aria-expanded', String(isOpen));
  });
  document.querySelectorAll('.nav-links a').forEach(a => {
    a.addEventListener('click', () => {
      navbar.classList.remove('open');
      navToggle.setAttribute('aria-expanded', 'false');
    });
  });

  /* ---------- Scroll progress bar ---------- */
  const progressBar = document.getElementById('scrollProgress');
  const updateProgress = () => {
    const h = document.documentElement;
    const scrollTop = h.scrollTop || document.body.scrollTop;
    const height = h.scrollHeight - h.clientHeight;
    const pct = height > 0 ? (scrollTop / height) * 100 : 0;
    progressBar.style.width = pct + '%';
  };
  window.addEventListener('scroll', updateProgress, { passive:true });
  updateProgress();

  /* ---------- Mouse glow ---------- */
  const glow = document.getElementById('mouseGlow');
  if(!reduceMotion && window.matchMedia('(hover: hover)').matches){
    window.addEventListener('mousemove', (e) => {
      glow.style.opacity = '1';
      glow.style.left = e.clientX + 'px';
      glow.style.top = e.clientY + 'px';
    }, { passive:true });
    window.addEventListener('mouseleave', () => { glow.style.opacity = '0'; });
  }

  /* ---------- Shutter effect: About slides over Hero ---------- */
  const shutterWrapper = document.getElementById('shutterWrapper');
  const aboutSection = document.getElementById('about');
  const heroSection = document.getElementById('hero');

  function updateShutter(){
    const rect = shutterWrapper.getBoundingClientRect();
    const wrapperHeight = shutterWrapper.offsetHeight;
    const viewportH = window.innerHeight;
    // progress: 0 when wrapper top at viewport top, 1 when wrapper bottom reaches viewport top + viewportH (i.e. fully scrolled through)
    const scrolled = -rect.top;
    const scrollable = wrapperHeight - viewportH;
    let progress = scrollable > 0 ? scrolled / scrollable : 0;
    progress = Math.min(Math.max(progress, 0), 1);

    const translateY = (1 - progress) * 100;
    aboutSection.style.transform = `translateY(${translateY}vh)`;

    // subtle parallax + fade on hero content as it gets covered
    const heroContent = heroSection.querySelector('.hero-content');
    const heroFade = Math.max(0, 1 - progress * 1.6);
    if(heroContent){
      heroContent.style.opacity = heroFade;
      heroContent.style.transform = `translateY(${progress * -40}px)`;
    }
  }
  updateShutter();
  window.addEventListener('scroll', () => requestAnimationFrame(updateShutter), { passive:true });
  window.addEventListener('resize', updateShutter);

  /* ---------- Typing animation ---------- */
  const typedEl = document.getElementById('typedRole');
  const roles = [
    'Software Engineering Student',
    'Frontend Developer',
    'UI/UX Enthusiast',
    'Aspiring Software Engineer'
  ];
  let roleIndex = 0, charIndex = 0, deleting = false;

  function typeLoop(){
    const current = roles[roleIndex];
    if(!deleting){
      charIndex++;
      typedEl.textContent = current.slice(0, charIndex);
      if(charIndex === current.length){
        deleting = true;
        setTimeout(typeLoop, 1600);
        return;
      }
    } else {
      charIndex--;
      typedEl.textContent = current.slice(0, charIndex);
      if(charIndex === 0){
        deleting = false;
        roleIndex = (roleIndex + 1) % roles.length;
      }
    }
    setTimeout(typeLoop, deleting ? 35 : 65);
  }
  if(typedEl){
    if(reduceMotion){
      typedEl.textContent = roles[0];
    } else {
      typeLoop();
    }
  }

  /* ---------- Reveal on scroll (IntersectionObserver) ---------- */
  const revealEls = document.querySelectorAll('.reveal');
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if(entry.isIntersecting){
        entry.target.classList.add('in-view');
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15, rootMargin: '0px 0px -60px 0px' });
  revealEls.forEach(el => revealObserver.observe(el));

  /* ---------- Skill bars fill on view ---------- */
  const skillCards = document.querySelectorAll('.skill-card');
  const skillObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if(entry.isIntersecting){
        const card = entry.target;
        const level = card.getAttribute('data-level') || 0;
        const fill = card.querySelector('.skill-bar-fill');
        requestAnimationFrame(() => { fill.style.width = level + '%'; });
        skillObserver.unobserve(card);
      }
    });
  }, { threshold: 0.4 });
  skillCards.forEach(card => skillObserver.observe(card));

  /* ---------- Animated counters ---------- */
  const statNums = document.querySelectorAll('.stat-num');
  const counterObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if(entry.isIntersecting){
        const el = entry.target;
        const target = parseFloat(el.getAttribute('data-target')) || 0;
        const suffix = el.getAttribute('data-suffix') || '';
        const duration = 1400;
        const start = performance.now();
        function tick(now){
          const p = Math.min((now - start) / duration, 1);
          const eased = 1 - Math.pow(1 - p, 3);
          const value = Math.round(target * eased);
          el.textContent = value + (suffix ? ' ' + suffix : '');
          if(p < 1) requestAnimationFrame(tick);
          else el.textContent = target + (suffix ? ' ' + suffix : '');
        }
        requestAnimationFrame(tick);
        counterObserver.unobserve(el);
      }
    });
  }, { threshold: 0.5 });
  statNums.forEach(el => counterObserver.observe(el));

  /* ---------- Active nav link on scroll ---------- */
  const sections = document.querySelectorAll('section[id]');
  const navAnchors = document.querySelectorAll('[data-nav]');
  const navObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      const id = entry.target.getAttribute('id');
      const link = document.querySelector(`.nav-links a[href="#${id}"]`);
      if(!link) return;
      if(entry.isIntersecting){
        navAnchors.forEach(a => a.style.color = '');
        link.style.color = '#fff';
      }
    });
  }, { threshold: 0.5 });
  sections.forEach(s => navObserver.observe(s));

  /* ---------- Back to top ---------- */
  const backToTop = document.getElementById('backToTop');
  backToTop.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
  });

  /* ---------- Scroll indicator click ---------- */
  const scrollIndicator = document.getElementById('scrollIndicator');
  scrollIndicator.addEventListener('click', () => {
    document.getElementById('about').scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth' });
  });

  /* ---------- Download CV ---------- */
  /* The button now links directly to Mahmodul_Hasan_Shanto_CV.pdf via the download attribute. */

  /* ---------- Contact form (front-end only demo) ---------- */
  const form = document.getElementById('contactForm');
  const formBtnText = document.getElementById('formBtnText');
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const original = formBtnText.textContent;
    formBtnText.textContent = 'Sending…';
    setTimeout(() => {
      formBtnText.textContent = 'Message Sent ✓';
      form.reset();
      setTimeout(() => { formBtnText.textContent = original; }, 2200);
    }, 900);
    // Hook this up to a real backend or a service like Formspree to actually deliver messages.
  });

})();

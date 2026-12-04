/**
 * ICETIS 2026 — Cinematic Scroll & Hero Animations
 * Uses GSAP + ScrollTrigger with clean IntersectionObserver fallback
 */

(function () {
  'use strict';

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reducedMotion) return;

  const hasGsap = typeof globalThis.gsap !== 'undefined' && typeof globalThis.ScrollTrigger !== 'undefined';

  if (hasGsap) {
    initGsapAnimations(globalThis.gsap, globalThis.ScrollTrigger);
  } else {
    initFallbackAnimations();
  }

  function initGsapAnimations(gsap, ScrollTrigger) {
    gsap.registerPlugin(ScrollTrigger);

    // 1. Hero Entrance Choreography
    const heroItems = document.querySelectorAll('.hero-anim');
    if (heroItems.length) {
      gsap.fromTo(
        heroItems,
        { opacity: 0, y: 18 },
        {
          opacity: 1,
          y: 0,
          duration: 0.62,
          stagger: 0.06,
          ease: 'power3.out',
          clearProps: 'transform'
        }
      );
    }

    // 2. Hero Decorative Orbit Parallax
    document.querySelectorAll('[data-parallax]').forEach((el) => {
      const speed = parseFloat(el.getAttribute('data-parallax')) || 0.1;
      gsap.to(el, {
        y: () => window.innerHeight * speed * -0.45,
        ease: 'none',
        scrollTrigger: {
          trigger: '#home',
          start: 'top top',
          end: 'bottom top',
          scrub: true
        }
      });
    });

    // 3. Standalone Section Headers & Featured Panels
    document.querySelectorAll('.reveal-item').forEach((el) => {
      gsap.fromTo(
        el,
        { opacity: 0, y: 34 },
        {
          opacity: 1,
          y: 0,
          duration: 0.85,
          ease: 'power3.out',
          clearProps: 'transform',
          scrollTrigger: {
            trigger: el,
            start: 'top 92%',
            toggleActions: 'play none none reverse'
          }
        }
      );
    });

    // 4. Staggered Grid Entrances (Pillars, Tracks, Timeline, Fees, Guidelines)
    const staggerContainers = [
      '.about-pillars',
      '.tracks-grid',
      '.timeline-wrapper',
      '.fees-grid',
      '.guidelines-checklist',
      '.helpdesk-grid'
    ];

    staggerContainers.forEach((selector) => {
      const container = document.querySelector(selector);
      if (!container) return;
      const items = container.querySelectorAll('.stagger-item');
      if (!items.length) return;

      gsap.fromTo(
        items,
        { opacity: 0, y: 32, scale: 0.97 },
        {
          opacity: 1,
          y: 0,
          scale: 1,
          duration: 0.78,
          stagger: 0.1,
          ease: 'power3.out',
          clearProps: 'transform',
          scrollTrigger: {
            trigger: container,
            start: 'top 90%',
            toggleActions: 'play none none reverse'
          }
        }
      );
    });

    // 5. Animated Vertical Timeline Progress Line
    const timeline = document.getElementById('datesTimeline');
    const progressLine = document.getElementById('timelineProgress');
    if (timeline && progressLine) {
      gsap.to(progressLine, {
        height: '100%',
        ease: 'none',
        scrollTrigger: {
          trigger: timeline,
          start: 'top 72%',
          end: 'bottom 65%',
          scrub: 0.4
        }
      });
    }

    // 6. Campus & Venue Image Scroll Parallax
    document.querySelectorAll('.parallax-img').forEach((img) => {
      gsap.fromTo(
        img,
        { yPercent: -6 },
        {
          yPercent: 6,
          ease: 'none',
          scrollTrigger: {
            trigger: img.parentElement,
            start: 'top bottom',
            end: 'bottom top',
            scrub: true
          }
        }
      );
    });
  }

  function initFallbackAnimations() {
    document.documentElement.classList.add('js-css-reveal');

    let lastY = window.scrollY;
    let dir = 'down';

    window.addEventListener(
      'scroll',
      () => {
        const currentY = window.scrollY;
        dir = currentY >= lastY ? 'down' : 'up';
        lastY = currentY;
        updateTimelineFallback();
      },
      { passive: true }
    );

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          const el = entry.target;
          if (entry.isIntersecting) {
            el.classList.toggle('reveal-from-top', dir === 'up');
            el.classList.add('is-revealed');
          } else {
            const rect = el.getBoundingClientRect();
            if (rect.bottom < -40) {
              el.classList.remove('is-revealed');
              el.classList.add('reveal-from-top');
            } else if (rect.top > window.innerHeight + 40) {
              el.classList.remove('is-revealed', 'reveal-from-top');
            }
          }
        });
      },
      { threshold: 0.1 }
    );

    document.querySelectorAll('.reveal-item, .stagger-item').forEach((el) => {
      observer.observe(el);
    });

    function updateTimelineFallback() {
      const timeline = document.getElementById('datesTimeline');
      const progressLine = document.getElementById('timelineProgress');
      if (!timeline || !progressLine) return;
      const rect = timeline.getBoundingClientRect();
      const total = Math.max(rect.height, 1);
      const passed = window.innerHeight * 0.7 - rect.top;
      const pct = Math.min(100, Math.max(0, (passed / total) * 100));
      progressLine.style.height = `${pct.toFixed(1)}%`;
    }
  }
})();

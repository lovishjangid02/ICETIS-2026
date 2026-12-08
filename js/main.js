/**
 * ICETIS 2026 — Arya College of Engineering, Jaipur
 * Core Engine: Lenis Smooth Scroll, Scroll Progress & Live Conference Countdown
 */

(function () {
  'use strict';

  const docEl = document.documentElement;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (id) => document.getElementById(id);

  // -------------------------------------------------------------------------
  // 1. LENIS SMOOTH SCROLLING
  // -------------------------------------------------------------------------
  let lenis = null;
  if (typeof globalThis.Lenis !== 'undefined' && !reducedMotion) {
    try {
      lenis = new globalThis.Lenis({
        duration: 1.15,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        smoothWheel: true,
        touchMultiplier: 1.4,
        wheelMultiplier: 1.0,
        infinite: false,
        autoRaf: false
      });

      if (typeof globalThis.ScrollTrigger !== 'undefined') {
        lenis.on('scroll', globalThis.ScrollTrigger.update);
      }
    } catch (err) {
      console.warn('Lenis initialization skipped:', err);
    }
  }

  // Expose shared utilities for animations.js & interactions.js
  window.ICETIS = {
    lenis,
    reducedMotion,
    scrollTo(targetEl, offset = -84) {
      if (!targetEl) return;
      if (lenis) {
        lenis.scrollTo(targetEl, { offset, duration: 1.1 });
      } else {
        const top = window.scrollY + targetEl.getBoundingClientRect().top + offset;
        window.scrollTo({ top, behavior: reducedMotion ? 'auto' : 'smooth' });
      }
    }
  };

  // -------------------------------------------------------------------------
  // 2. SCROLL PROGRESS LOOP (BACKGROUND REMAINS COMPLETELY STATIONARY)
  // -------------------------------------------------------------------------
  const progressBar = $('scrollProgressBar');

  function tick(now) {
    if (lenis) {
      lenis.raf(now);
    }

    const scrollY = lenis ? lenis.scroll : (window.scrollY || window.pageYOffset || 0);
    const maxScroll = Math.max(docEl.scrollHeight - window.innerHeight, 1);

    if (progressBar) {
      const pct = Math.min(100, Math.max(0, (scrollY / maxScroll) * 100));
      progressBar.style.width = `${pct.toFixed(2)}%`;
    }

    requestAnimationFrame(tick);
  }

  requestAnimationFrame(tick);

  // -------------------------------------------------------------------------
  // 3. LIVE COUNTDOWN TIMER TO START OF 23 DECEMBER 2026 (IST / Asia/Kolkata)
  // -------------------------------------------------------------------------
  const conferenceStart = new Date('2026-12-23T00:00:00+05:30').getTime();

  function updateCountdown() {
    const daysEl = $('days');
    const hoursEl = $('hours');
    const minutesEl = $('minutes');
    const secondsEl = $('seconds');
    const headingEl = $('countdownHeading');

    if (!daysEl || !hoursEl || !minutesEl || !secondsEl) return;

    const diff = conferenceStart - Date.now();
    if (diff <= 0) {
      daysEl.textContent = '00';
      hoursEl.textContent = '00';
      minutesEl.textContent = '00';
      secondsEl.textContent = '00';
      if (headingEl) headingEl.textContent = 'ICETIS 2026 Is In Session';
      return;
    }

    const totalSec = Math.floor(diff / 1000);
    const d = Math.floor(totalSec / 86400);
    const h = Math.floor((totalSec % 86400) / 3600);
    const m = Math.floor((totalSec % 3600) / 60);
    const s = totalSec % 60;

    const pad = (n) => (n < 10 ? `0${n}` : String(n));
    daysEl.textContent = pad(d);
    hoursEl.textContent = pad(h);
    minutesEl.textContent = pad(m);
    secondsEl.textContent = pad(s);
  }

  updateCountdown();
  setInterval(updateCountdown, 1000);
})();

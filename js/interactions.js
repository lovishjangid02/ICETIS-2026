/**
 * ICETIS 2026 — Navigation, Committee Filtering, Modals & Frontend Validation
 */

(function () {
  'use strict';

  const $ = (id) => document.getElementById(id);

  // -------------------------------------------------------------------------
  // 1. STICKY HEADER STATE & ACTIVE SECTION TRACKING
  // -------------------------------------------------------------------------
  const siteHeader = $('siteHeader');
  const navLinks = Array.from(document.querySelectorAll('.nav-links a[data-section]'));

  function updateHeaderState() {
    if (!siteHeader) return;
    siteHeader.classList.toggle('is-scrolled', window.scrollY > 36);
  }

  window.addEventListener('scroll', updateHeaderState, { passive: true });
  updateHeaderState();

  const trackedSections = navLinks
    .map((link) => document.getElementById(link.getAttribute('data-section')))
    .filter(Boolean);

  if (trackedSections.length) {
    const sectionObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const id = entry.target.id;
            navLinks.forEach((link) => {
              link.classList.toggle('active', link.getAttribute('data-section') === id);
            });
          }
        });
      },
      { rootMargin: '-35% 0px -50% 0px', threshold: 0.01 }
    );

    trackedSections.forEach((section) => sectionObserver.observe(section));
  }

  // Smooth anchor scrolling
  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener('click', (e) => {
      const href = anchor.getAttribute('href');
      if (!href || href === '#') return;
      const target = document.querySelector(href);
      if (target) {
        e.preventDefault();
        closeMobileDrawer();
        if (window.ICETIS && window.ICETIS.scrollTo) {
          window.ICETIS.scrollTo(target, href === '#home' ? 0 : -86);
        }
      }
    });
  });

  // -------------------------------------------------------------------------
  // 2. COMMITTEE CATEGORY FILTER TABS
  // -------------------------------------------------------------------------
  const filterChips = document.querySelectorAll('[data-comm-filter]');
  const commCards = document.querySelectorAll('[data-comm-category]');

  filterChips.forEach((chip) => {
    chip.addEventListener('click', () => {
      const selected = chip.getAttribute('data-comm-filter');

      filterChips.forEach((btn) => {
        const isCurrent = btn === chip;
        btn.classList.toggle('is-active', isCurrent);
        btn.setAttribute('aria-selected', String(isCurrent));
      });

      commCards.forEach((card) => {
        const matches = selected === 'all' || card.getAttribute('data-comm-category') === selected;
        card.classList.toggle('is-hidden', !matches);
      });

      if (typeof globalThis.ScrollTrigger !== 'undefined') {
        globalThis.ScrollTrigger.refresh();
      }
    });
  });

  // -------------------------------------------------------------------------
  // 3. MOBILE OFF-CANVAS DRAWER
  // -------------------------------------------------------------------------
  const mobileDrawer = $('mobileNavDrawer');
  const mobileMenuBtn = $('mobileMenuBtn');
  const closeDrawerBtn = $('closeDrawerBtn');

  function openMobileDrawer() {
    if (!mobileDrawer) return;
    mobileDrawer.classList.add('is-open');
    mobileDrawer.setAttribute('aria-hidden', 'false');
    if (mobileMenuBtn) mobileMenuBtn.setAttribute('aria-expanded', 'true');
    document.body.style.overflow = 'hidden';
    if (window.ICETIS && window.ICETIS.lenis) window.ICETIS.lenis.stop();
    if (closeDrawerBtn) closeDrawerBtn.focus();
  }

  function closeMobileDrawer() {
    if (!mobileDrawer || !mobileDrawer.classList.contains('is-open')) return;
    mobileDrawer.classList.remove('is-open');
    mobileDrawer.setAttribute('aria-hidden', 'true');
    if (mobileMenuBtn) {
      mobileMenuBtn.setAttribute('aria-expanded', 'false');
      mobileMenuBtn.focus();
    }
    document.body.style.overflow = '';
    if (window.ICETIS && window.ICETIS.lenis) window.ICETIS.lenis.start();
  }

  if (mobileMenuBtn) mobileMenuBtn.addEventListener('click', openMobileDrawer);
  if (closeDrawerBtn) closeDrawerBtn.addEventListener('click', closeMobileDrawer);
  if (mobileDrawer) {
    mobileDrawer.addEventListener('click', (e) => {
      if (e.target === mobileDrawer) closeMobileDrawer();
    });
  }

  // -------------------------------------------------------------------------
  // 4. REUSABLE MODALS (REGISTRATION QR & CALL FOR PAPER)
  // -------------------------------------------------------------------------
  const modals = {
    register: $('registerModal'),
    cfp: $('cfpModal')
  };
  let lastModalTrigger = null;

  function lockScroll() {
    document.documentElement.style.overflow = 'hidden';
    document.body.style.overflow = 'hidden';
    if (window.ICETIS && window.ICETIS.lenis) window.ICETIS.lenis.stop();
  }

  function unlockScroll() {
    document.documentElement.style.overflow = '';
    document.body.style.overflow = '';
    if (window.ICETIS && window.ICETIS.lenis) window.ICETIS.lenis.start();
  }

  function openModal(key, triggerEl) {
    const modal = modals[key];
    if (!modal) return;
    lastModalTrigger = triggerEl || document.activeElement;
    closeMobileDrawer();
    modal.classList.add('is-open');
    modal.setAttribute('aria-hidden', 'false');
    lockScroll();

    const focusTarget = modal.querySelector('input, select, .btn-qr-close, .modal-close-btn');
    if (focusTarget) {
      setTimeout(() => focusTarget.focus(), 60);
    }
  }

  function closeAllModals() {
    let anyClosed = false;
    Object.values(modals).forEach((modal) => {
      if (modal && modal.classList.contains('is-open')) {
        modal.classList.remove('is-open');
        modal.setAttribute('aria-hidden', 'true');
        anyClosed = true;
      }
    });
    if (anyClosed) {
      unlockScroll();
      if (lastModalTrigger && typeof lastModalTrigger.focus === 'function') {
        lastModalTrigger.focus();
      }
      lastModalTrigger = null;
    }
  }

  document.querySelectorAll('[data-open-modal]').forEach((trigger) => {
    trigger.addEventListener('click', (e) => {
      e.preventDefault();
      const modalKey = trigger.getAttribute('data-open-modal');
      openModal(modalKey, trigger);
    });
  });

  document.querySelectorAll('[data-close-modal]').forEach((btn) => {
    btn.addEventListener('click', closeAllModals);
  });

  Object.values(modals).forEach((modal) => {
    if (!modal) return;
    modal.addEventListener('click', (e) => {
      if (e.target === modal) closeAllModals();
    });
  });

  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeAllModals();
      closeMobileDrawer();
    }
  });

  // -------------------------------------------------------------------------
  // 5. TOAST NOTIFICATIONS & FRONTEND FORM VALIDATION
  // -------------------------------------------------------------------------
  const toastContainer = $('toastContainer');

  function showToast(message) {
    if (!toastContainer) return;
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.innerHTML = `<span class="toast-badge" aria-hidden="true">&#10003;</span><span>${message}</span>`;
    toastContainer.appendChild(toast);

    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateY(10px)';
      toast.style.transition = 'opacity 0.3s ease, transform 0.3s ease';
      setTimeout(() => toast.remove(), 300);
    }, 4500);
  }

  function validateForm(form) {
    let valid = true;
    const controls = form.querySelectorAll('input, select');

    controls.forEach((field) => {
      const group = field.closest('.form-group');
      const errEl = group ? group.querySelector('.form-error') : null;
      let msg = '';

      if (field.type === 'checkbox') {
        if (field.required && !field.checked) {
          msg = 'Please confirm the author guidelines checklist.';
        }
      } else if (field.required && !field.value.trim()) {
        msg = 'This field is required.';
      } else if (field.type === 'email' && field.value.trim()) {
        const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(field.value.trim());
        if (!emailOk) msg = 'Please enter a valid email address.';
      }

      field.classList.toggle('is-invalid', Boolean(msg));
      if (errEl) errEl.textContent = msg;
      if (msg) valid = false;
    });

    return valid;
  }

  const cfpForm = $('cfpForm');
  if (cfpForm) {
    cfpForm.addEventListener('submit', (e) => {
      e.preventDefault();
      if (!validateForm(cfpForm)) return;
      closeAllModals();
      showToast('Call for Paper checklist validated locally. Official submission portal link is pending.');
      cfpForm.reset();
    });
  }
  // -------------------------------------------------------------------------
  // 6. HERO "ICETIS 2026" BADGE DIRECT PDF DOWNLOAD
  // -------------------------------------------------------------------------
  const brochureBadge = $('icetisBrochureBadge');
  if (brochureBadge) {
    brochureBadge.addEventListener('click', async (e) => {
      const pdfUrl = brochureBadge.getAttribute('href');
      const fileName = brochureBadge.getAttribute('download') || 'ICETIS-2026-Brochure.pdf';
      if (!pdfUrl) return;

      // Use Blob download on HTTP(S) so browsers always save the PDF instead of opening a tab
      if (window.location.protocol === 'http:' || window.location.protocol === 'https:') {
        e.preventDefault();
        try {
          const response = await fetch(pdfUrl);
          if (!response.ok) throw new Error('PDF fetch failed');
          const buffer = await response.arrayBuffer();
          const blob = new Blob([buffer], { type: 'application/octet-stream' });
          const blobUrl = URL.createObjectURL(blob);

          const tempLink = document.createElement('a');
          tempLink.href = blobUrl;
          tempLink.download = fileName;
          tempLink.style.display = 'none';
          document.body.appendChild(tempLink);
          tempLink.click();
          tempLink.remove();

          setTimeout(() => URL.revokeObjectURL(blobUrl), 2000);
          showToast(`Downloading ${fileName}...`);
        } catch (_err) {
          // Fallback to native <a download> attribute if fetch fails
          const fallbackLink = document.createElement('a');
          fallbackLink.href = pdfUrl;
          fallbackLink.download = fileName;
          fallbackLink.style.display = 'none';
          document.body.appendChild(fallbackLink);
          fallbackLink.click();
          fallbackLink.remove();
        }
      } else {
        showToast(`Downloading ${fileName}...`);
      }
    });
  }
})();

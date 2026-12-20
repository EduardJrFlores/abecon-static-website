/**
 * ABECON 2027 — Core Interactions
 * 1. Real-time date-based countdown targeting Jan 27, 2027 (UTC+8)
 * 2. Sticky header scroll transition
 * 3. Accessible mobile navigation drawer (focus trap + Escape + scroll lock)
 * 4. Swap-ready past convention photo gallery + lightbox + Google Drive link handler
 * 5. Prototype route preview toast
 */
(function () {
  'use strict';

  const config = window.ABECON_CONFIG || {};
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  /* -----------------------------------------------------------------------
     1. STICKY HEADER SCROLL STATE
     ----------------------------------------------------------------------- */
  const header = document.getElementById('site-header');
  function updateHeaderState() {
    if (!header) return;
    header.classList.toggle('is-scrolled', window.scrollY > 44);
  }
  updateHeaderState();
  window.addEventListener('scroll', updateHeaderState, { passive: true });

  /* -----------------------------------------------------------------------
     2. REAL DATE-BASED COUNTDOWN (JAN 27, 2027 00:00:00 UTC+8)
     ----------------------------------------------------------------------- */
  const countdownSection = document.getElementById('countdown');
  const elDays = document.getElementById('cd-days');
  const elHours = document.getElementById('cd-hours');
  const elMinutes = document.getElementById('cd-minutes');
  const elSeconds = document.getElementById('cd-seconds');
  const elStatus = document.getElementById('countdown-status');

  const targetStart = new Date(config.eventStartIso || '2027-01-27T00:00:00+08:00').getTime();
  const targetEnd = new Date(config.eventEndIso || '2027-01-31T23:59:59+08:00').getTime();

  let countdownInterval = null;
  let countdownInView = true;
  const lastValues = { days: null, hours: null, minutes: null, seconds: null };

  function pad2(n) {
    return String(Math.max(0, Math.floor(n))).padStart(2, '0');
  }

  function setDigit(el, key, value) {
    if (!el || lastValues[key] === value) return;
    const isInitial = lastValues[key] === null;
    lastValues[key] = value;

    if (isInitial || prefersReducedMotion.matches) {
      el.textContent = value;
      return;
    }

    el.classList.add('is-ticking');
    window.setTimeout(() => {
      el.textContent = value;
      el.classList.remove('is-ticking');
    }, 110);
  }

  function renderCountdown() {
    const now = Date.now();
    const diff = targetStart - now;

    if (diff <= 0) {
      setDigit(elDays, 'days', '00');
      setDigit(elHours, 'hours', '00');
      setDigit(elMinutes, 'minutes', '00');
      setDigit(elSeconds, 'seconds', '00');

      if (elStatus) {
        elStatus.textContent =
          now <= targetEnd
            ? 'ABECON 2027 is happening now at the University of Southern Mindanao!'
            : 'Thank you for being part of ABECON 2027!';
        elStatus.classList.add('is-visible');
      }
      stopCountdown();
      return;
    }

    const totalSec = Math.floor(diff / 1000);
    const days = Math.floor(totalSec / 86400);
    const hours = Math.floor((totalSec % 86400) / 3600);
    const minutes = Math.floor((totalSec % 3600) / 60);
    const seconds = totalSec % 60;

    setDigit(elDays, 'days', pad2(days));
    setDigit(elHours, 'hours', pad2(hours));
    setDigit(elMinutes, 'minutes', pad2(minutes));
    setDigit(elSeconds, 'seconds', pad2(seconds));
  }

  function startCountdown() {
    renderCountdown();
    if (!countdownInterval && targetStart > Date.now()) {
      countdownInterval = window.setInterval(renderCountdown, 1000);
    }
  }

  function stopCountdown() {
    if (countdownInterval) {
      window.clearInterval(countdownInterval);
      countdownInterval = null;
    }
  }

  // Pause ticking when offscreen or tab hidden to save battery & CPU
  if ('IntersectionObserver' in window && countdownSection) {
    const cdObserver = new IntersectionObserver(
      (entries) => {
        countdownInView = entries[0].isIntersecting;
        if (countdownInView && !document.hidden) {
          startCountdown();
        } else {
          stopCountdown();
        }
      },
      { rootMargin: '120px 0px' }
    );
    cdObserver.observe(countdownSection);
  } else {
    startCountdown();
  }

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      stopCountdown();
    } else if (countdownInView) {
      startCountdown();
    }
  });

  // Render initial timestamp immediately so there is never a '--' flash
  renderCountdown();

  /* -----------------------------------------------------------------------
     3. ACCESSIBLE MOBILE NAVIGATION DRAWER
     ----------------------------------------------------------------------- */
  const menuToggle = document.getElementById('menu-toggle');
  const drawer = document.getElementById('mobile-drawer');
  const drawerBackdrop = document.getElementById('drawer-backdrop');
  const drawerClose = document.getElementById('drawer-close');
  let lastFocusedEl = null;

  function getFocusable(container) {
    return Array.from(
      container.querySelectorAll('a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])')
    );
  }

  function openDrawer() {
    if (!drawer || !drawerBackdrop) return;
    lastFocusedEl = document.activeElement;
    drawerBackdrop.hidden = false;
    requestAnimationFrame(() => {
      drawerBackdrop.classList.add('is-open');
      drawer.classList.add('is-open');
    });
    drawer.setAttribute('aria-hidden', 'false');
    menuToggle?.setAttribute('aria-expanded', 'true');
    document.body.style.overflow = 'hidden';
    drawerClose?.focus();
  }

  function closeDrawer() {
    if (!drawer || !drawerBackdrop) return;
    drawer.classList.remove('is-open');
    drawerBackdrop.classList.remove('is-open');
    drawer.setAttribute('aria-hidden', 'true');
    menuToggle?.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
    window.setTimeout(() => {
      if (!drawer.classList.contains('is-open')) {
        drawerBackdrop.hidden = true;
      }
    }, 300);
    if (lastFocusedEl && typeof lastFocusedEl.focus === 'function') {
      lastFocusedEl.focus();
    }
  }

  menuToggle?.addEventListener('click', openDrawer);
  drawerClose?.addEventListener('click', closeDrawer);
  drawerBackdrop?.addEventListener('click', closeDrawer);

  document.querySelectorAll('[data-close-drawer]').forEach((el) => {
    el.addEventListener('click', closeDrawer);
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (drawer?.classList.contains('is-open')) closeDrawer();
      if (lightbox?.classList.contains('is-open')) closeLightbox();
    }
    if (e.key === 'Tab' && drawer?.classList.contains('is-open')) {
      const focusables = getFocusable(drawer);
      if (!focusables.length) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
  });

  /* -----------------------------------------------------------------------
     4. PROTOTYPE TOAST & GOOGLE DRIVE LINK HANDLER
     ----------------------------------------------------------------------- */
  const toast = document.getElementById('proto-toast');
  const toastKicker = document.getElementById('proto-toast-kicker');
  const toastMsg = document.getElementById('proto-toast-msg');
  const toastClose = document.getElementById('proto-toast-close');
  let toastTimer = null;

  function showToast(kicker, message) {
    if (!toast || !toastKicker || !toastMsg) return;
    toastKicker.textContent = kicker;
    toastMsg.textContent = message;
    toast.classList.add('is-visible');
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(hideToast, 5500);
  }

  function hideToast() {
    toast?.classList.remove('is-visible');
  }

  toastClose?.addEventListener('click', hideToast);

  // Wire Google Drive CTAs to config URL
  const driveUrl = config.googleDriveGalleryUrl || '';
  const isPlaceholderDrive = !driveUrl || driveUrl.includes('REPLACE_WITH_OFFICIAL');
  document.querySelectorAll('[data-drive-link]').forEach((link) => {
    if (!isPlaceholderDrive) {
      link.setAttribute('href', driveUrl);
    } else {
      link.setAttribute('href', '#gallery');
      link.removeAttribute('target');
      link.addEventListener('click', (e) => {
        e.preventDefault();
        showToast(
          'Google Drive Photo Archive',
          'Placeholder link active — set `googleDriveGalleryUrl` in js/config.js once the official PSABE-PPG Drive folder URL is supplied.'
        );
      });
    }
  });

  // Wire prototype route buttons/cards cleanly so clicks feel alive
  document.querySelectorAll('[data-route]').forEach((el) => {
    el.addEventListener('click', (e) => {
      const routeKey = el.getAttribute('data-route');
      const info = config.routes?.[routeKey];
      if (!info) return;
      e.preventDefault();
      showToast(info.title, info.message);
    });
  });

  /* -----------------------------------------------------------------------
     5. SWAP-READY GALLERY PHOTOS & LIGHTBOX PREVIEW
     ----------------------------------------------------------------------- */
  const lightbox = document.getElementById('lightbox');
  const lightboxImg = document.getElementById('lightbox-img');
  const lightboxTitle = document.getElementById('lightbox-title');
  const lightboxClose = document.getElementById('lightbox-close');

  function openLightbox(src, title) {
    if (!lightbox || !lightboxImg || !lightboxTitle) return;
    lightboxImg.src = src;
    lightboxImg.alt = title;
    lightboxTitle.textContent = title;
    lightbox.classList.add('is-open');
    lightbox.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    lightboxClose?.focus();
  }

  function closeLightbox() {
    if (!lightbox) return;
    lightbox.classList.remove('is-open');
    lightbox.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }

  lightboxClose?.addEventListener('click', closeLightbox);
  lightbox?.addEventListener('click', (e) => {
    if (e.target === lightbox) closeLightbox();
  });

  // Optional swap-ready featured merchandise image from js/config.js
  const merchStage = document.querySelector('[data-merch-media]');
  if (merchStage && config.featuredMerch?.src) {
    const img = document.createElement('img');
    img.className = 'merch-spotlight__img';
    img.src = config.featuredMerch.src;
    img.alt = config.featuredMerch.alt || config.featuredMerch.name || 'Official ABECON 2027 Merchandise';
    img.loading = 'lazy';
    merchStage.prepend(img);
    merchStage.classList.add('has-photo');
  }

  (config.pastConventionPhotos || []).forEach((photo) => {
    const slotEl = document.querySelector(`[data-slot-id="${photo.slotId}"]`);
    if (!slotEl) return;

    if (photo.src) {
      const img = document.createElement('img');
      img.className = 'gallery-slot__photo';
      img.src = photo.src;
      img.alt = photo.alt || photo.caption;
      img.loading = 'lazy';
      slotEl.prepend(img);
      slotEl.classList.add('has-photo');
    }

    const handleSlotActivate = () => {
      if (photo.src) {
        openLightbox(photo.src, photo.caption);
      } else {
        showToast(
          `Gallery ${photo.slotId.toUpperCase()} — Swap-Ready Slot`,
          `Drop a verified past-convention photo into assets/gallery/ and set its path for "${photo.slotId}" in js/config.js.`
        );
      }
    };

    slotEl.addEventListener('click', handleSlotActivate);
    slotEl.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        handleSlotActivate();
      }
    });
  });
})();

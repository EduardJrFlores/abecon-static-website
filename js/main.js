/**
 * ABECON 2027 — Core Interactions
 * 1. Sticky header scroll state + 4-pillar scroll progress bar
 * 2. Real-time date-based countdown targeting Jan 27, 2027 (UTC+8)
 * 3. Accessible mobile navigation drawer (focus trap + Escape + scroll lock)
 * 4. Past-convention photo gallery + Lightbox + Google Drive archive link
 * 5. Subtle preview notice for non-homepage portal links
 */
(function () {
  'use strict';

  const config = window.ABECON_CONFIG || {};

  /* -----------------------------------------------------------------------
     1. STICKY HEADER & SCROLL PROGRESS BAR
     ----------------------------------------------------------------------- */
  const header = document.getElementById('site-header');
  const progressBar = document.getElementById('scroll-progress');
  let headerRaf = null;

  function syncHeaderAndProgress() {
    headerRaf = null;
    const y = window.scrollY;
    if (header) header.classList.toggle('is-scrolled', y > 44);
    if (progressBar) {
      const maxScroll = Math.max(document.documentElement.scrollHeight - window.innerHeight, 1);
      const ratio = Math.max(0, Math.min(1, y / maxScroll));
      progressBar.style.transform = `scaleX(${ratio.toFixed(4)})`;
    }
  }

  function requestHeaderSync() {
    if (!headerRaf) headerRaf = window.requestAnimationFrame(syncHeaderAndProgress);
  }

  syncHeaderAndProgress();
  window.addEventListener('scroll', requestHeaderSync, { passive: true });
  window.addEventListener('resize', requestHeaderSync, { passive: true });

  /* -----------------------------------------------------------------------
     2. LIVE COUNTDOWN (JAN 27, 2027 00:00:00 UTC+8)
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

  function pad2(n) {
    return String(Math.max(0, Math.floor(n))).padStart(2, '0');
  }

  function renderCountdown() {
    const now = Date.now();
    const diff = targetStart - now;

    if (diff <= 0) {
      if (elDays) elDays.textContent = '00';
      if (elHours) elHours.textContent = '00';
      if (elMinutes) elMinutes.textContent = '00';
      if (elSeconds) elSeconds.textContent = '00';
      if (elStatus) {
        elStatus.textContent =
          now <= targetEnd
            ? 'ABECON 2027 is happening now at University of Southern Mindanao.'
            : 'Thank you for joining us at ABECON 2027.';
        elStatus.classList.add('is-visible');
      }
      stopCountdown();
      return;
    }

    const totalSec = Math.floor(diff / 1000);
    if (elDays) elDays.textContent = pad2(Math.floor(totalSec / 86400));
    if (elHours) elHours.textContent = pad2(Math.floor((totalSec % 86400) / 3600));
    if (elMinutes) elMinutes.textContent = pad2(Math.floor((totalSec % 3600) / 60));
    if (elSeconds) elSeconds.textContent = pad2(totalSec % 60);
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

  if ('IntersectionObserver' in window && countdownSection) {
    const cdObserver = new IntersectionObserver(
      (entries) => {
        countdownInView = entries[0]?.isIntersecting ?? true;
        if (countdownInView && !document.hidden) startCountdown();
        else stopCountdown();
      },
      { rootMargin: '120px 0px' }
    );
    cdObserver.observe(countdownSection);
  } else {
    startCountdown();
  }

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) stopCountdown();
    else if (countdownInView) startCountdown();
  });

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
    if (menuToggle) menuToggle.setAttribute('aria-expanded', 'true');
    document.body.style.overflow = 'hidden';
    if (drawerClose) drawerClose.focus();
  }

  function closeDrawer() {
    if (!drawer || !drawerBackdrop) return;
    drawer.classList.remove('is-open');
    drawerBackdrop.classList.remove('is-open');
    drawer.setAttribute('aria-hidden', 'true');
    if (menuToggle) menuToggle.setAttribute('aria-expanded', 'false');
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

  if (menuToggle) menuToggle.addEventListener('click', openDrawer);
  if (drawerClose) drawerClose.addEventListener('click', closeDrawer);
  if (drawerBackdrop) drawerBackdrop.addEventListener('click', closeDrawer);
  document.querySelectorAll('[data-close-drawer]').forEach((el) => {
    el.addEventListener('click', closeDrawer);
  });

  /* -----------------------------------------------------------------------
     4. LIGHTBOX & GALLERY PHOTO HYDRATION
     ----------------------------------------------------------------------- */
  const lightbox = document.getElementById('lightbox');
  const lightboxImg = document.getElementById('lightbox-img');
  const lightboxTitle = document.getElementById('lightbox-title');
  const lightboxCounter = document.getElementById('lightbox-counter');
  const lightboxClose = document.getElementById('lightbox-close');
  const lightboxPrev = document.getElementById('lightbox-prev');
  const lightboxNext = document.getElementById('lightbox-next');

  const galleryPhotos = [];
  let currentPhotoIndex = 0;
  let lastLightboxTrigger = null;

  function renderLightboxPhoto(index, animateSwitch) {
    if (!galleryPhotos.length || !lightboxImg || !lightboxTitle) return;
    const total = galleryPhotos.length;
    currentPhotoIndex = ((index % total) + total) % total;
    const item = galleryPhotos[currentPhotoIndex];

    const applyPhoto = () => {
      lightboxImg.src = item.src;
      lightboxImg.alt = item.alt || item.caption;
      lightboxTitle.textContent = item.caption;
      if (lightboxCounter) {
        lightboxCounter.textContent = `${pad2(currentPhotoIndex + 1)} / ${pad2(total)}`;
      }
      if (animateSwitch) {
        requestAnimationFrame(() => lightboxImg.classList.remove('is-switching'));
      }
    };

    if (animateSwitch) {
      lightboxImg.classList.add('is-switching');
      window.setTimeout(applyPhoto, 90);
    } else {
      applyPhoto();
    }
  }

  function openLightboxAt(index, triggerEl) {
    if (!lightbox || !galleryPhotos.length) return;
    lastLightboxTrigger = triggerEl || document.activeElement;
    renderLightboxPhoto(index, false);
    lightbox.classList.add('is-open');
    lightbox.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    if (lightboxClose) lightboxClose.focus();
  }

  function stepLightbox(delta) {
    if (!lightbox || !lightbox.classList.contains('is-open') || galleryPhotos.length < 2) return;
    renderLightboxPhoto(currentPhotoIndex + delta, true);
  }

  function closeLightbox() {
    if (!lightbox) return;
    lightbox.classList.remove('is-open');
    lightbox.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    if (lastLightboxTrigger && typeof lastLightboxTrigger.focus === 'function') {
      lastLightboxTrigger.focus();
    }
  }

  if (lightboxClose) lightboxClose.addEventListener('click', closeLightbox);
  if (lightboxPrev) lightboxPrev.addEventListener('click', () => stepLightbox(-1));
  if (lightboxNext) lightboxNext.addEventListener('click', () => stepLightbox(1));
  if (lightbox) {
    lightbox.addEventListener('click', (e) => {
      if (e.target === lightbox) closeLightbox();
    });
  }

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (drawer && drawer.classList.contains('is-open')) closeDrawer();
      if (lightbox && lightbox.classList.contains('is-open')) closeLightbox();
    }
    if (lightbox && lightbox.classList.contains('is-open')) {
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        stepLightbox(-1);
        return;
      }
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        stepLightbox(1);
        return;
      }
    }
    if (e.key === 'Tab' && drawer && drawer.classList.contains('is-open')) {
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

  // Wire Google Drive archive CTA
  if (config.googleDriveGalleryUrl) {
    document.querySelectorAll('[data-drive-link]').forEach((link) => {
      link.setAttribute('href', config.googleDriveGalleryUrl);
    });
  }

  // Optional featured merchandise photo
  const merchStage = document.querySelector('[data-merch-media]');
  if (merchStage && config.featuredMerch && config.featuredMerch.src) {
    const img = document.createElement('img');
    img.className = 'merch-spotlight__img';
    img.src = config.featuredMerch.src;
    img.alt = config.featuredMerch.alt || config.featuredMerch.name || 'Official ABECON 2027 Merchandise';
    img.loading = 'lazy';
    merchStage.prepend(img);
    merchStage.classList.add('has-photo');
  }

  // Populate past-convention masonry gallery slots
  (config.pastConventionPhotos || []).forEach((photo) => {
    const slotEl = document.querySelector(`[data-slot-id="${photo.slotId}"]`);
    if (!slotEl || !photo.src) return;

    const photoIndex = galleryPhotos.length;
    galleryPhotos.push({
      src: photo.src,
      caption: photo.caption || '',
      alt: photo.alt || photo.caption || 'Past PSABE convention photo',
    });

    const img = document.createElement('img');
    img.className = 'gallery-slot__photo';
    img.src = photo.src;
    img.alt = photo.alt || photo.caption;
    img.loading = 'lazy';
    if (photo.objectPosition) img.style.objectPosition = photo.objectPosition;
    slotEl.prepend(img);
    slotEl.classList.add('has-photo');

    const captionEl = slotEl.querySelector('.gallery-slot__caption');
    if (captionEl && photo.caption) captionEl.textContent = photo.caption;

    slotEl.addEventListener('click', () => openLightboxAt(photoIndex, slotEl));
  });

  /* -----------------------------------------------------------------------
     5. SUBTLE PREVIEW NOTICE FOR NON-HOMEPAGE PORTAL LINKS
     ----------------------------------------------------------------------- */
  const previewToast = document.getElementById('preview-toast');
  let toastTimer = null;

  function showPreviewNotice(msg) {
    if (!previewToast) return;
    previewToast.textContent = msg;
    previewToast.classList.add('is-visible');
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => {
      previewToast.classList.remove('is-visible');
    }, 4000);
  }

  document.querySelectorAll('[data-route]').forEach((el) => {
    el.addEventListener('click', (e) => {
      e.preventDefault();
      showPreviewNotice(
        config.previewMessage ||
          'Public Homepage Preview — The full ABECON 2027 delegate portal will launch soon.'
      );
    });
  });
})();

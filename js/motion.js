/**
 * ABECON 2027 — Smooth Scrolling, 5-Layer Hero Parallax, Botanical Drift & Minimal Card Tilt
 * Respects OS prefers-reduced-motion natively.
 */
(function () {
  'use strict';

  const STORAGE_KEY = 'abecon-motion-pref';
  const root = document.documentElement;
  const reduceMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  const finePointerQuery = window.matchMedia('(hover: hover) and (pointer: fine)');

  function readSavedPref() {
    try {
      return window.localStorage.getItem(STORAGE_KEY);
    } catch (_) {
      return null;
    }
  }

  function savePref(value) {
    try {
      window.localStorage.setItem(STORAGE_KEY, value);
    } catch (_) {
      // Ignore storage failures in restricted contexts
    }
  }

  const savedPref = readSavedPref();
  let isReduced =
    savedPref === 'full'
      ? false
      : savedPref === 'reduced'
        ? true
        : reduceMotionQuery.matches;

  root.setAttribute('data-motion', isReduced ? 'reduced' : 'full');

  let effectsBooted = false;

  // Show branded prompt once per device ONLY when OS reduced-motion is enabled and user hasn't chosen yet
  const motionPrompt = document.getElementById('motion-prompt');
  const btnEnableMotion = document.getElementById('motion-prompt-enable');
  const btnKeepReduced = document.getElementById('motion-prompt-keep');

  if (motionPrompt && savedPref === null && reduceMotionQuery.matches) {
    motionPrompt.hidden = false;

    btnEnableMotion?.addEventListener('click', () => {
      savePref('full');
      isReduced = false;
      root.setAttribute('data-motion', 'full');
      motionPrompt.hidden = true;
      bootMotionEffects();
    });

    btnKeepReduced?.addEventListener('click', () => {
      savePref('reduced');
      isReduced = true;
      root.setAttribute('data-motion', 'reduced');
      motionPrompt.hidden = true;
    });
  }

  /* -----------------------------------------------------------------------
     1. SMOOTH DESKTOP WHEEL MOMENTUM + EASED ANCHOR / HOME SCROLLING
     ----------------------------------------------------------------------- */
  let currentY = window.scrollY;
  let targetY = window.scrollY;
  let scrollRaf = null;
  let isProgrammatic = false;

  function getMaxScroll() {
    return Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
  }

  function isOverlayOpen() {
    const drawer = document.getElementById('mobile-drawer');
    const lightbox = document.getElementById('lightbox');
    return Boolean(
      (drawer && drawer.classList.contains('is-open')) ||
        (lightbox && lightbox.classList.contains('is-open'))
    );
  }

  function stepScroll() {
    const diff = targetY - currentY;
    if (Math.abs(diff) < 0.6) {
      currentY = targetY;
      isProgrammatic = true;
      window.scrollTo(0, currentY);
      isProgrammatic = false;
      scrollRaf = null;
      return;
    }
    currentY += diff * 0.12;
    isProgrammatic = true;
    window.scrollTo(0, currentY);
    isProgrammatic = false;
    scrollRaf = window.requestAnimationFrame(stepScroll);
  }

  function smoothScrollTo(destY) {
    if (isReduced || !finePointerQuery.matches) {
      window.scrollTo({ top: Math.max(0, destY), behavior: isReduced ? 'auto' : 'smooth' });
      return;
    }
    currentY = window.scrollY;
    targetY = Math.max(0, Math.min(getMaxScroll(), destY));
    if (!scrollRaf) scrollRaf = window.requestAnimationFrame(stepScroll);
  }

  if (finePointerQuery.matches) {
    window.addEventListener(
      'wheel',
      (e) => {
        if (isReduced || isOverlayOpen() || e.ctrlKey || e.defaultPrevented) return;
        e.preventDefault();
        if (!scrollRaf) {
          currentY = window.scrollY;
          targetY = window.scrollY;
        }
        const mult = e.deltaMode === 1 ? 36 : e.deltaMode === 2 ? window.innerHeight : 1;
        targetY = Math.max(0, Math.min(getMaxScroll(), targetY + e.deltaY * mult));
        if (!scrollRaf) scrollRaf = window.requestAnimationFrame(stepScroll);
      },
      { passive: false }
    );

    window.addEventListener(
      'scroll',
      () => {
        if (!isProgrammatic && !scrollRaf) {
          currentY = window.scrollY;
          targetY = window.scrollY;
        }
      },
      { passive: true }
    );
  }

  // Smooth scroll to top when clicking Home or brand lockup
  document.querySelectorAll('[data-scroll-top]').forEach((el) => {
    el.addEventListener('click', (e) => {
      e.preventDefault();
      smoothScrollTo(0);
    });
  });

  // Smooth scroll for in-page section anchors (#about, etc.)
  document.addEventListener('click', (e) => {
    const anchor = e.target.closest && e.target.closest('a[href^="#"]');
    if (!anchor || anchor.hasAttribute('data-route') || anchor.hasAttribute('data-scroll-top')) return;
    const hash = anchor.getAttribute('href');
    if (!hash || hash.length < 2) return;
    const targetEl = document.querySelector(hash);
    if (!targetEl) return;
    e.preventDefault();
    const headerOffset = 72;
    const rectTop = targetEl.getBoundingClientRect().top + window.scrollY - headerOffset;
    smoothScrollTo(rectTop);
  });

  /* -----------------------------------------------------------------------
     2–4. PARALLAX, 3D CARD TILT & SCROLL REVEALS (BOOTABLE ON FIRST CHOICE)
     ----------------------------------------------------------------------- */
  function bootMotionEffects() {
    if (effectsBooted || isReduced) return;
    effectsBooted = true;

    const heroEl = document.getElementById('hero');
    const aboutEl = document.getElementById('about');

    if (heroEl) {
    const heroContent = heroEl.querySelector('.hero__content');
    const dawnGlow = heroEl.querySelector('.hero__dawn-glow');
    const droneLayer = heroEl.querySelector('.hero__drone-layer');
    const mountainLayer = heroEl.querySelector('[data-parallax-mountain]');
    const hillBackLayer = heroEl.querySelector('[data-parallax-hill-back]');
    const tractorLayer = heroEl.querySelector('[data-parallax-tractor]');
    const hillFrontLayer = heroEl.querySelector('[data-parallax-hill-front]');
    const aboutRice = document.querySelector('[data-about-rice]');
    const aboutCacao = document.querySelector('[data-about-cacao]');

    let rafId = null;
    let targetPx = 0;
    let targetPy = 0;
    let curPx = 0;
    let curPy = 0;
    let curHeroProg = 0;
    let targetHeroProg = 0;
    let curAboutProg = 0;
    let targetAboutProg = 0;

    function sampleTargets() {
      const rect = heroEl.getBoundingClientRect();
      targetHeroProg = Math.max(0, Math.min(1.25, -rect.top / Math.max(rect.height, 1)));
      if (aboutEl) {
        const aRect = aboutEl.getBoundingClientRect();
        const vh = Math.max(window.innerHeight, 1);
        const centerOffset = (vh * 0.5 - (aRect.top + aRect.height * 0.5)) / vh;
        targetAboutProg = Math.max(-1, Math.min(1, centerOffset));
      }
    }

    function renderParallax() {
      const isDesktop = window.innerWidth >= 768;
      const amp = isDesktop ? 1 : 0.45;
      const pAmp = isDesktop ? 1 : 0;

      curHeroProg += (targetHeroProg - curHeroProg) * 0.14;
      curAboutProg += (targetAboutProg - curAboutProg) * 0.12;
      curPx += (targetPx - curPx) * 0.085;
      curPy += (targetPy - curPy) * 0.085;

      const p = curHeroProg;

      if (dawnGlow) {
        const y = p * 120 * amp + curPy * 14 * pAmp;
        const s = 1 + p * 0.18 * amp;
        dawnGlow.style.transform = `translate3d(calc(-50% + ${(curPx * 14 * pAmp).toFixed(1)}px), calc(-38% + ${y.toFixed(1)}px), 0) scale(${s.toFixed(3)})`;
      }
      if (heroContent) {
        heroContent.style.transform = `translate3d(0, ${(p * 72 * amp).toFixed(1)}px, 0)`;
        heroContent.style.opacity = Math.max(0.18, 1 - p * 0.82).toFixed(3);
      }
      if (mountainLayer) {
        const y = p * 145 * amp + curPy * 8 * pAmp;
        const x = curPx * -10 * pAmp;
        mountainLayer.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) scale(${(1 + p * 0.03 * amp).toFixed(3)})`;
      }
      if (hillBackLayer) {
        const y = p * 64 * amp + curPy * 10 * pAmp;
        const x = curPx * -16 * pAmp;
        hillBackLayer.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) scale(${(1.03 + p * 0.04 * amp).toFixed(3)})`;
      }
      if (tractorLayer) {
        const y = p * 64 * amp + curPy * 10 * pAmp;
        const x = p * 52 * amp + curPx * -18 * pAmp;
        tractorLayer.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) scale(${(1.03 + p * 0.04 * amp).toFixed(3)})`;
      }
      if (hillFrontLayer) {
        const y = p * 4 * amp;
        const x = curPx * -22 * pAmp;
        hillFrontLayer.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) scale(${(1.035 + p * 0.045 * amp).toFixed(3)})`;
      }
      if (droneLayer) {
        const y = p * -175 * amp + curPy * 28 * pAmp;
        const x = p * 68 * amp + curPx * 36 * pAmp;
        const rot = p * 9 * amp + curPx * 5 * pAmp;
        droneLayer.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) rotate(${rot.toFixed(2)}deg)`;
      }
      if (aboutRice) {
        const ry = curAboutProg * -18 * amp;
        const rRot = -10 + curAboutProg * -4 * amp;
        aboutRice.style.transform = `translate3d(0, ${ry.toFixed(1)}px, 0) rotate(${rRot.toFixed(2)}deg)`;
      }
      if (aboutCacao) {
        const cy = curAboutProg * 16 * amp;
        const cRot = 12 + curAboutProg * 5 * amp;
        aboutCacao.style.transform = `translate3d(0, ${cy.toFixed(1)}px, 0) rotate(${cRot.toFixed(2)}deg)`;
      }

      const settled =
        Math.abs(targetHeroProg - curHeroProg) < 0.0008 &&
        Math.abs(targetAboutProg - curAboutProg) < 0.0008 &&
        Math.abs(targetPx - curPx) < 0.002 &&
        Math.abs(targetPy - curPy) < 0.002;

      if (!settled) {
        rafId = window.requestAnimationFrame(renderParallax);
      } else {
        rafId = null;
      }
    }

    function kick() {
      sampleTargets();
      if (!rafId) rafId = window.requestAnimationFrame(renderParallax);
    }

    sampleTargets();
    curHeroProg = targetHeroProg;
    curAboutProg = targetAboutProg;
    renderParallax();

    window.addEventListener('scroll', kick, { passive: true });
    window.addEventListener('resize', kick, { passive: true });

    if (finePointerQuery.matches) {
      heroEl.addEventListener(
        'pointermove',
        (e) => {
          const rect = heroEl.getBoundingClientRect();
          targetPx = Math.max(-0.5, Math.min(0.5, (e.clientX - rect.left) / rect.width - 0.5));
          targetPy = Math.max(-0.5, Math.min(0.5, (e.clientY - rect.top) / rect.height - 0.5));
          if (!rafId) rafId = window.requestAnimationFrame(renderParallax);
        },
        { passive: true }
      );
      heroEl.addEventListener(
        'pointerleave',
        () => {
          targetPx = 0;
          targetPy = 0;
          if (!rafId) rafId = window.requestAnimationFrame(renderParallax);
        },
        { passive: true }
      );
    }
  }

  /* -----------------------------------------------------------------------
     3. MINIMAL 3D HOVER TILT + SOFT GLARE (PAGEANT + 3 PLAN CARDS)
     ----------------------------------------------------------------------- */
  if (finePointerQuery.matches) {
    const MAX_TILT_X = 3.5;
    const MAX_TILT_Y = 4.2;

    document.querySelectorAll('[data-tilt-card]').forEach((card) => {
      let rafId = null;
      let targetRx = 0;
      let targetRy = 0;
      let curRx = 0;
      let curRy = 0;
      let hovering = false;

      function animate() {
        curRx += (targetRx - curRx) * 0.14;
        curRy += (targetRy - curRy) * 0.14;
        const liftY = hovering ? -4 : 0;
        const scale = hovering ? 1.008 : 1;

        card.style.transform = `perspective(1100px) rotateX(${curRx.toFixed(2)}deg) rotateY(${curRy.toFixed(2)}deg) translate3d(0, ${liftY}px, 0) scale(${scale})`;

        if (hovering || Math.abs(targetRx - curRx) > 0.04 || Math.abs(targetRy - curRy) > 0.04) {
          rafId = window.requestAnimationFrame(animate);
        } else {
          rafId = null;
          card.style.transform = '';
          card.classList.remove('is-tilting');
        }
      }

      card.addEventListener(
        'pointerenter',
        () => {
          hovering = true;
          card.classList.add('is-tilting', 'is-hovering');
          if (!rafId) rafId = window.requestAnimationFrame(animate);
        },
        { passive: true }
      );

      card.addEventListener(
        'pointermove',
        (e) => {
          const rect = card.getBoundingClientRect();
          const relX = (e.clientX - rect.left) / rect.width;
          const relY = (e.clientY - rect.top) / rect.height;
          targetRy = (relX - 0.5) * MAX_TILT_Y * 2;
          targetRx = -(relY - 0.5) * MAX_TILT_X * 2;
          card.style.setProperty('--glow-x', `${(relX * 100).toFixed(1)}%`);
          card.style.setProperty('--glow-y', `${(relY * 100).toFixed(1)}%`);
          if (!rafId) rafId = window.requestAnimationFrame(animate);
        },
        { passive: true }
      );

      card.addEventListener(
        'pointerleave',
        () => {
          hovering = false;
          targetRx = 0;
          targetRy = 0;
          card.classList.remove('is-hovering');
          if (!rafId) rafId = window.requestAnimationFrame(animate);
        },
        { passive: true }
      );
    });
  }

  /* -----------------------------------------------------------------------
     4. SMOOTH STAGGERED SCROLL REVEALS
     ----------------------------------------------------------------------- */
  if ('IntersectionObserver' in window) {
    root.classList.add('is-reveal-armed');

    document.querySelectorAll('[data-reveal-group]').forEach((group) => {
      const items = group.querySelectorAll('[data-reveal-item]');
      items.forEach((item, idx) => {
        item.style.setProperty('--reveal-delay', `${Math.min(idx, 6) * 70}ms`);
      });
    });

    const obs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const el = entry.target;
          if (el.hasAttribute('data-reveal-group')) {
            el.querySelectorAll('[data-reveal-item]').forEach((child) => {
              child.classList.add('is-revealed');
            });
          } else {
            el.classList.add('is-revealed');
          }
          obs.unobserve(el);
        });
      },
      { threshold: 0.08, rootMargin: '0px 0px -40px 0px' }
    );

    document.querySelectorAll('[data-reveal], [data-reveal-group]').forEach((el) => {
      obs.observe(el);
    });
  }
  } // end bootMotionEffects

  if (!isReduced) {
    bootMotionEffects();
  }
})();

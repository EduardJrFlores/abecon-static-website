/**
 * ABECON 2027 — Motion, Multi-Layer Scroll Parallax & 3D Hover Tilt Engine
 * - Silky 60fps scroll-linked hero parallax (works both online & offline in Laragon!)
 * - Supports separated hero layers (mountain / hills / tractor) as soon as added
 * - Tactile 3D Mouse Hover Tilt + spotlight glare + Z-depth inner parallax on Explore ABECON cards
 * - GSAP 3 + ScrollTrigger staggered reveals with graceful IntersectionObserver fallback
 * - Accessible Full / Reduced Motion toggle (with `prototypeForceMotionPreview` option in js/config.js)
 */
(function () {
  'use strict';

  const config = window.ABECON_CONFIG || {};
  const root = document.documentElement;
  const reduceMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  const desktopPointerQuery = window.matchMedia('(hover: hover) and (pointer: fine)');

  const motionToggleBtn = document.getElementById('motion-toggle');
  const motionToggleLabel = document.getElementById('motion-toggle-label');

  // Resolve initial motion state: saved user choice -> prototype preview flag -> OS preference
  const savedPref = window.sessionStorage ? window.sessionStorage.getItem('abecon-motion') : null;
  let isReduced =
    savedPref === 'reduced'
      ? true
      : savedPref === 'full'
        ? false
        : config.prototypeForceMotionPreview
          ? false
          : reduceMotionQuery.matches;

  function applyMotionState() {
    root.setAttribute('data-motion', isReduced ? 'reduced' : 'full');
    if (motionToggleBtn) {
      motionToggleBtn.setAttribute('aria-pressed', String(isReduced));
    }
    if (motionToggleLabel) {
      motionToggleLabel.textContent = isReduced ? 'Motion: Reduced' : 'Motion: On';
    }
    if (isReduced) {
      resetAllTransforms();
    } else {
      window.dispatchEvent(new Event('scroll'));
    }
  }

  function resetAllTransforms() {
    document
      .querySelectorAll('.hero__content, .hero__dawn-glow, .hero__drone-layer, [data-parallax-mountain], [data-parallax-hill-back], [data-parallax-tractor], [data-parallax-hill-front]')
      .forEach((el) => {
        el.style.transform = '';
        el.style.opacity = '';
      });
    document.querySelectorAll('[data-tilt-card]').forEach((card) => {
      card.classList.remove('is-tilting');
      card.style.transform = '';
      card.style.setProperty('--tilt-x', '0px');
      card.style.setProperty('--tilt-y', '0px');
    });
  }

  motionToggleBtn?.addEventListener('click', () => {
    isReduced = !isReduced;
    try {
      window.sessionStorage.setItem('abecon-motion', isReduced ? 'reduced' : 'full');
    } catch (_) {
      // Ignore storage errors in private mode
    }
    applyMotionState();
  });

  /* -----------------------------------------------------------------------
     1. CONTINUOUS 60FPS 5-LAYER HERO SCROLL + POINTER PARALLAX
     ----------------------------------------------------------------------- */
  function initHeroScrollParallax() {
    const heroEl = document.getElementById('hero');
    if (!heroEl) return;

    const heroContent = heroEl.querySelector('.hero__content');
    const dawnGlow = heroEl.querySelector('.hero__dawn-glow');
    const droneLayer = heroEl.querySelector('.hero__drone-layer');
    const mountainLayer = heroEl.querySelector('[data-parallax-mountain]');
    const hillBackLayer = heroEl.querySelector('[data-parallax-hill-back]');
    const tractorLayer = heroEl.querySelector('[data-parallax-tractor]');
    const hillFrontLayer = heroEl.querySelector('[data-parallax-hill-front]');

    let ticking = false;
    let targetPx = 0; // normalized pointer -0.5..0.5
    let targetPy = 0;
    let curPx = 0;
    let curPy = 0;
    let pointerRaf = null;

    function updateParallax() {
      ticking = false;
      if (isReduced) return;

      const rect = heroEl.getBoundingClientRect();
      const heroH = Math.max(rect.height, 1);
      const progress = Math.max(0, Math.min(1.25, -rect.top / heroH));
      const isDesktop = window.innerWidth >= 768;
      const amp = isDesktop ? 1 : 0.45;
      const pAmp = isDesktop ? 1 : 0;

      // Layer 0: Warm golden dawn halo drifts slowly downward behind Mt. Apo
      if (dawnGlow) {
        const glowY = progress * 120 * amp + curPy * 14 * pAmp;
        const glowScale = 1 + progress * 0.18 * amp;
        dawnGlow.style.transform = `translate3d(calc(-50% + ${(curPx * 14 * pAmp).toFixed(1)}px), calc(-38% + ${glowY.toFixed(1)}px), 0) scale(${glowScale.toFixed(3)})`;
      }

      // Focal Centerpiece: Subtle dignified recession as user scrolls down
      if (heroContent) {
        const contentY = progress * 72 * amp;
        const contentOpacity = Math.max(0.18, 1 - progress * 0.82);
        heroContent.style.transform = `translate3d(0, ${contentY.toFixed(1)}px, 0)`;
        heroContent.style.opacity = contentOpacity.toFixed(3);
      }

      // Layer 1 (Far Background): Mt. Apo sinks slowly behind the ridges
      if (mountainLayer) {
        const mtY = progress * 145 * amp + curPy * 8 * pAmp;
        const mtX = curPx * -10 * pAmp;
        const mtScale = 1 + progress * 0.03 * amp;
        mountainLayer.style.transform = `translate3d(${mtX.toFixed(1)}px, ${mtY.toFixed(1)}px, 0) scale(${mtScale.toFixed(3)})`;
      }

      // Layer 2 (Midground Ridge): Sunlit back terraced hill glides at mid speed
      if (hillBackLayer) {
        const hbY = progress * 64 * amp + curPy * 10 * pAmp;
        const hbX = curPx * -16 * pAmp;
        const hbScale = 1.03 + progress * 0.04 * amp;
        hillBackLayer.style.transform = `translate3d(${hbX.toFixed(1)}px, ${hbY.toFixed(1)}px, 0) scale(${hbScale.toFixed(3)})`;
      }

      // Layer 3 (Midground Subject): Tractor tracks back hill vertically & rolls gently forward along its ridge!
      if (tractorLayer) {
        const trY = progress * 64 * amp + curPy * 10 * pAmp;
        const trX = progress * 52 * amp + curPx * -18 * pAmp;
        const trScale = 1.03 + progress * 0.04 * amp;
        tractorLayer.style.transform = `translate3d(${trX.toFixed(1)}px, ${trY.toFixed(1)}px, 0) scale(${trScale.toFixed(3)})`;
      }

      // Layer 4 (Foreground Ridge): Deep-forest front terraced hill stays anchored low, sweeping over Mt. Apo!
      if (hillFrontLayer) {
        const hfY = progress * 4 * amp;
        const hfX = curPx * -22 * pAmp;
        const hfScale = 1.035 + progress * 0.045 * amp;
        hillFrontLayer.style.transform = `translate3d(${hfX.toFixed(1)}px, ${hfY.toFixed(1)}px, 0) scale(${hfScale.toFixed(3)})`;
      }

      // Layer 5 (Sky Foreground): Upper-right Agri-Drone soars fastest upward & across
      if (droneLayer) {
        const droneY = progress * -175 * amp + curPy * 28 * pAmp;
        const droneX = progress * 68 * amp + curPx * 36 * pAmp;
        const droneRot = progress * 9 * amp + curPx * 5 * pAmp;
        droneLayer.style.transform = `translate3d(${droneX.toFixed(1)}px, ${droneY.toFixed(1)}px, 0) rotate(${droneRot.toFixed(2)}deg)`;
      }
    }

    function requestParallaxTick() {
      if (!ticking) {
        ticking = true;
        window.requestAnimationFrame(updateParallax);
      }
    }

    window.addEventListener('scroll', requestParallaxTick, { passive: true });
    window.addEventListener('resize', requestParallaxTick, { passive: true });
    updateParallax();

    // Smooth lerped 2.5D pointer depth across all 5 hero layers on desktop fine pointers
    if (desktopPointerQuery.matches) {
      function tickPointer() {
        if (isReduced) {
          pointerRaf = null;
          return;
        }
        curPx += (targetPx - curPx) * 0.085;
        curPy += (targetPy - curPy) * 0.085;
        updateParallax();
        if (Math.abs(targetPx - curPx) > 0.002 || Math.abs(targetPy - curPy) > 0.002) {
          pointerRaf = window.requestAnimationFrame(tickPointer);
        } else {
          pointerRaf = null;
        }
      }

      heroEl.addEventListener(
        'pointermove',
        (e) => {
          if (isReduced) return;
          const rect = heroEl.getBoundingClientRect();
          targetPx = Math.max(-0.5, Math.min(0.5, (e.clientX - rect.left) / rect.width - 0.5));
          targetPy = Math.max(-0.5, Math.min(0.5, (e.clientY - rect.top) / rect.height - 0.5));
          if (!pointerRaf) tickPointer();
        },
        { passive: true }
      );

      heroEl.addEventListener(
        'pointerleave',
        () => {
          targetPx = 0;
          targetPy = 0;
          if (!pointerRaf && !isReduced) tickPointer();
        },
        { passive: true }
      );
    }
  }

  /* -----------------------------------------------------------------------
     2. TACTILE 3D MOUSE HOVER TILT + SPOTLIGHT GLARE ON QUICK-ACTION CARDS
     ----------------------------------------------------------------------- */
  function initQuickActionTiltCards() {
    if (!desktopPointerQuery.matches) return;

    const cards = document.querySelectorAll('[data-tilt-card]');
    const MAX_TILT_X = 8; // degrees
    const MAX_TILT_Y = 9; // degrees

    cards.forEach((card) => {
      let rafId = null;
      let targetRx = 0;
      let targetRy = 0;
      let curRx = 0;
      let curRy = 0;
      let isHovering = false;

      function animateTilt() {
        if (isReduced) {
          rafId = null;
          card.style.transform = '';
          return;
        }

        curRx += (targetRx - curRx) * 0.15;
        curRy += (targetRy - curRy) * 0.15;

        const liftY = isHovering ? -6 : 0;
        const scale = isHovering ? 1.018 : 1;

        card.style.transform =
          `perspective(1000px) rotateX(${curRx.toFixed(2)}deg) rotateY(${curRy.toFixed(2)}deg) translate3d(0, ${liftY}px, 0) scale(${scale})`;

        // Feed inner Z-layer parallax offsets to CSS custom properties
        card.style.setProperty('--tilt-x', `${(curRy * 1.15).toFixed(2)}px`);
        card.style.setProperty('--tilt-y', `${(-curRx * 1.15).toFixed(2)}px`);

        if (isHovering || Math.abs(targetRx - curRx) > 0.05 || Math.abs(targetRy - curRy) > 0.05) {
          rafId = window.requestAnimationFrame(animateTilt);
        } else {
          rafId = null;
          card.style.transform = '';
          card.style.setProperty('--tilt-x', '0px');
          card.style.setProperty('--tilt-y', '0px');
        }
      }

      card.addEventListener(
        'pointerenter',
        () => {
          if (isReduced) return;
          isHovering = true;
          card.classList.add('is-tilting');
          if (!rafId) rafId = window.requestAnimationFrame(animateTilt);
        },
        { passive: true }
      );

      card.addEventListener(
        'pointermove',
        (e) => {
          if (isReduced) return;
          const rect = card.getBoundingClientRect();
          const relX = (e.clientX - rect.left) / rect.width;
          const relY = (e.clientY - rect.top) / rect.height;
          const nx = relX - 0.5;
          const ny = relY - 0.5;

          targetRy = nx * MAX_TILT_Y * 2;
          targetRx = -ny * MAX_TILT_X * 2;

          card.style.setProperty('--glow-x', `${(relX * 100).toFixed(1)}%`);
          card.style.setProperty('--glow-y', `${(relY * 100).toFixed(1)}%`);

          if (!rafId) rafId = window.requestAnimationFrame(animateTilt);
        },
        { passive: true }
      );

      card.addEventListener(
        'pointerleave',
        () => {
          isHovering = false;
          targetRx = 0;
          targetRy = 0;
          card.classList.remove('is-tilting');
          if (!rafId && !isReduced) rafId = window.requestAnimationFrame(animateTilt);
        },
        { passive: true }
      );
    });
  }

  /* -----------------------------------------------------------------------
     3. HERO ENTRANCE & SCROLL-TRIGGERED SECTION REVEALS
     ----------------------------------------------------------------------- */
  function initReveals() {
    if (isReduced) return;

    const hasGSAP = typeof window.gsap !== 'undefined' && typeof window.ScrollTrigger !== 'undefined';

    if (hasGSAP) {
      const gsap = window.gsap;
      const ScrollTrigger = window.ScrollTrigger;
      gsap.registerPlugin(ScrollTrigger);

      const heroItems = document.querySelectorAll('[data-hero-enter]');
      gsap.from(heroItems, {
        y: 16,
        opacity: 0,
        duration: 0.62,
        stagger: 0.06,
        ease: 'expo.out',
        clearProps: 'transform,opacity',
      });

      gsap.utils.toArray('[data-reveal]').forEach((el) => {
        gsap.from(el, {
          y: 16,
          opacity: 0,
          duration: 0.5,
          ease: 'power2.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: el,
            start: 'top 90%',
            once: true,
          },
        });
      });

      gsap.utils.toArray('[data-reveal-group]').forEach((group) => {
        const items = group.querySelectorAll('[data-reveal-item]');
        if (!items.length) return;
        gsap.from(items, {
          y: 18,
          opacity: 0,
          duration: 0.5,
          stagger: 0.065,
          ease: 'power2.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: group,
            start: 'top 88%',
            once: true,
          },
        });
      });
      return;
    }

    // Native IntersectionObserver fallback
    if (!('IntersectionObserver' in window)) return;
    const els = document.querySelectorAll('[data-reveal], [data-reveal-item]');
    els.forEach((el) => {
      el.style.opacity = '0';
      el.style.transform = 'translateY(14px)';
      el.style.transition = 'opacity 420ms cubic-bezier(0.22,1,0.36,1), transform 420ms cubic-bezier(0.22,1,0.36,1)';
    });

    const obs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.style.opacity = '1';
          entry.target.style.transform = 'translateY(0)';
          window.setTimeout(() => {
            entry.target.style.transform = '';
            entry.target.style.transition = '';
          }, 460);
          obs.unobserve(entry.target);
        });
      },
      { threshold: 0.12 }
    );
    els.forEach((el) => obs.observe(el));
  }

  applyMotionState();
  initHeroScrollParallax();
  initQuickActionTiltCards();
  initReveals();
})();

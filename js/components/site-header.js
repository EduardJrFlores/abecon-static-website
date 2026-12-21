/**
 * ABECON 2027 — Reusable Sticky Header & Mobile Drawer Component
 *
 * Usage on any page:
 *   1. Include in <head> (without defer so it renders synchronously with zero flash):
 *      <script src="js/components/site-header.js?v=1"></script>
 *   2. Place at the top of <body>:
 *      <abecon-header active="home"></abecon-header>
 *      (Supported active values: home | edutour | pageant | merchandise | leaderboard | tribute | register | login)
 *
 * Renders into Light DOM so it inherits css/components.css and works
 * seamlessly with js/main.js (sticky scroll state, progress bar, drawer focus trap).
 */
(function () {
  'use strict';

  const NAV_ITEMS = [
    { key: 'home',        label: 'Home',               homeHref: '#hero',        pageHref: 'index.html',             route: null,          scrollTopOnHome: true },
    { key: 'edutour',     label: 'EduTour',            homeHref: '#edutour',     pageHref: 'index.html#edutour',     route: 'edutour' },
    { key: 'pageant',     label: 'Pageant',            homeHref: '#pageant',     pageHref: 'index.html#pageant',     route: 'pageant' },
    { key: 'merchandise', label: 'Merchandise',        homeHref: '#merchandise', pageHref: 'index.html#merchandise', route: 'merchandise' },
    { key: 'leaderboard', label: 'Leaderboard',        homeHref: '#leaderboard', pageHref: 'index.html#leaderboard', route: 'leaderboard' },
    { key: 'tribute',     label: 'Tribute &amp; Sponsors', homeHref: '#tribute', pageHref: 'index.html#tribute',     route: 'tribute' },
  ];

  const LOGIN_ICON = `
    <svg class="btn__icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4" />
      <polyline points="10 17 15 12 10 7" />
      <line x1="15" x2="3" y1="12" y2="12" />
    </svg>`;

  const ARROW_RIGHT_ICON = `
    <svg class="btn__icon btn__icon--right" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path d="M5 12h14" />
      <path d="m12 5 7 7-7 7" />
    </svg>`;

  function buildNavLinks(active, isHome, linkClass, closeDrawer) {
    return NAV_ITEMS.map((item) => {
      const isActive = active === item.key;
      const href = isHome ? item.homeHref : item.pageHref;
      const attrs = [
        `class="${linkClass}${isActive ? ' is-active' : ''}"`,
        `href="${href}"`,
        isHome && item.scrollTopOnHome ? 'data-scroll-top' : '',
        item.route ? `data-route="${item.route}"` : '',
        closeDrawer ? 'data-close-drawer' : '',
        isActive ? 'aria-current="page"' : '',
      ]
        .filter(Boolean)
        .join(' ');
      return `<a ${attrs}>${item.label}</a>`;
    }).join('\n        ');
  }

  class AbeconHeader extends HTMLElement {
    connectedCallback() {
      if (this.dataset.rendered === 'true') return;
      this.dataset.rendered = 'true';

      const active = (this.getAttribute('active') || '').trim().toLowerCase();
      const isHome = active === 'home';
      const brandHref = isHome ? '#hero' : 'index.html';
      const brandScrollAttr = isHome ? ' data-scroll-top' : '';
      const registerCurrent = active === 'register' ? ' aria-current="page"' : '';
      const loginCurrent = active === 'login' ? ' aria-current="page"' : '';

      const desktopLinks = buildNavLinks(active, isHome, 'site-nav__link', false);
      const mobileLinks = buildNavLinks(active, isHome, 'mobile-drawer__link', true);

      this.innerHTML = `
  <header class="site-header" id="site-header">
    <div class="container site-header__inner">
      <a class="brand-lockup" href="${brandHref}"${brandScrollAttr} aria-label="ABECON 2027 Home">
        <img
          class="brand-lockup__logo"
          src="assets/img/abecon-round-logo.png"
          alt="ABECON 2027 seal"
          width="44"
          height="44"
        />
        <span class="brand-lockup__text">
          <span class="brand-lockup__name">ABECON 2027</span>
          <span class="brand-lockup__sub">30th PSABE-PPG</span>
        </span>
      </a>

      <nav class="site-nav" aria-label="Primary navigation">
        ${desktopLinks}
      </nav>

      <div class="site-header__actions">
        <a class="btn btn--secondary btn--md site-header__login" href="#login" data-route="login"${loginCurrent}>
          ${LOGIN_ICON}
          <span>Log in</span>
        </a>
        <a class="btn btn--primary btn--md site-header__register" href="register.html"${registerCurrent}>
          <span>Register</span>
          ${ARROW_RIGHT_ICON}
        </a>
        <button
          class="menu-toggle"
          id="menu-toggle"
          type="button"
          aria-label="Open navigation menu"
          aria-controls="mobile-drawer"
          aria-expanded="false"
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path d="M4 7h16M4 12h16M4 17h16" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
          </svg>
        </button>
      </div>
    </div>
    <div class="site-header__progress" id="scroll-progress" aria-hidden="true"></div>
  </header>

  <div class="drawer-backdrop" id="drawer-backdrop" hidden></div>
  <aside
    class="mobile-drawer"
    id="mobile-drawer"
    role="dialog"
    aria-modal="true"
    aria-label="Mobile navigation"
    aria-hidden="true"
  >
    <div>
      <div class="mobile-drawer__head">
        <a class="brand-lockup" href="${brandHref}"${brandScrollAttr} data-close-drawer>
          <img
            class="brand-lockup__logo"
            src="assets/img/abecon-round-logo.png"
            alt=""
            width="40"
            height="40"
            aria-hidden="true"
          />
          <span class="brand-lockup__name">ABECON 2027</span>
        </a>
        <button class="drawer-close" id="drawer-close" type="button" aria-label="Close navigation menu">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path d="M18 6L6 18M6 6l12 12" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
          </svg>
        </button>
      </div>

      <nav class="mobile-drawer__nav" aria-label="Mobile navigation links">
        ${mobileLinks}
      </nav>
    </div>

    <div class="mobile-drawer__ctas">
      <a class="btn btn--primary btn--lg" href="register.html"${registerCurrent} data-close-drawer>
        <span>Register as a Delegate</span>
        ${ARROW_RIGHT_ICON}
      </a>
      <a class="btn btn--secondary btn--lg" href="#login" data-route="login"${loginCurrent} data-close-drawer>
        ${LOGIN_ICON}
        <span>Log in</span>
      </a>
    </div>
  </aside>`;
    }
  }

  if (!customElements.get('abecon-header')) {
    customElements.define('abecon-header', AbeconHeader);
  }
})();

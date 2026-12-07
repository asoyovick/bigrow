/**
 * Navigation — mobile menu, dropdowns, accessibility
 */
(() => {
  const header = document.getElementById('site-header');
  const toggle = document.getElementById('nav-toggle');
  const nav = document.getElementById('site-nav');
  const dropdownToggles = Array.from(document.querySelectorAll('.nav-dropdown-toggle'));
  const dropdownItems = Array.from(document.querySelectorAll('.nav-item--dropdown'));

  if (!toggle || !nav) return;

  const mqMobile = window.matchMedia('(max-width: 860px)');

  function isMobile() {
    return mqMobile.matches;
  }

  function openNav() {
    toggle.classList.add('is-open');
    toggle.setAttribute('aria-expanded', 'true');
    toggle.setAttribute('aria-label', 'Close menu');
    nav.classList.add('is-open');
  }

  function closeNav() {
    toggle.classList.remove('is-open');
    toggle.setAttribute('aria-expanded', 'false');
    toggle.setAttribute('aria-label', 'Open menu');
    nav.classList.remove('is-open');
    closeAllDropdowns();
  }

  function closeAllDropdowns(exceptItem) {
    dropdownItems.forEach((item) => {
      if (exceptItem && item === exceptItem) return;
      item.classList.remove('is-open');
      const btn = item.querySelector('.nav-dropdown-toggle');
      if (btn) btn.setAttribute('aria-expanded', 'false');
    });
  }

  toggle.addEventListener('click', () => {
    if (nav.classList.contains('is-open')) {
      closeNav();
    } else {
      openNav();
    }
  });

  // Dropdown toggles
  dropdownToggles.forEach((btn) => {
    btn.addEventListener('click', (e) => {
      const item = btn.closest('.nav-item--dropdown');
      if (!item) return;

      // On desktop, let hover/focus handle it mostly, but click should also toggle
      // (useful for touch laptops). On mobile, click is the primary control.
      e.preventDefault();
      const isOpen = item.classList.contains('is-open');
      closeAllDropdowns(item);
      item.classList.toggle('is-open', !isOpen);
      btn.setAttribute('aria-expanded', String(!isOpen));
    });
  });

  // Close dropdowns when clicking outside
  document.addEventListener('click', (e) => {
    if (!header.contains(e.target)) {
      closeAllDropdowns();
      if (isMobile() && nav.classList.contains('is-open')) {
        closeNav();
      }
    }
  });

  // Close menu when a nav link (not a dropdown toggle) is clicked
  nav.querySelectorAll('a[href]').forEach((link) => {
    link.addEventListener('click', () => {
      closeAllDropdowns();
      if (isMobile()) closeNav();
    });
  });

  // Escape closes dropdowns / mobile menu
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;

    const openDropdown = dropdownItems.find((item) => item.classList.contains('is-open'));
    if (openDropdown) {
      closeAllDropdowns();
      const btn = openDropdown.querySelector('.nav-dropdown-toggle');
      if (btn) btn.focus();
      return;
    }

    if (nav.classList.contains('is-open')) {
      closeNav();
      toggle.focus();
    }
  });

  // Reset state when crossing the mobile breakpoint
  function handleBreakpointChange() {
    closeAllDropdowns();
    if (!isMobile()) {
      // ensure nav is visible on desktop (CSS handles it) and reset toggle state
      toggle.classList.remove('is-open');
      toggle.setAttribute('aria-expanded', 'false');
      toggle.setAttribute('aria-label', 'Open menu');
      nav.classList.remove('is-open');
    }
  }

  if (mqMobile.addEventListener) {
    mqMobile.addEventListener('change', handleBreakpointChange);
  } else {
    mqMobile.addListener(handleBreakpointChange);
  }
})();

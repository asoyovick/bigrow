export function initNav() {
  const navToggle = document.getElementById('nav-toggle');
  const siteNav = document.getElementById('site-nav');
  if (!navToggle || !siteNav) return;

  const dropdownParents = Array.from(siteNav.querySelectorAll('.nav-item--has-dropdown'));

  function setMenuOpen(open) {
    siteNav.classList.toggle('is-open', open);
    navToggle.classList.toggle('is-open', open);
    navToggle.setAttribute('aria-expanded', String(open));
    navToggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  }

  function setDropdownExpanded(parent, expanded) {
    const trigger = parent.querySelector('[aria-haspopup="true"]');
    if (trigger) trigger.setAttribute('aria-expanded', String(expanded));
  }

  function closeDropdowns() {
    dropdownParents.forEach((p) => setDropdownExpanded(p, false));
  }

  navToggle.addEventListener('click', () => {
    const open = !siteNav.classList.contains('is-open');
    setMenuOpen(open);
    if (!open) closeDropdowns();
  });

  siteNav.querySelectorAll('a[href]').forEach((link) => {
    link.addEventListener('click', () => {
      setMenuOpen(false);
      closeDropdowns();
    });
  });

  // Dropdown accessibility state
  dropdownParents.forEach((parent) => {
    const trigger = parent.querySelector('[aria-haspopup="true"]');
    const panel = parent.querySelector('.nav-dropdown');
    if (!trigger || !panel) return;

    parent.addEventListener('mouseenter', () => setDropdownExpanded(parent, true));
    parent.addEventListener('mouseleave', () => {
      setDropdownExpanded(parent, false);
      // keep focus state accurate; blur handled below
    });
    parent.addEventListener('focusin', () => setDropdownExpanded(parent, true));
    parent.addEventListener('focusout', (e) => {
      if (!parent.contains(e.relatedTarget)) setDropdownExpanded(parent, false);
    });
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      // Close dropdowns first
      const openDropdown = dropdownParents.find((p) => p.contains(document.activeElement));
      if (openDropdown) {
        setDropdownExpanded(openDropdown, false);
        const trigger = openDropdown.querySelector('[aria-haspopup="true"]');
        if (trigger) trigger.focus();
        return;
      }
      if (siteNav.classList.contains('is-open')) {
        setMenuOpen(false);
        navToggle.focus();
      }
    }
  });

  window.addEventListener('resize', () => {
    if (window.innerWidth > 860) {
      setMenuOpen(false);
      closeDropdowns();
    }
  });
}

/**
 * Navigation — mobile toggle, scroll behavior
 */
(() => {
  const header = document.getElementById('site-header');
  const toggle = document.getElementById('nav-toggle');
  const nav = document.getElementById('site-nav');
  const navLinks = nav ? nav.querySelectorAll('.nav-link, .nav-action') : [];

  if (!toggle || !nav) return;

  function openNav() {
    toggle.classList.add('open');
    toggle.setAttribute('aria-expanded', 'true');
    toggle.setAttribute('aria-label', 'Close menu');
    nav.classList.add('open');
    document.body.style.overflow = 'hidden';
  }

  function closeNav() {
    toggle.classList.remove('open');
    toggle.setAttribute('aria-expanded', 'false');
    toggle.setAttribute('aria-label', 'Open menu');
    nav.classList.remove('open');
    document.body.style.overflow = '';
  }

  toggle.addEventListener('click', () => {
    nav.classList.contains('open') ? closeNav() : openNav();
  });

  navLinks.forEach(link => {
    link.addEventListener('click', () => { closeNav(); });
  });

  // Close on Escape
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && nav.classList.contains('open')) {
      closeNav();
      toggle.focus();
    }
  });

  // Close if resized to desktop
  window.addEventListener('resize', () => {
    if (window.innerWidth > 768 && nav.classList.contains('open')) closeNav();
  });

  // Header border on scroll
  function onScroll() {
    if (!header) return;
    if (window.scrollY > 10) {
      header.style.borderBottomColor = 'rgba(84, 107, 107, 0.22)';
    } else {
      header.style.borderBottomColor = 'rgba(84, 107, 107, 0.14)';
    }
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
})();

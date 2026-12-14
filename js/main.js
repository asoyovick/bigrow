import { ScrollExpandMedia } from './scroll-expansion-hero.js';
import { initNav } from './nav.js';

const heroEl = document.getElementById('hero');

const hero = new ScrollExpandMedia(heroEl, {
  mediaType: 'image',
  mediaSrc: 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=1280&q=80',
  mediaAlt: 'Team collaborating in a modern workspace',
  bgImageSrc: 'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=2400&q=90',
  bgSrcset: 'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=1200&q=80 1200w, https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=1800&q=85 1800w, https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=2400&q=90 2400w',
  bgSizes: '100vw',
  bgFetchPriority: 'high',
  bgLoading: 'eager',
  bgNoOverlay: true,
  bgFilter: 'none',
  bgFadePower: 2,
  title: 'Grow with us.',
  titleHtml: '<span style="color:#ffffff">Grow with us.</span>',
  date: 'Digital growth, IT, BI, AI and security',
  scrollToExpand: '',
});

function scrollToHash(hash, behavior) {
  if (!hash || hash === '#') return false;
  const target = document.querySelector(hash);
  if (!target) return false;
  target.scrollIntoView({ behavior: behavior || 'auto', block: 'start' });
  return true;
}

// Unlock hero when in-page links are used, then scroll to the target.
document.querySelectorAll('a[href^="#"]').forEach((a) => {
  a.addEventListener('click', (e) => {
    const href = a.getAttribute('href');
    if (!href || href === '#') return;
    const target = document.querySelector(href);
    if (!target) return;
    e.preventDefault();
    hero.expand();
    history.pushState(null, '', href);
    requestAnimationFrame(() => {
      scrollToHash(href, 'smooth');
    });
  });
});

// If loaded with a hash, start expanded and jump to the target section.
if (window.location.hash) {
  const hash = window.location.hash;
  hero.expand();
  requestAnimationFrame(() => {
    scrollToHash(hash, 'auto');
  });
}

// Local fallback for images
function wireFallback(img, fallback) {
  if (!img) return;
  img.addEventListener('error', () => {
    if (img.dataset.fallbackApplied) return;
    img.dataset.fallbackApplied = '1';
    img.src = fallback;
  }, { once: true });
}

const bgImg = heroEl.querySelector('.seh__bg img');
const mediaImg = heroEl.querySelector('.seh__media img');
if (bgImg) wireFallback(bgImg, 'images/bg-fallback.jpg');
if (mediaImg) wireFallback(mediaImg, 'images/media-fallback.jpg');

// Services cards reveal
const svcCards = Array.from(document.querySelectorAll('.svc-card'));
if (svcCards.length && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  svcCards.forEach((card) => card.classList.add('is-reveal'));
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      const card = entry.target;
      const index = svcCards.indexOf(card);
      card.style.transitionDelay = `${index * 60}ms`;
      card.classList.add('is-visible');
      observer.unobserve(card);
    });
  }, { threshold: 0.15 });
  svcCards.forEach((card) => observer.observe(card));
}

initNav();

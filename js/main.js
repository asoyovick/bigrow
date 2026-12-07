import { ScrollExpandMedia } from './scroll-expansion-hero.js';

const heroEl = document.getElementById('hero');

const imageMedia = {
  mediaType: 'image',
  mediaSrc: 'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=1600&q=80',
  posterSrc: '',
  bgImageSrc: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=1920&q=80',
};

const videoMedia = {
  mediaType: 'video',
  mediaSrc: 'https://videos.pexels.com/video-files/3129957/3129957-sd_960_540_30fps.mp4',
  posterSrc: 'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=1600&q=80',
  bgImageSrc: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=1920&q=80',
};

const hero = new ScrollExpandMedia(heroEl, {
  ...imageMedia,
  title: 'Grow with us.',
  date: 'Digital growth · IT · BI · AI · Security',
  scrollToExpand: '',
});

// Unlock hero when in-page nav links are used
document.querySelectorAll('a[href^="#"]').forEach((a) => {
  a.addEventListener('click', (e) => {
    const href = a.getAttribute('href');
    if (!href || href === '#') return;
    const target = document.querySelector(href);
    if (!target) return;
    hero.expand();
    // allow default/other handlers to scroll
  });
});

// If loaded with a hash, start expanded
if (window.location.hash && window.location.hash !== '#hero') {
  hero.expand();
}

// Optional toggle
const toggleWrap = document.createElement('div');
toggleWrap.className = 'media-toggle';
toggleWrap.innerHTML = `
  <button type="button" class="media-toggle__btn is-active" data-type="image">Image</button>
  <button type="button" class="media-toggle__btn" data-type="video">Video</button>
`;
document.body.appendChild(toggleWrap);

function applyMediaFallbacks() {
  const bgImg = heroEl.querySelector('.seh__bg img');
  const mediaImg = heroEl.querySelector('.seh__media img');
  if (bgImg) wireFallback(bgImg, 'images/bg-fallback.jpg');
  if (mediaImg) wireFallback(mediaImg, 'images/media-fallback.jpg');
}

toggleWrap.addEventListener('click', (e) => {
  const btn = e.target.closest('[data-type]');
  if (!btn) return;
  const type = btn.dataset.type;
  toggleWrap.querySelectorAll('.media-toggle__btn').forEach((b) => {
    const active = b === btn;
    b.classList.toggle('is-active', active);
    b.setAttribute('aria-pressed', String(active));
  });
  if (type === 'video') {
    hero.setMediaType('video', videoMedia.mediaSrc, videoMedia.posterSrc);
  } else {
    hero.setMediaType('image', imageMedia.mediaSrc, '');
  }
  applyMediaFallbacks();
  window.scrollTo(0, 0);
});

// Local fallback for images
function wireFallback(img, fallback) {
  img.addEventListener('error', () => {
    if (img.dataset.fallbackApplied) return;
    img.dataset.fallbackApplied = '1';
    img.src = fallback;
  }, { once: true });
}

// initial aria state
toggleWrap.querySelectorAll('.media-toggle__btn').forEach((b) => {
  b.setAttribute('aria-pressed', String(b.classList.contains('is-active')));
});

// apply fallbacks to hero images after build
applyMediaFallbacks();

// Mobile nav toggle
const navToggle = document.getElementById('nav-toggle');
const siteNav = document.getElementById('site-nav');
if (navToggle && siteNav) {
  navToggle.addEventListener('click', () => {
    const open = siteNav.classList.toggle('is-open');
    navToggle.classList.toggle('is-open', open);
    navToggle.setAttribute('aria-expanded', String(open));
    navToggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  });

  siteNav.querySelectorAll('a[href]').forEach((link) => {
    link.addEventListener('click', () => {
      siteNav.classList.remove('is-open');
      navToggle.classList.remove('is-open');
      navToggle.setAttribute('aria-expanded', 'false');
      navToggle.setAttribute('aria-label', 'Open menu');
    });
  });

  window.addEventListener('resize', () => {
    if (window.innerWidth > 860) {
      siteNav.classList.remove('is-open');
      navToggle.classList.remove('is-open');
      navToggle.setAttribute('aria-expanded', 'false');
      navToggle.setAttribute('aria-label', 'Open menu');
    }
  });
}

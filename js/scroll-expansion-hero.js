/**
 * ScrollExpandMedia - vanilla scroll-expansion hero.
 * ES module. No dependencies.
 */
export class ScrollExpandMedia {
  constructor(containerEl, options = {}) {
    if (!containerEl) throw new Error('ScrollExpandMedia: container element is required');
    this.container = containerEl;
    this.opts = {
      mediaType: options.mediaType || 'video',
      mediaSrc: options.mediaSrc || '',
      posterSrc: options.posterSrc || '',
      mediaAlt: options.mediaAlt || options.title || 'Hero media',
      bgImageSrc: options.bgImageSrc || '',
      bgSrcset: options.bgSrcset || '',
      bgSizes: options.bgSizes || '',
      bgFetchPriority: options.bgFetchPriority || '',
      bgLoading: options.bgLoading || 'eager',
      bgNoOverlay: options.bgNoOverlay === true,
      bgFilter: typeof options.bgFilter === 'string' ? options.bgFilter : 'grayscale(100%)',
      bgFadePower: typeof options.bgFadePower === 'number' ? options.bgFadePower : 2,
      mediaTintStart: typeof options.mediaTintStart === 'number' ? options.mediaTintStart : 0.7,
      mediaTintEnd: typeof options.mediaTintEnd === 'number' ? options.mediaTintEnd : 0.4,
      title: options.title || '',
      titleHtml: options.titleHtml || '',
      date: options.date || '',
      scrollToExpand: options.scrollToExpand || 'Scroll to expand',
    };

    // State
    this.progress = 0;
    this.showContent = false;
    this.fullyExpanded = false;
    this.touchStartY = 0;
    this.isMobile = window.innerWidth < 768;
    this._raf = null;
    this._destroyed = false;
    this._reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

    // Bind handlers
    this._onWheel = this._onWheel.bind(this);
    this._onTouchStart = this._onTouchStart.bind(this);
    this._onTouchMove = this._onTouchMove.bind(this);
    this._onTouchEnd = this._onTouchEnd.bind(this);
    this._onScroll = this._onScroll.bind(this);
    this._onResize = this._onResize.bind(this);
    this._onKeyDown = this._onKeyDown.bind(this);
    this._onMotionChange = this._onMotionChange.bind(this);

    this._build();
    this._applyMotionPreference();
    this._bind();
    this._scheduleRender();
  }

  _build() {
    const existingContent = this.container.querySelector('[data-hero-content]');
    const contentNode = existingContent ? existingContent : document.createElement('div');
    if (!existingContent) contentNode.setAttribute('data-hero-content', '');

    this.container.classList.add('seh', 'seh--js');
    this.container.setAttribute('tabindex', '0');

    this.section = document.createElement('section');
    this.section.className = 'seh__section';

    // Background
    this.bg = document.createElement('div');
    this.bg.className = 'seh__bg';
    this.bg.setAttribute('aria-hidden', 'true');
    this.bgImg = document.createElement('img');
    this.bgImg.alt = '';
    this.bgImg.src = this.opts.bgImageSrc;
    if (this.opts.bgSrcset) this.bgImg.srcset = this.opts.bgSrcset;
    if (this.opts.bgSizes) this.bgImg.sizes = this.opts.bgSizes;
    this.bgImg.loading = this.opts.bgLoading || 'eager';
    if (this.opts.bgFetchPriority) this.bgImg.fetchPriority = this.opts.bgFetchPriority;
    if (this.opts.bgFilter) this.bgImg.style.filter = this.opts.bgFilter;
    this.bg.append(this.bgImg);
    if (!this.opts.bgNoOverlay) {
      const bgTint = document.createElement('div');
      bgTint.className = 'seh__bg-tint';
      this.bg.append(bgTint);
    }

    // Stage
    this.stage = document.createElement('div');
    this.stage.className = 'seh__stage';

    // Media box (grows; contains text)
    this.mediaBox = document.createElement('div');
    this.mediaBox.className = 'seh__media';

    this.mediaSlot = document.createElement('div');
    this.mediaSlot.className = 'seh__media-slot';
    this.mediaSlot.style.width = '100%';
    this.mediaSlot.style.height = '100%';
    this.mediaSlot.style.position = 'absolute';
    this.mediaSlot.style.inset = '0';

    this.mediaTint = document.createElement('div');
    this.mediaTint.className = 'seh__media-tint';
    this.mediaTint.setAttribute('aria-hidden', 'true');

    // Text inside media box (centered overlay)
    this.textWrap = document.createElement('div');
    this.textWrap.className = 'seh__text';

    this.dateEl = document.createElement('p');
    this.dateEl.className = 'seh__date';
    this.dateEl.textContent = this.opts.date;

    this.titleEl = document.createElement('h1');
    this.titleEl.className = 'seh__title';
    if (this.opts.titleHtml) {
      this.titleEl.innerHTML = this.opts.titleHtml;
    } else {
      this.titleEl.textContent = this.opts.title;
    }

    this.hintEl = document.createElement('p');
    this.hintEl.className = 'seh__hint';
    this.hintEl.textContent = this.opts.scrollToExpand;

    this.textWrap.append(this.dateEl, this.titleEl);
    if (this.opts.scrollToExpand) this.textWrap.append(this.hintEl);
    this.mediaBox.append(this.mediaSlot, this.mediaTint, this.textWrap);
    this.stage.append(this.mediaBox);

    // Content
    this.content = contentNode;
    this.content.classList.add('seh__content');

    // Mount
    this.container.innerHTML = '';
    this.section.append(this.bg, this.stage, this.content);
    this.container.append(this.section);

    this._renderMedia();
  }

  _renderMedia() {
    this.mediaSlot.innerHTML = '';
    const type = this.opts.mediaType;
    const src = this.opts.mediaSrc;
    const title = this.opts.mediaAlt || this.opts.title || 'Hero media';

    if (type === 'video') {
      if (this._isYouTube(src)) {
        const iframe = document.createElement('iframe');
        iframe.src = this._youtubeEmbed(src);
        iframe.title = title;
        iframe.setAttribute('frameborder', '0');
        iframe.setAttribute('allow', 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture');
        iframe.setAttribute('allowfullscreen', '');
        iframe.style.width = '100%';
        iframe.style.height = '100%';
        iframe.style.pointerEvents = 'none';
        this.mediaSlot.appendChild(iframe);
      } else {
        const video = document.createElement('video');
        video.src = src;
        if (this.opts.posterSrc) video.poster = this.opts.posterSrc;
        video.autoplay = true;
        video.muted = true;
        video.loop = true;
        video.playsInline = true;
        video.preload = 'auto';
        video.controls = false;
        video.disablePictureInPicture = true;
        video.setAttribute('aria-label', title);
        video.style.width = '100%';
        video.style.height = '100%';
        video.style.objectFit = 'cover';
        video.style.pointerEvents = 'none';
        this.mediaSlot.appendChild(video);
      }
    } else {
      const img = document.createElement('img');
      img.src = src;
      img.alt = title;
      img.style.width = '100%';
      img.style.height = '100%';
      img.style.objectFit = 'cover';
      this.mediaSlot.appendChild(img);
    }
  }

  _isYouTube(src) {
    return /youtube\.com|youtu\.be/.test(src || '');
  }

  _youtubeEmbed(src) {
    let id = '';
    try {
      const url = new URL(src);
      if (url.hostname.includes('youtu.be')) {
        id = url.pathname.replace('/', '');
      } else if (url.searchParams.get('v')) {
        id = url.searchParams.get('v');
      } else {
        const m = url.pathname.match(/\/embed\/([^/?]+)/);
        if (m) id = m[1];
      }
    } catch (_) { /* ignore */ }
    if (src.includes('embed/')) {
      const join = src.includes('?') ? '&' : '?';
      return src + join + 'autoplay=1&mute=1&loop=1&controls=0&rel=0&disablekb=1&modestbranding=1' + (id ? '&playlist=' + id : '');
    }
    const base = 'https://www.youtube.com/embed/' + id;
    return base + '?autoplay=1&mute=1&loop=1&controls=0&rel=0&disablekb=1&modestbranding=1&playlist=' + id;
  }

  _bind() {
    window.addEventListener('wheel', this._onWheel, { passive: false });
    window.addEventListener('touchstart', this._onTouchStart, { passive: false });
    window.addEventListener('touchmove', this._onTouchMove, { passive: false });
    window.addEventListener('touchend', this._onTouchEnd, { passive: false });
    window.addEventListener('scroll', this._onScroll, { passive: true });
    window.addEventListener('resize', this._onResize, { passive: true });
    window.addEventListener('keydown', this._onKeyDown);
    if (this._reducedMotion.addEventListener) {
      this._reducedMotion.addEventListener('change', this._onMotionChange);
    } else if (this._reducedMotion.addListener) {
      this._reducedMotion.addListener(this._onMotionChange);
    }
  }

  destroy() {
    if (this._destroyed) return;
    this._destroyed = true;
    if (this._raf) { cancelAnimationFrame(this._raf); this._raf = null; }
    window.removeEventListener('wheel', this._onWheel, { passive: false });
    window.removeEventListener('touchstart', this._onTouchStart, { passive: false });
    window.removeEventListener('touchmove', this._onTouchMove, { passive: false });
    window.removeEventListener('touchend', this._onTouchEnd, { passive: false });
    window.removeEventListener('scroll', this._onScroll, { passive: true });
    window.removeEventListener('resize', this._onResize, { passive: true });
    window.removeEventListener('keydown', this._onKeyDown);
    if (this._reducedMotion.removeEventListener) {
      this._reducedMotion.removeEventListener('change', this._onMotionChange);
    } else if (this._reducedMotion.removeListener) {
      this._reducedMotion.removeListener(this._onMotionChange);
    }
  }

  setMediaType(type, mediaSrc, posterSrc) {
    this.opts.mediaType = type;
    if (typeof mediaSrc === 'string') this.opts.mediaSrc = mediaSrc;
    if (typeof posterSrc === 'string') this.opts.posterSrc = posterSrc;
    this.progress = 0;
    this.showContent = false;
    this.fullyExpanded = false;
    this._renderMedia();
    this._scheduleRender();
  }

  expand() {
    this.progress = 1;
    this.fullyExpanded = true;
    this.showContent = true;
    this._scheduleRender();
  }

  _onMotionChange() {
    this._applyMotionPreference();
    this._scheduleRender();
  }

  _applyMotionPreference() {
    this._prefersReduced = this._reducedMotion.matches;
    if (this._prefersReduced) {
      this.progress = 1;
      this.showContent = true;
      this.fullyExpanded = true;
    }
  }

  _isLockedContext() {
    const rect = this.container.getBoundingClientRect();
    return rect.top <= 80 && rect.bottom > window.innerHeight * 0.25;
  }

  _clamp(v, min, max) {
    return Math.min(Math.max(v, min), max);
  }

  _setProgress(value) {
    this.progress = this._clamp(value, 0, 1);
    if (this.progress >= 1) {
      this.fullyExpanded = true;
      this.showContent = true;
    } else if (this.progress < 0.75) {
      this.showContent = false;
    }
    this._scheduleRender();
  }

  _onWheel(e) {
    if (this._destroyed || this._prefersReduced) return;
    if (!this._isLockedContext() && this.fullyExpanded) return;
    if (this.fullyExpanded && e.deltaY < 0 && window.scrollY <= 5) {
      this.fullyExpanded = false;
      e.preventDefault();
      this._setProgress(this.progress + e.deltaY * 0.0009);
      return;
    }
    if (!this.fullyExpanded) {
      e.preventDefault();
      this._setProgress(this.progress + e.deltaY * 0.0009);
    }
  }

  _onTouchStart(e) {
    if (this._destroyed || this._prefersReduced) return;
    if (e.touches && e.touches.length > 0) this.touchStartY = e.touches[0].clientY;
  }

  _onTouchMove(e) {
    if (this._destroyed || this._prefersReduced) return;
    if (!this.touchStartY) return;
    if (!this._isLockedContext() && this.fullyExpanded) return;
    if (!e.touches || e.touches.length === 0) return;

    const touchY = e.touches[0].clientY;
    const deltaY = this.touchStartY - touchY;

    if (this.fullyExpanded && deltaY < -20 && window.scrollY <= 5) {
      this.fullyExpanded = false;
      e.preventDefault();
      const factor = deltaY < 0 ? 0.008 : 0.005;
      this._setProgress(this.progress + deltaY * factor);
      this.touchStartY = touchY;
      return;
    }
    if (!this.fullyExpanded) {
      e.preventDefault();
      const factor = deltaY < 0 ? 0.008 : 0.005;
      this._setProgress(this.progress + deltaY * factor);
      this.touchStartY = touchY;
    }
  }

  _onTouchEnd() {
    this.touchStartY = 0;
  }

  _onScroll() {
    if (this._destroyed || this._prefersReduced) return;
    if (!this.fullyExpanded) window.scrollTo(0, 0);
  }

  _onResize() {
    if (this._destroyed) return;
    this.isMobile = window.innerWidth < 768;
    this._scheduleRender();
  }

  _onKeyDown(e) {
    if (this._destroyed || this._prefersReduced) return;
    if (!this._isLockedContext() && this.fullyExpanded) return;
    const tag = (e.target && e.target.tagName) || '';
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || (e.target && e.target.isContentEditable)) return;

    const forwardKeys = [' ', 'Spacebar', 'PageDown', 'ArrowDown'];
    const backKeys = ['PageUp', 'ArrowUp'];
    const step = 0.08;

    if (forwardKeys.includes(e.key)) {
      if (this.fullyExpanded) return;
      e.preventDefault();
      this._setProgress(this.progress + step);
      return;
    }
    if (backKeys.includes(e.key)) {
      if (this.fullyExpanded && window.scrollY <= 5) {
        this.fullyExpanded = false;
        e.preventDefault();
        this._setProgress(this.progress - step);
        return;
      }
      if (!this.fullyExpanded) {
        e.preventDefault();
        this._setProgress(this.progress - step);
      }
    }
  }

  _scheduleRender() {
    if (this._raf) return;
    this._raf = requestAnimationFrame(() => {
      this._raf = null;
      this._render();
    });
  }

  _render() {
    if (this._destroyed) return;
    const p = this.progress;
    const isMobile = this.isMobile;
    const vw = window.innerWidth;
    const maxWidth = vw;
    const mediaWidth = 300 + p * (maxWidth - 300);
    const mediaHeight = 400 + p * (isMobile ? 220 : 420);
    const bgOpacity = 1 - Math.pow(p, this.opts.bgFadePower);
    const tintStart = this.opts.mediaTintStart;
    const tintEnd = this.opts.mediaTintEnd;
    const tintOpacity = tintStart - p * (tintStart - tintEnd);

    // Batch DOM writes: --p, width, height (+ opacity/class for state)
    this.container.style.setProperty('--p', String(p));
    this.mediaBox.style.width = mediaWidth + 'px';
    this.mediaBox.style.height = mediaHeight + 'px';
    this.mediaBox.style.borderRadius = (16 * (1 - p)) + 'px';
    this.bg.style.opacity = String(bgOpacity);
    this.mediaTint.style.opacity = String(tintOpacity);
    this.content.classList.toggle('is-visible', this.showContent);
    this.content.inert = !this.showContent;
  }
}

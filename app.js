/**
 * BiGrow site interactions
 * - Mobile navigation toggle
 * - Diagnostic readiness check
 * - Contact form validation and confirmation
 */
(() => {
  const qs = (sel, ctx = document) => ctx.querySelector(sel);
  const qsa = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));

  // Mobile navigation
  const menuToggle = qs('.menu-toggle');
  const navMenu = qs('#nav-menu');

  const closeMenu = () => {
    if (!menuToggle || !navMenu) return;
    menuToggle.setAttribute('aria-expanded', 'false');
    menuToggle.setAttribute('aria-label', 'Open navigation menu');
    navMenu.classList.remove('is-open');
  };

  if (menuToggle && navMenu) {
    menuToggle.addEventListener('click', () => {
      const isOpen = menuToggle.getAttribute('aria-expanded') === 'true';
      menuToggle.setAttribute('aria-expanded', String(!isOpen));
      menuToggle.setAttribute('aria-label', isOpen ? 'Open navigation menu' : 'Close navigation menu');
      navMenu.classList.toggle('is-open', !isOpen);
    });

    qsa('a', navMenu).forEach((link) => {
      link.addEventListener('click', closeMenu);
    });

    document.addEventListener('click', (event) => {
      if (!navMenu.classList.contains('is-open')) return;
      const target = event.target;
      if (!(target instanceof Node)) return;
      if (!navMenu.contains(target) && !menuToggle.contains(target)) closeMenu();
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && navMenu.classList.contains('is-open')) {
        closeMenu();
        menuToggle.focus();
      }
    });

    window.addEventListener('resize', () => {
      if (window.innerWidth > 760) closeMenu();
    });
  }

  // Diagnostic readiness check
  const diagnosticForm = qs('#diagnostic-form');
  const summaryEl = qs('#recommendation-summary');
  const tagsEl = qs('#recommendation-tags');
  const diagnosticCta = qs('#diagnostic-cta');
  const messageField = qs('#message');

  const recommendations = {
    it: {
      tag: 'IT Foundation',
      text: 'stabilize and secure your IT foundation'
    },
    data: {
      tag: 'BI Clarity',
      text: 'unify fragmented data into a reliable source of truth'
    },
    reporting: {
      tag: 'Reporting',
      text: 'streamline reporting with clear metrics and dashboards'
    },
    ai: {
      tag: 'Applied AI',
      text: 'identify practical, high-ROI AI opportunities with guardrails'
    }
  };

  const defaultSummary = 'Select any challenges on the left to get a tailored recommendation. We\'ll help you prioritize the highest-impact next step.';

  const getSelectedChallenges = () => {
    if (!diagnosticForm) return [];
    return qsa('input[name="challenge"]:checked', diagnosticForm).map((input) => ({
      value: input.value,
      label: input.dataset.label || input.value
    }));
  };

  const buildSummary = (selected) => {
    if (!selected.length) return defaultSummary;

    const actions = selected
      .map((item) => recommendations[item.value]?.text)
      .filter(Boolean);

    if (actions.length === 1) {
      return `A strong starting point is to ${actions[0]}. We can align on priorities in an Audit & Align session and define a practical roadmap for mutual growth.`;
    }

    const last = actions[actions.length - 1];
    const leading = actions.slice(0, -1).join(', ');
    return `Based on your selections, we recommend a phased plan to ${leading}, and ${last}. We'll help you sequence the work for quick wins and long-term capability.`;
  };

  const renderTags = (selected) => {
    if (!tagsEl) return;
    tagsEl.innerHTML = '';
    selected.forEach((item) => {
      const rec = recommendations[item.value];
      if (!rec) return;
      const tag = document.createElement('span');
      tag.className = 'tag';
      tag.textContent = rec.tag;
      tagsEl.appendChild(tag);
    });
  };

  const updateDiagnostic = () => {
    const selected = getSelectedChallenges();
    if (summaryEl) summaryEl.textContent = buildSummary(selected);
    renderTags(selected);
  };

  const prefillPriorities = () => {
    if (!messageField) return;
    const selected = getSelectedChallenges();
    if (!selected.length) return;

    const labels = selected.map((item) => item.label);
    const prefix = `I'd like to discuss these priorities: ${labels.join(', ')}.`;
    const current = messageField.value.trim();
    const alreadyIncluded = labels.every((label) => current.includes(label));

    if (!current) {
      messageField.value = `${prefix}\n\n`;
    } else if (!alreadyIncluded) {
      messageField.value = `${prefix}\n\n${current}`;
    }

    setFieldError('message', '');
    messageField.focus();
  };

  if (diagnosticForm) {
    diagnosticForm.addEventListener('change', (event) => {
      if (event.target instanceof HTMLInputElement && event.target.name === 'challenge') {
        updateDiagnostic();
      }
    });
    updateDiagnostic();
  }

  if (diagnosticCta) {
    diagnosticCta.addEventListener('click', () => {
      prefillPriorities();
    });
  }

  // Contact form validation
  const contactForm = qs('#contact-form');
  const formStatus = qs('#form-status');

  const validators = {
    name: (value) => (value.trim() ? '' : 'Please enter your name.'),
    email: (value) => {
      if (!value.trim()) return 'Please enter your work email.';
      const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      return emailPattern.test(value.trim()) ? '' : 'Please enter a valid email address.';
    },
    company: (value) => (value.trim() ? '' : 'Please enter your company name.'),
    message: (value) => (value.trim() ? '' : 'Please tell us how we can help.')
  };

  const setFieldError = (field, message) => {
    const input = qs(`#${field}`);
    const error = qs(`#${field}-error`);
    if (input) input.setAttribute('aria-invalid', message ? 'true' : 'false');
    if (error) error.textContent = message;
  };

  const validateForm = (form) => {
    let isValid = true;
    let firstInvalid = null;

    Object.keys(validators).forEach((field) => {
      const input = form.elements.namedItem(field);
      const value = input instanceof HTMLInputElement || input instanceof HTMLTextAreaElement ? input.value : '';
      const message = validators[field](value);
      setFieldError(field, message);
      if (message) {
        isValid = false;
        if (!firstInvalid && input instanceof HTMLElement) firstInvalid = input;
      }
    });

    return { isValid, firstInvalid };
  };

  if (contactForm) {
    qsa('input, textarea', contactForm).forEach((input) => {
      input.addEventListener('input', () => {
        const field = input.id;
        if (!validators[field]) return;
        const message = validators[field](input.value);
        setFieldError(field, message);
        if (formStatus && formStatus.textContent) {
          formStatus.textContent = '';
          formStatus.className = 'form-status';
        }
      });
    });

    contactForm.addEventListener('submit', (event) => {
      event.preventDefault();
      if (formStatus) {
        formStatus.textContent = '';
        formStatus.className = 'form-status';
      }

      const { isValid, firstInvalid } = validateForm(contactForm);
      if (!isValid) {
        if (formStatus) {
          formStatus.textContent = 'Please correct the highlighted fields and try again.';
          formStatus.classList.add('is-error');
        }
        if (firstInvalid) firstInvalid.focus();
        return;
      }

      contactForm.reset();
      Object.keys(validators).forEach((field) => setFieldError(field, ''));
      if (formStatus) {
        formStatus.textContent = 'Thanks for reaching out! Your inquiry is ready for our team—we\'ll follow up soon to plan your next step. Grow with us.';
        formStatus.classList.add('is-success');
      }
    });
  }
})();

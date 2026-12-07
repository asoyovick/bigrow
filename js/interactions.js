/**
 * Interactions: contact form, smooth anchor scrolling
 */
(() => {
  // Smooth anchor scrolling with sticky-header offset
  function getHeaderOffset() {
    const raw = getComputedStyle(document.documentElement).getPropertyValue('--header-h');
    const parsed = parseInt(raw, 10);
    return Number.isFinite(parsed) ? parsed : 72;
  }

  function smoothScrollTo(target) {
    const headerH = getHeaderOffset();
    const top = target.getBoundingClientRect().top + window.scrollY - headerH - 24;
    window.scrollTo({
      top: Math.max(0, top),
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'
    });
  }

  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener('click', (e) => {
      const href = anchor.getAttribute('href');
      if (!href || href === '#') return;
      const target = document.querySelector(href);
      if (!target) return;
      e.preventDefault();
      smoothScrollTo(target);
      // Update hash without jumping
      history.pushState(null, '', href);
    });
  });

  // Contact form
  const form = document.getElementById('contact-form');
  const status = document.getElementById('form-status');

  if (!form) return;

  const nameField = form.querySelector('#name');
  const emailField = form.querySelector('#email');
  const companyField = form.querySelector('#company');
  const messageField = form.querySelector('#message');

  function setError(field, hasError) {
    if (!field) return;
    field.classList.toggle('has-error', hasError);
    if (hasError) {
      field.setAttribute('aria-invalid', 'true');
    } else {
      field.removeAttribute('aria-invalid');
    }
  }

  function isValidEmail(value) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
  }

  function clearStatus() {
    if (!status) return;
    status.textContent = '';
    status.classList.remove('is-success');
  }

  function showStatus(message, success) {
    if (!status) return;
    status.textContent = message;
    status.classList.toggle('is-success', Boolean(success));
  }

  [nameField, emailField, companyField, messageField].forEach((field) => {
    if (!field) return;
    field.addEventListener('input', () => {
      setError(field, false);
      clearStatus();
    });
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    clearStatus();

    const name = nameField.value.trim();
    const email = emailField.value.trim();
    const company = companyField.value.trim();
    const message = messageField.value.trim();

    let valid = true;

    if (!name) { setError(nameField, true); valid = false; } else { setError(nameField, false); }
    if (!email || !isValidEmail(email)) { setError(emailField, true); valid = false; } else { setError(emailField, false); }
    if (!message) { setError(messageField, true); valid = false; } else { setError(messageField, false); }

    if (!valid) {
      showStatus('Please complete the required fields with a valid email address.', false);
      const firstInvalid = form.querySelector('[aria-invalid="true"]');
      if (firstInvalid) firstInvalid.focus();
      return;
    }

    // Build a mailto link as a practical no-backend submission path.
    const subject = encodeURIComponent('BiGrow inquiry from ' + name);
    const bodyLines = [
      'Name: ' + name,
      'Email: ' + email,
      'Company: ' + (company || 'Not provided'),
      '',
      'Message:',
      message
    ];
    const body = encodeURIComponent(bodyLines.join('\n'));
    const mailto = 'mailto:hello@bigrow.com?subject=' + subject + '&body=' + body;

    showStatus('Thank you. Your message is ready to send in your email app.', true);
    window.location.href = mailto;
    form.reset();
  });
})();

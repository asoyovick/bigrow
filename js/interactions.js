/**
 * Interactions — form handling, anchor scroll offset
 */
(() => {
  // Contact form
  const form = document.getElementById('contact-form');
  const status = document.getElementById('form-status');

  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = form.querySelector('#name');
      const email = form.querySelector('#email');
      const message = form.querySelector('#message');

      // Basic validation
      let valid = true;
      [name, email, message].forEach(field => {
        if (!field.value.trim()) {
          field.style.borderColor = 'rgba(200, 80, 80, 0.6)';
          valid = false;
        } else {
          field.style.borderColor = '';
        }
      });

      // Simple email check
      if (email.value && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value)) {
        email.style.borderColor = 'rgba(200, 80, 80, 0.6)';
        valid = false;
      }

      if (!valid) {
        status.textContent = 'Please fill in all required fields correctly.';
        status.style.color = '#B9C0C4';
        return;
      }

      // Simulate submission
      const btn = form.querySelector('button[type="submit"]');
      btn.textContent = 'Sending...';
      btn.disabled = true;

      setTimeout(() => {
        status.textContent = 'Thank you — your message has been sent. We\'ll be in touch shortly.';
        status.style.color = '#6B8B8E';
        form.reset();
        btn.textContent = 'Send Message';
        btn.disabled = false;
        [name, email, message].forEach(f => f.style.borderColor = '');
      }, 800);
    });

    // Clear error on input
    form.querySelectorAll('.form-input').forEach(input => {
      input.addEventListener('input', () => { input.style.borderColor = ''; });
    });
  }

  // Smooth scroll for anchor links (supplements CSS scroll-behavior)
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', (e) => {
      const target = document.querySelector(anchor.getAttribute('href'));
      if (!target) return;
      e.preventDefault();
      const headerH = parseInt(getComputedStyle(document.documentElement).getPropertyValue('--header-h')) || 80;
      const top = target.getBoundingClientRect().top + window.scrollY - headerH - 24;
      window.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
    });
  });
})();

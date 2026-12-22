/* ==========================================================================
   AllisonSaysWhat — Main JS
   Vanilla JavaScript — No dependencies
   ========================================================================== */

(function () {
  'use strict';

  /* ---------- Mobile Menu ---------- */

  const menuToggle = document.querySelector('.menu-toggle');
  const mobileMenu = document.getElementById('mobileMenu');

  if (menuToggle && mobileMenu) {

    menuToggle.addEventListener('click', function () {

      const isOpen = menuToggle.getAttribute('aria-expanded') === 'true';

      menuToggle.setAttribute('aria-expanded', String(!isOpen));

      mobileMenu.hidden = isOpen;

      if (!isOpen) {
        requestAnimationFrame(() => mobileMenu.classList.add('open'));
      } else {
        mobileMenu.classList.remove('open');
      }

      document.body.classList.toggle('menu-open', !isOpen);

    });

    mobileMenu.querySelectorAll('a').forEach(function (link) {

      link.addEventListener('click', function () {

        menuToggle.setAttribute('aria-expanded', 'false');

        mobileMenu.hidden = true;

        mobileMenu.classList.remove('open');

        document.body.classList.remove('menu-open');

      });

    });

  }


  /* ---------- Mobile Submenu Toggles ---------- */

  document.querySelectorAll('.mobile-sub-toggle').forEach(function (btn) {

    btn.addEventListener('click', function () {

      const expanded = btn.getAttribute('aria-expanded') === 'true';

      btn.setAttribute('aria-expanded', String(!expanded));

      const sub = btn.nextElementSibling;

      if (sub && sub.classList.contains('mobile-sub')) {
        sub.hidden = expanded;
      }

    });

  });


  /* ---------- Header Scroll State ---------- */

  const header = document.querySelector('.site-header');

  if (header) {

    const onScroll = function () {

      if (window.scrollY > 20) {
        header.classList.add('scrolled');
      } else {
        header.classList.remove('scrolled');
      }

    };

    onScroll();

    window.addEventListener('scroll', onScroll, { passive: true });

  }


  /* ---------- Desktop Dropdown Toggle ---------- */

  document.querySelectorAll('.nav-drop-btn').forEach(function (btn) {

    const li = btn.closest('.has-dropdown');

    if (!li) return;

    btn.addEventListener('click', function (e) {

      e.preventDefault();

      const open = btn.getAttribute('aria-expanded') === 'true';

      btn.setAttribute('aria-expanded', String(!open));

      li.setAttribute('aria-expanded', String(!open));

    });

    li.addEventListener('keydown', function (e) {

      if (e.key === 'Escape') {

        btn.setAttribute('aria-expanded', 'false');

        li.setAttribute('aria-expanded', 'false');

        btn.focus();

      }

    });

  });


  /* ---------- Close Dropdowns When Clicking Outside ---------- */

  document.addEventListener('click', function (e) {

    if (!e.target.closest('.has-dropdown')) {

      document.querySelectorAll('.has-dropdown').forEach(function (li) {

        li.setAttribute('aria-expanded', 'false');

        const btn = li.querySelector('.nav-drop-btn');

        if (btn) {
          btn.setAttribute('aria-expanded', 'false');
        }

      });

    }

  });


  /* ---------- Scroll Reveal ---------- */

  const revealEls = document.querySelectorAll('[data-reveal]');

  if (revealEls.length) {

    if ('IntersectionObserver' in window) {

      const io = new IntersectionObserver(function (entries) {

        entries.forEach(function (entry) {

          if (entry.isIntersecting) {

            entry.target.classList.add('is-visible');

            io.unobserve(entry.target);

          }

        });

      }, {
        threshold: 0.12,
        rootMargin: '0px 0px -40px 0px'
      });

      revealEls.forEach(function (el) {
        io.observe(el);
      });

    } else {

      revealEls.forEach(function (el) {
        el.classList.add('is-visible');
      });

    }

  }


  /* ---------- Animated Stat Counters ---------- */

  function formatNumber(num, decimals) {

    const fixed = num.toFixed(decimals);

    const parts = fixed.split('.');

    parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',');

    return parts.join('.');

  }

  function animateCount(el) {

    const target = parseFloat(el.dataset.count);

    const decimals = parseInt(el.dataset.decimals || '0', 10);

    const duration = 1600;

    const start = performance.now();

    function tick(now) {

      const progress = Math.min((now - start) / duration, 1);

      const eased = 1 - Math.pow(1 - progress, 3);

      const value = target * eased;

      el.textContent = formatNumber(value, decimals);

      if (progress < 1) {

        requestAnimationFrame(tick);

      } else {

        el.textContent = formatNumber(target, decimals);

      }

    }

    requestAnimationFrame(tick);

  }

  const counters = document.querySelectorAll('[data-count]');

  if (counters.length) {

    if ('IntersectionObserver' in window) {

      const cio = new IntersectionObserver(function (entries) {

        entries.forEach(function (entry) {

          if (entry.isIntersecting) {

            animateCount(entry.target);

            cio.unobserve(entry.target);

          }

        });

      }, { threshold: 0.5 });

      counters.forEach(function (el) {
        cio.observe(el);
      });

    } else {

      counters.forEach(function (el) {
        el.textContent = el.dataset.count;
      });

    }

  }


  /* ---------- Accordions ---------- */

  document.querySelectorAll('.accordion-trigger').forEach(function (trigger) {

    trigger.addEventListener('click', function () {

      const expanded = trigger.getAttribute('aria-expanded') === 'true';

      trigger.setAttribute('aria-expanded', String(!expanded));

      const panel = trigger.nextElementSibling;

      if (panel && panel.classList.contains('accordion-panel')) {
        panel.hidden = expanded;
      }

    });

  });


  /* ---------- Form Validation ---------- */

  document.querySelectorAll('form[data-validate]').forEach(function (form) {

    const fields = form.querySelectorAll('input, select, textarea');

    function showError(field) {

      field.classList.add('invalid');

      field.setAttribute('aria-invalid', 'true');

      const fieldWrap = field.closest('.field');

      const errorEl = fieldWrap
        ? fieldWrap.querySelector('.field-error')
        : null;

      if (errorEl) {
        errorEl.textContent =
          field.validationMessage || 'Please complete this field.';
      }

    }

    function clearError(field) {

      field.classList.remove('invalid');

      field.removeAttribute('aria-invalid');

      const fieldWrap = field.closest('.field');

      const errorEl = fieldWrap
        ? fieldWrap.querySelector('.field-error')
        : null;

      if (errorEl) {
        errorEl.textContent = '';
      }

    }

    fields.forEach(function (field) {

      field.addEventListener('input', function () {

        if (field.checkValidity()) {
          clearError(field);
        }

      });

      field.addEventListener('blur', function () {

        if (field.hasAttribute('required') && !field.checkValidity()) {
          showError(field);
        }

      });

    });

    form.addEventListener('submit', function (e) {

      let firstInvalid = null;

      fields.forEach(function (field) {

        if (!field.checkValidity()) {

          showError(field);

          if (!firstInvalid) {
            firstInvalid = field;
          }

        } else {

          clearError(field);

        }

      });

      if (firstInvalid) {

        e.preventDefault();

        firstInvalid.focus();

        firstInvalid.scrollIntoView({
          behavior: 'smooth',
          block: 'center'
        });

      }

    });

  });


  /* ---------- Date Inputs: Prevent Past Dates ---------- */

  const today = new Date().toISOString().split('T')[0];

  document.querySelectorAll('input[type="date"]').forEach(function (input) {

    input.setAttribute('min', today);

  });


  /* ---------- Footer Year ---------- */

  document.querySelectorAll('[data-year]').forEach(function (el) {

    el.textContent = String(new Date().getFullYear());

  });


  /* ---------- External Links: Open in New Tab ---------- */

  document.querySelectorAll('a[href^="http"]').forEach(function (link) {

    if (!link.hasAttribute('target')) {

      link.setAttribute('target', '_blank');

      link.setAttribute('rel', 'noopener noreferrer');

    }

  });


  /* ==========================================================================
     NITROSEND INTEGRATION POINT
     ========================================================================== */

  // Reserved for future approved NitroSend integration.


  /* ==========================================================================
     ANALYTICS INTEGRATION POINT
     ========================================================================== */

  // Reserved for approved analytics integration.

})();


/* ==========================================================================
   FORMSUBMIT.CO AJAX INTEGRATION
   20-second timeout + detailed error reporting
   ========================================================================== */

(function () {

  'use strict';

  document.querySelectorAll('form[data-fs-form]').forEach(function (form) {

    form.addEventListener('submit', async function (e) {

      // Respect the existing form validation.
      if (e.defaultPrevented) return;

      e.preventDefault();

      // Prevent duplicate submissions.
      if (form.dataset.submitting === 'true') return;

      const submitBtn = form.querySelector('button[type="submit"]');

      const originalText = submitBtn
        ? submitBtn.textContent
        : 'Send Message';

      form.dataset.submitting = 'true';

      if (submitBtn) {

        submitBtn.disabled = true;

        submitBtn.textContent = 'Sending...';

      }

      const controller = new AbortController();

      const timeout = setTimeout(function () {

        controller.abort();

      }, 20000);

      try {

        console.log('FORM: Starting submission.');

        /* ---------- Prepare Form Data ---------- */

        const formData = new FormData(form);

        const formObject = Object.fromEntries(formData.entries());

        /* ---------- Build AJAX Endpoint ---------- */

        const endpoint = new URL(form.action);

        if (endpoint.hostname !== 'formsubmit.co') {

          throw new Error('Incorrect FormSubmit endpoint.');

        }

        if (!endpoint.pathname.startsWith('/ajax/')) {

          endpoint.pathname = '/ajax' + endpoint.pathname;

        }

        console.log('FORM: Sending request to FormSubmit.');

        console.log('FORM: Endpoint:', endpoint.toString());

        /* ---------- Send Request ---------- */

        const response = await fetch(endpoint.toString(), {

          method: 'POST',

          headers: {

            'Content-Type': 'application/json',

            'Accept': 'application/json'

          },

          body: JSON.stringify(formObject),

          signal: controller.signal

        });

        console.log('HTTP STATUS:', response.status);

        /* ---------- Read Response ---------- */

        const responseText = await response.text();

        console.log('FORMSUBMIT RAW RESPONSE:', responseText);

        let data;

        try {

          data = JSON.parse(responseText);

        } catch (error) {

          throw new Error(
            'FormSubmit returned an unexpected response. HTTP ' +
            response.status
          );

        }

        console.log('FORMSUBMIT RESPONSE DATA:', data);

        /* ---------- Check HTTP Status ---------- */

        if (!response.ok) {

          throw new Error(
            'Server error: HTTP ' + response.status +
            '. ' + (data.message || 'Request rejected.')
          );

        }

        /* ---------- Check FormSubmit Status ---------- */

        if (
          !data ||
          (data.success !== true && data.success !== 'true')
        ) {

          throw new Error(
            'FormSubmit rejected the submission: ' +
            (data.message || 'No additional explanation provided.')
          );

        }

        /* ---------- Successful Submission ---------- */

        console.log('RESULT: SUBMISSION SUCCESSFUL');

        form.reset();

        openFsPopup();

      } catch (error) {

        console.error('FORMSUBMIT ERROR:', error);

        let message;

        if (error.name === 'AbortError') {

          message =
            'TIMEOUT: FormSubmit did not respond within 20 seconds. ' +
            'Check your internet connection and try again.';

        } else if (error instanceof TypeError) {

          message =
            'NETWORK ERROR: The browser could not complete the request. ' +
            'Check your internet connection or browser restrictions.';

        } else {

          message = error.message;

        }

        alert(
          'YOUR MESSAGE COULD NOT BE CONFIRMED.\n\n' + message
        );

      } finally {

        clearTimeout(timeout);

        form.dataset.submitting = 'false';

        if (submitBtn) {

          submitBtn.disabled = false;

          submitBtn.textContent = originalText;

        }

      }

    });

  });

})();


/* ==========================================================================
   SUCCESS POPUP HELPERS
   ========================================================================== */

function openFsPopup() {

  const overlay = document.getElementById('fsSuccessPopup');

  if (!overlay) return;

  overlay.classList.add('open');

  overlay.setAttribute('aria-hidden', 'false');

  document.body.style.overflow = 'hidden';

  const closeBtn = overlay.querySelector('.fs-close');

  if (closeBtn) {
    closeBtn.focus();
  }

}


function closeFsPopup() {

  const overlay = document.getElementById('fsSuccessPopup');

  if (!overlay) return;

  overlay.classList.remove('open');

  overlay.setAttribute('aria-hidden', 'true');

  document.body.style.overflow = '';

}


/* ==========================================================================
   POPUP EVENT LISTENERS
   ========================================================================== */

document.querySelectorAll('#fsSuccessPopup').forEach(function (overlay) {

  overlay.addEventListener('click', function (e) {

    if (e.target === overlay) {
      closeFsPopup();
    }

  });

  const closeBtn = overlay.querySelector('.fs-close');

  if (closeBtn) {
    closeBtn.addEventListener('click', closeFsPopup);
  }

});


document.addEventListener('keydown', function (e) {

  if (e.key === 'Escape') {
    closeFsPopup();
  }

});

/* ==========================================================================
   AllisonSaysWhat — Main JS
   Vanilla JavaScript — No dependencies
   ========================================================================== */

(function () {
  'use strict';

  const prefersReducedMotion =
    window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;


  /* ==========================================================================
     Mobile Menu
     ========================================================================== */

  const menuToggle = document.querySelector('.menu-toggle');
  const mobileMenu = document.getElementById('mobileMenu');

  function closeMobileMenu(returnFocus) {
    if (!menuToggle || !mobileMenu) return;
    menuToggle.setAttribute('aria-expanded', 'false');
    mobileMenu.hidden = true;
    mobileMenu.classList.remove('open');
    document.body.classList.remove('menu-open');
    if (returnFocus) menuToggle.focus();
  }

  if (menuToggle && mobileMenu) {

    menuToggle.addEventListener('click', function () {

      const isOpen = menuToggle.getAttribute('aria-expanded') === 'true';

      if (isOpen) {
        closeMobileMenu(false);
      } else {
        menuToggle.setAttribute('aria-expanded', 'true');
        mobileMenu.hidden = false;
        requestAnimationFrame(function () {
          mobileMenu.classList.add('open');
        });
        document.body.classList.add('menu-open');
      }

    });

    mobileMenu.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () {
        closeMobileMenu(false);
      });
    });

  }


  /* ==========================================================================
     Header Scroll State
     Uses requestAnimationFrame to avoid excessive scroll-event processing.
     ========================================================================== */

  const header = document.querySelector('.site-header');

  if (header) {

    let ticking = false;

    const onScroll = function () {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(function () {
        if (window.scrollY > 20) {
          header.classList.add('scrolled');
        } else {
          header.classList.remove('scrolled');
        }
        ticking = false;
      });
    };

    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });

  }


  /* ==========================================================================
     Scroll Reveal
     ========================================================================== */

  const revealEls = document.querySelectorAll('[data-reveal]');

  if (revealEls.length) {

    if (prefersReducedMotion) {

      revealEls.forEach(function (el) {
        el.classList.add('is-visible');
      });

    } else if ('IntersectionObserver' in window) {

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


  /* ==========================================================================
     Counters

     Two distinct behaviours:

     1. Historical / one-time animated counters
        Any [data-count] without data-growth-rate.
        Animates from 0 to the target once, then stops.
        Example: 55M+ organic views in under one year.

     2. Configurable continuous counters (estimated)
        Requires BOTH data-growth-rate > 0 AND data-estimated="true".
        Baseline is data-count. Growth is views per second.
        Displays the full formatted value. Updates every ~1s.
        Never implies a live platform connection — this is a
        local estimate from a supplied baseline + agreed rate.
        If configuration is missing or reduced-motion is preferred,
        falls back to a static display of data-count.

     Examples:
       <span data-count="55">0</span>
         → one-time animation to 55

       <span data-count="100000000" data-growth-rate="5.5" data-estimated="true">0</span>
         → animates to 100,000,000, then adds 5.5/sec,
           with an accessible "estimated" marker.
     ========================================================================== */

  function formatNumber(num, decimals) {
    const fixed = num.toFixed(decimals);
    const parts = fixed.split('.');
    parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    return parts.join('.');
  }

  function animateCounter(el, target, decimals, duration, onComplete) {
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
        if (onComplete) onComplete();
      }
    }
    requestAnimationFrame(tick);
  }

  function startContinuousCounter(el, initialValue, growthRate, decimals) {
    let currentValue = initialValue;
    return setInterval(function () {
      currentValue += growthRate;
      el.textContent = formatNumber(currentValue, decimals);
    }, 1000);
  }

  function initCounter(el) {

    const target = parseFloat(el.dataset.count);
    if (isNaN(target)) return;

    const decimals = parseInt(el.dataset.decimals || '0', 10);
    const growthRate = parseFloat(el.dataset.growthRate || '0');
    const isEstimated = el.dataset.estimated === 'true';

    // Reduced motion — show static value, no continuous updates.
    if (prefersReducedMotion) {
      el.textContent = formatNumber(target, decimals);
      return;
    }

    // Mark estimate for accessibility when continuous updates will occur.
    if (isEstimated && growthRate > 0) {
      el.setAttribute('title', 'Estimated value — updates over time');
      el.setAttribute('aria-label', 'Estimated value, updating');
    }

    animateCounter(el, target, decimals, 1600, function () {
      if (growthRate > 0) {
        startContinuousCounter(el, target, growthRate, decimals);
      }
    });

  }

  const counters = document.querySelectorAll('[data-count]');

  if (counters.length) {

    if ('IntersectionObserver' in window) {

      const cio = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            initCounter(entry.target);
            cio.unobserve(entry.target);
          }
        });
      }, { threshold: 0.5 });

      counters.forEach(function (el) {
        cio.observe(el);
      });

    } else {

      counters.forEach(function (el) {
        const target = parseFloat(el.dataset.count);
        const decimals = parseInt(el.dataset.decimals || '0', 10);
        if (!isNaN(target)) {
          el.textContent = formatNumber(target, decimals);
        }
      });

    }

  }


  /* ==========================================================================
     Accordions
     ========================================================================== */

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


  /* ==========================================================================
     Form Validation
     Preserves native validation. Does not interfere with FormSubmit.
     ========================================================================== */

  document.querySelectorAll('form[data-validate]').forEach(function (form) {

    const fields = form.querySelectorAll('input, select, textarea');

    function showError(field) {
      field.classList.add('invalid');
      field.setAttribute('aria-invalid', 'true');
      const fieldWrap = field.closest('.field');
      const errorEl = fieldWrap ? fieldWrap.querySelector('.field-error') : null;
      if (errorEl) {
        errorEl.textContent =
          field.validationMessage || 'Please complete this field.';
      }
    }

    function clearError(field) {
      field.classList.remove('invalid');
      field.removeAttribute('aria-invalid');
      const fieldWrap = field.closest('.field');
      const errorEl = fieldWrap ? fieldWrap.querySelector('.field-error') : null;
      if (errorEl) {
        errorEl.textContent = '';
      }
    }

    fields.forEach(function (field) {

      field.addEventListener('input', function () {
        // Live revalidation only after the field has been marked invalid.
        if (field.classList.contains('invalid')) {
          if (field.checkValidity()) {
            clearError(field);
          } else {
            showError(field);
          }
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
          if (!firstInvalid) firstInvalid = field;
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


  /* ==========================================================================
     Date Inputs — min = user's local calendar today
     Avoids UTC offset shifting the "today" boundary.
     ========================================================================== */

  (function () {
    const now = new Date();
    const minDate =
      now.getFullYear() + '-' +
      String(now.getMonth() + 1).padStart(2, '0') + '-' +
      String(now.getDate()).padStart(2, '0');

    document.querySelectorAll('input[type="date"]').forEach(function (input) {
      input.setAttribute('min', minDate);
    });
  })();


  /* ==========================================================================
     Footer Year
     ========================================================================== */

  document.querySelectorAll('[data-year]').forEach(function (el) {
    el.textContent = String(new Date().getFullYear());
  });


  /* ==========================================================================
     External Links — open in new tab with safe rel
     ========================================================================== */

  document.querySelectorAll('a[href^="http"]').forEach(function (link) {
    if (!link.hasAttribute('target')) {
      link.setAttribute('target', '_blank');
      link.setAttribute('rel', 'noopener noreferrer');
    }
  });


  /* ==========================================================================
     Success Popup — global helpers
     ========================================================================== */

  let lastFocusedElement = null;

  window.openFsPopup = function () {

    const overlay = document.getElementById('fsSuccessPopup');
    if (!overlay) return;

    lastFocusedElement = document.activeElement;

    overlay.classList.add('open');
    overlay.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';

    const closeBtn = overlay.querySelector('.fs-close');
    if (closeBtn) {
      closeBtn.focus();
    }

  };

  window.closeFsPopup = function () {

    const overlay = document.getElementById('fsSuccessPopup');
    if (!overlay) return;

    overlay.classList.remove('open');
    overlay.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';

    if (lastFocusedElement && typeof lastFocusedElement.focus === 'function') {
      lastFocusedElement.focus();
      lastFocusedElement = null;
    }

  };

  const fsOverlay = document.getElementById('fsSuccessPopup');

  if (fsOverlay) {

    fsOverlay.addEventListener('click', function (e) {
      if (e.target === fsOverlay) {
        closeFsPopup();
      }
    });

    const closeBtn = fsOverlay.querySelector('.fs-close');
    if (closeBtn) {
      closeBtn.addEventListener('click', closeFsPopup);
    }

  }


  /* ==========================================================================
     Global Escape Handler — popup (priority) then mobile menu
     ========================================================================== */

  document.addEventListener('keydown', function (e) {

    if (e.key !== 'Escape') return;

    const popup = document.getElementById('fsSuccessPopup');
    if (popup && popup.classList.contains('open')) {
      closeFsPopup();
      return;
    }

    if (menuToggle && menuToggle.getAttribute('aria-expanded') === 'true') {
      closeMobileMenu(true);
    }

  });


  /* ==========================================================================
     Focus Trap — only active while the popup is open
     ========================================================================== */

  document.addEventListener('keydown', function (e) {

    if (e.key !== 'Tab') return;

    const overlay = document.getElementById('fsSuccessPopup');
    if (!overlay || !overlay.classList.contains('open')) return;

    const focusable = overlay.querySelectorAll(
      'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
    );
    if (!focusable.length) return;

    const first = focusable[0];
    const last = focusable[focusable.length - 1];

    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }

  });


  /* ==========================================================================
     NITROSEND INTEGRATION POINT
     Reserved for future approved NitroSend integration.
     ========================================================================== */

  /* ==========================================================================
     ANALYTICS INTEGRATION POINT
     Reserved for approved analytics integration.
     ========================================================================== */

})();


/* ==========================================================================
   FORMSUBMIT.CO AJAX INTEGRATION
   20-second timeout, duplicate-submission guard, response validation.
   Success popup is only shown after FormSubmit confirms success.
   ========================================================================== */

(function () {
  'use strict';

  document.querySelectorAll('form[data-fs-form]').forEach(function (form) {

    form.addEventListener('submit', async function (e) {

      // If form validation already blocked the submit, do nothing.
      if (e.defaultPrevented) return;

      e.preventDefault();

      // Prevent duplicate submissions while a request is in flight.
      if (form.dataset.submitting === 'true') return;

      const submitBtn = form.querySelector('button[type="submit"]');
      const originalText = submitBtn ? submitBtn.textContent : 'Send Message';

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

        const formData = new FormData(form);
        const formObject = Object.fromEntries(formData.entries());

        const endpoint = new URL(form.action);

        if (endpoint.hostname !== 'formsubmit.co') {
          throw new Error('Incorrect FormSubmit endpoint.');
        }

        if (!endpoint.pathname.startsWith('/ajax/')) {
          endpoint.pathname = '/ajax' + endpoint.pathname;
        }

        const response = await fetch(endpoint.toString(), {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json'
          },
          body: JSON.stringify(formObject),
          signal: controller.signal
        });

        const responseText = await response.text();

        let data;
        try {
          data = JSON.parse(responseText);
        } catch (parseError) {
          throw new Error(
            'FormSubmit returned an unexpected response. HTTP ' + response.status
          );
        }

        if (!response.ok) {
          throw new Error(
            'Server error: HTTP ' + response.status + '. ' +
            (data.message || 'Request rejected.')
          );
        }

        if (!data || (data.success !== true && data.success !== 'true')) {
          throw new Error(
            'FormSubmit rejected the submission: ' +
            (data.message || 'No additional explanation provided.')
          );
        }

        // Confirmed success — only now do we reset and show the popup.
        form.reset();
        openFsPopup();

      } catch (error) {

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

        console.error('Form submission failed:', message);
        alert('YOUR MESSAGE COULD NOT BE CONFIRMED.\n\n' + message);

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

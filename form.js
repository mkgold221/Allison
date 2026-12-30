/* ==========================================================================
   AllisonSaysWhat — Form JS
   Form validation · FormSubmit AJAX · Success popup · Date inputs
   Vanilla JavaScript — No dependencies
   ========================================================================== */

(function () {
  'use strict';


  /* ==========================================================================
     Form Validation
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
      if (errorEl) errorEl.textContent = '';
    }

    fields.forEach(function (field) {

      field.addEventListener('input', function () {
        if (field.classList.contains('invalid')) {
          if (field.checkValidity()) clearError(field);
          else showError(field);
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
        firstInvalid.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    });

  });


  /* ==========================================================================
     Date Inputs — local calendar today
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
    if (closeBtn) closeBtn.focus();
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
      if (e.target === fsOverlay) closeFsPopup();
    });

    const closeBtn = fsOverlay.querySelector('.fs-close');
    if (closeBtn) closeBtn.addEventListener('click', closeFsPopup);

  }


  /* ==========================================================================
     Popup Escape Handler
     ========================================================================== */

  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    const popup = document.getElementById('fsSuccessPopup');
    if (popup && popup.classList.contains('open')) {
      closeFsPopup();
    }
  });


  /* ==========================================================================
     Popup Focus Trap (only while popup is open)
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

})();


/* ==========================================================================
   FORMSUBMIT.CO AJAX INTEGRATION
   JSON attempt → FormData retry → inline fallback with mailto.
   Success popup only after FormSubmit confirms success.
   ========================================================================== */

(function () {
  'use strict';

  function extractRecipient(form) {
    try {
      const m = form.action.match(/formsubmit\.co\/([^/?#]+)/);
      if (m && m[1]) {
        const decoded = decodeURIComponent(m[1]);
        if (decoded.indexOf('@') !== -1) return decoded;
      }
    } catch (e) { /* ignore */ }
    return 'activationwithallison@gmail.com';
  }

  function buildMailto(form) {
    const formData = new FormData(form);
    const lines = [];
    formData.forEach(function (value, key) {
      if (key.charAt(0) === '_') return;
      if (String(value).trim() === '') return;
      lines.push(key + ': ' + value);
    });
    const recipient = extractRecipient(form);
    const subject = 'Website enquiry';
    const body = lines.join('\n');
    return 'mailto:' + recipient +
           '?subject=' + encodeURIComponent(subject) +
           '&body=' + encodeURIComponent(body);
  }

  function getStatusEl(form) {
    let status = form.querySelector('.form-status');
    if (!status) {
      status = document.createElement('div');
      status.className = 'form-status';
      status.setAttribute('role', 'alert');
      status.style.cssText =
        'margin-top:12px;padding:12px 14px;border:1px solid #B5405B;' +
        'border-radius:10px;background:rgba(181,64,91,0.06);' +
        'color:#B5405B;font-size:14px;line-height:1.5;';
      form.appendChild(status);
    }
    return status;
  }

  function clearStatus(form) {
    const status = form.querySelector('.form-status');
    if (status) status.remove();
  }

  function showFallbackStatus(form, message) {
    const status = getStatusEl(form);
    status.textContent = '';
    const text = document.createElement('div');
    text.textContent = message;
    status.appendChild(text);
    const link = document.createElement('a');
    link.href = buildMailto(form);
    link.textContent = 'Send this message by email instead';
    link.style.cssText =
      'display:inline-block;margin-top:8px;font-weight:600;' +
      'text-decoration:underline;color:inherit;';
    status.appendChild(link);
  }

  document.querySelectorAll('form[data-fs-form]').forEach(function (form) {

    form.addEventListener('submit', async function (e) {

      if (e.defaultPrevented) return;
      e.preventDefault();
      if (form.dataset.submitting === 'true') return;

      clearStatus(form);

      const submitBtn = form.querySelector('button[type="submit"]');
      const originalText = submitBtn ? submitBtn.textContent : 'Send Message';
      form.dataset.submitting = 'true';

      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = 'Sending...';
      }

      const controller = new AbortController();
      const timeout = setTimeout(function () { controller.abort(); }, 20000);
      const formData = new FormData(form);

      let endpoint;
      try {
        endpoint = new URL(form.action);
        if (endpoint.hostname !== 'formsubmit.co') {
          throw new Error('Incorrect FormSubmit endpoint.');
        }
        if (!endpoint.pathname.startsWith('/ajax/')) {
          endpoint.pathname = '/ajax' + endpoint.pathname;
        }
      } catch (cfgErr) {
        clearTimeout(timeout);
        form.dataset.submitting = 'false';
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.textContent = originalText;
        }
        showFallbackStatus(form, 'Form configuration error: ' + cfgErr.message);
        return;
      }

      async function sendJson() {
        const payload = Object.fromEntries(formData.entries());
        delete payload._captcha;
        delete payload._honey;
        return fetch(endpoint.toString(), {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json'
          },
          body: JSON.stringify(payload),
          signal: controller.signal
        });
      }

      async function sendFormData() {
        return fetch(endpoint.toString(), {
          method: 'POST',
          headers: { 'Accept': 'application/json' },
          body: formData,
          signal: controller.signal
        });
      }

      try {
        let response;
        try {
          response = await sendJson();
        } catch (firstError) {
          if (firstError.name === 'AbortError') throw firstError;
          response = await sendFormData();
        }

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

        form.reset();
        openFsPopup();

      } catch (error) {
        let message;
        if (error.name === 'AbortError') {
          message =
            'The form service did not respond within 20 seconds. ' +
            'Check your internet connection and try again.';
        } else if (error instanceof TypeError) {
          message =
            'The browser could not reach formsubmit.co. ' +
            'This is usually caused by an ad blocker, a privacy extension, ' +
            'or a network that blocks the form service. ' +
            'You can send the same message by email instead:';
        } else {
          message = error.message;
        }
        showFallbackStatus(form, message);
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
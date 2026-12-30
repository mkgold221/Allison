/* ==========================================================================
   AllisonSaysWhat — Main JS
   Navigation · Scroll · Reveal · Counters · Accordions · Footer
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
        requestAnimationFrame(function () { mobileMenu.classList.add('open'); });
        document.body.classList.add('menu-open');
      }
    });

    mobileMenu.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () { closeMobileMenu(false); });
    });

  }


  /* ==========================================================================
     Header Scroll State
     ========================================================================== */

  const header = document.querySelector('.site-header');

  if (header) {
    let ticking = false;
    const onScroll = function () {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(function () {
        if (window.scrollY > 20) header.classList.add('scrolled');
        else header.classList.remove('scrolled');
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
      revealEls.forEach(function (el) { el.classList.add('is-visible'); });
    } else if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            io.unobserve(entry.target);
          }
        });
      }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
      revealEls.forEach(function (el) { io.observe(el); });
    } else {
      revealEls.forEach(function (el) { el.classList.add('is-visible'); });
    }
  }


  /* ==========================================================================
     Estimated Total Views — continuous timestamp-based counter
     --------------------------------------------------------------------------
     Edit VIEW_COUNTER_CONFIG only. All three values belong together.
       baseViews       — verified baseline (whole number)
       baseTimestamp   — reference date in UTC ms (Date.UTC(y,m,d))
                         month is 0-indexed, so 11 = December
       viewsPerSecond  — agreed estimated growth rate

     Element id: "view-counter"
     ========================================================================== */

  const VIEW_COUNTER_CONFIG = {
    baseViews: 155000000,
    baseTimestamp: Date.UTC(2026, 11, 30),
    viewsPerSecond: 3
  };

  let viewCounterInterval = null;

  function updateCounter() {
    const elapsedSeconds = Math.max(
      0,
      (Date.now() - VIEW_COUNTER_CONFIG.baseTimestamp) / 1000
    );

    const estimatedViews = Math.floor(
      VIEW_COUNTER_CONFIG.baseViews +
      elapsedSeconds * VIEW_COUNTER_CONFIG.viewsPerSecond
    );

    const counter = document.getElementById('view-counter');

    if (counter) {
      counter.textContent = estimatedViews.toLocaleString('en-US');
    }
  }

  if (document.getElementById('view-counter') && !viewCounterInterval) {
    updateCounter();
    viewCounterInterval = setInterval(updateCounter, 1000);
  }


  /* ==========================================================================
     One-time animated counters (historical / fixed stats only)
     Excludes #view-counter which uses the timestamp-based approach.
     ========================================================================== */

  function formatNumber(num, decimals) {
    const fixed = num.toFixed(decimals);
    const parts = fixed.split('.');
    parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    return parts.join('.');
  }

  function animateCounter(el) {
    const target = parseFloat(el.dataset.count);
    if (isNaN(target)) return;

    const decimals = parseInt(el.dataset.decimals || '0', 10);

    if (prefersReducedMotion) {
      el.textContent = formatNumber(target, decimals);
      return;
    }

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

  const counters = document.querySelectorAll('[data-count]:not(#view-counter)');

  if (counters.length) {
    if ('IntersectionObserver' in window) {
      const cio = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            animateCounter(entry.target);
            cio.unobserve(entry.target);
          }
        });
      }, { threshold: 0.5 });
      counters.forEach(function (el) { cio.observe(el); });
    } else {
      counters.forEach(function (el) {
        const target = parseFloat(el.dataset.count);
        const decimals = parseInt(el.dataset.decimals || '0', 10);
        if (!isNaN(target)) el.textContent = formatNumber(target, decimals);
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
     Footer Year
     ========================================================================== */

  document.querySelectorAll('[data-year]').forEach(function (el) {
    el.textContent = String(new Date().getFullYear());
  });


  /* ==========================================================================
     External Links — new tab with safe rel
     ========================================================================== */

  document.querySelectorAll('a[href^="http"]').forEach(function (link) {
    if (!link.hasAttribute('target')) {
      link.setAttribute('target', '_blank');
      link.setAttribute('rel', 'noopener noreferrer');
    }
  });


  /* ==========================================================================
     Escape Handler — mobile menu
     (Popup Escape is handled separately in form.js)
     ========================================================================== */

  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    if (menuToggle && menuToggle.getAttribute('aria-expanded') === 'true') {
      closeMobileMenu(true);
    }
  });

})();
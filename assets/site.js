/* AC Repair Coral Springs — Progressive Enhancement Interactions */
(function () {
  var doc = document.documentElement;
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* 1. Header scrolled shadow & floating back-to-top visibility */
  var header = document.querySelector('.acr-header');
  var toTop = document.createElement('a');
  toTop.className = 'acr-totop';
  toTop.href = '#top';
  toTop.setAttribute('aria-label', 'Back to top');
  toTop.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 19V5M5 12l7-7 7 7"/></svg>';
  document.body.appendChild(toTop);

  var ticking = false;
  function onScroll() {
    var y = window.scrollY || doc.scrollTop || 0;
    if (header) header.classList.toggle('is-scrolled', y > 8);
    toTop.classList.toggle('is-visible', y > 600);
    ticking = false;
  }
  window.addEventListener('scroll', function () {
    if (!ticking) {
      ticking = true;
      window.requestAnimationFrame(onScroll);
    }
  }, { passive: true });
  onScroll();

  /* 2. Mobile navigation drawer */
  var toggle = document.querySelector('.acr-menu-toggle');
  var drawer = document.getElementById('acr-drawer');
  if (toggle && drawer) {
    function setDrawer(open) {
      toggle.setAttribute('aria-expanded', String(open));
      drawer.classList.toggle('is-open', open);
    }
    toggle.addEventListener('click', function () {
      var isOpen = toggle.getAttribute('aria-expanded') === 'true';
      setDrawer(!isOpen);
    });
    drawer.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () {
        setDrawer(false);
      });
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && drawer.classList.contains('is-open')) {
        setDrawer(false);
        toggle.focus();
      }
    });
  }

  /* 3. Continuous sliding hero background carousel */
  var carousel = document.querySelector('.acr-carousel');
  if (carousel) {
    var slides = Array.prototype.slice.call(carousel.querySelectorAll('.acr-carousel__slide'));
    if (slides.length > 0) {
      var cur = 0;
      var leaving = -1;
      var timer = null;

      function syncSlides() {
        slides.forEach(function (slide, idx) {
          var isActive = idx === cur;
          var isLeaving = idx === leaving;
          slide.classList.toggle('is-active', isActive);
          slide.classList.toggle('is-leaving', isLeaving);
          if (isActive) {
            slide.removeAttribute('aria-hidden');
          } else {
            slide.setAttribute('aria-hidden', 'true');
          }
        });
      }

      function nextSlide() {
        leaving = cur;
        cur = (cur + 1) % slides.length;
        syncSlides();
      }

      syncSlides();
      if (!reduce && slides.length > 1) {
        timer = window.setInterval(nextSlide, 4500);
      }
    }
  }

  /* 4. Progressive enhancement for Contact Form 7 forms */
  document.querySelectorAll('.wpcf7-form').forEach(function (form) {
    var wrapper = form.closest('.wpcf7');
    var output = form.querySelector('.wpcf7-response-output');
    var srStatus = wrapper ? wrapper.querySelector('.screen-reader-response p') : null;

    function clearFieldErrors() {
      form.querySelectorAll('.wpcf7-not-valid-tip').forEach(function (tip) {
        tip.remove();
      });
      form.querySelectorAll('[aria-invalid]').forEach(function (field) {
        field.setAttribute('aria-invalid', 'false');
      });
    }

    function setFieldError(input, message) {
      input.setAttribute('aria-invalid', 'true');
      var wrap = input.closest('.wpcf7-form-control-wrap');
      if (wrap) {
        var tip = document.createElement('span');
        tip.className = 'wpcf7-not-valid-tip';
        tip.setAttribute('aria-hidden', 'true');
        tip.textContent = message;
        wrap.appendChild(tip);
      }
    }

    function setFormMessage(type, message) {
      if (output) {
        output.classList.remove('is-error', 'is-success');
        if (type) output.classList.add(type === 'error' ? 'is-error' : 'is-success');
        output.setAttribute('aria-hidden', 'false');
        output.textContent = message;
      }
      if (srStatus) {
        srStatus.textContent = message;
      }
    }

    form.addEventListener('submit', function (e) {
      clearFieldErrors();
      setFormMessage('', '');

      var emailInput = form.querySelector('input[name="YourEmail"]');
      var phoneInput = form.querySelector('input[name="Phone"]');
      var firstInvalid = null;

      if (emailInput) {
        var emailVal = emailInput.value.trim();
        var emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailVal);
        if (!emailVal) {
          setFieldError(emailInput, 'Please enter your email address.');
          firstInvalid = firstInvalid || emailInput;
        } else if (!emailOk) {
          setFieldError(emailInput, 'Please enter a valid email address.');
          firstInvalid = firstInvalid || emailInput;
        }
      }

      if (phoneInput) {
        var phoneVal = phoneInput.value.trim();
        var digits = phoneVal.replace(/\D/g, '');
        if (!phoneVal) {
          setFieldError(phoneInput, 'Please enter your phone number.');
          firstInvalid = firstInvalid || phoneInput;
        } else if (digits.length < 7) {
          setFieldError(phoneInput, 'Please enter a valid phone number.');
          firstInvalid = firstInvalid || phoneInput;
        }
      }

      if (firstInvalid) {
        e.preventDefault();
        setFormMessage('error', 'One or more fields have an error. Please check and try again.');
        firstInvalid.focus();
        return;
      }

      /* When running on the live WordPress origin, allow native form submission */
      if (window.location.hostname === 'ac-repaircoralsprings.com') {
        return;
      }

      /* On static/local preview, avoid broken cross-origin navigation and confirm validation */
      e.preventDefault();
      setFormMessage(
        'success',
        'Thank you — your details are validated. On the live website this submits directly; for immediate service now, call +954-372-1480.'
      );
      form.reset();
    });
  });

  /* 5. Scroll reveal: content gently fades and rises into place as it enters the viewport */
  if (!reduce && 'IntersectionObserver' in window) {
    var revealGroups = [
      { sel: '.acr-head, .acr-svc__head, .acr-why__head, .acr-faq__intro, .acr-intro__text, .acr-offers__note, .acr-brands__label, .acr-why__cta, .acr-reach__band', fx: 'up' },
      { sel: '.acr-intro .acr-media-card', fx: 'zoom' },
      /* "Hire us" section: text cascades, photo slides in ("How we help" stays static by request) */
      { sel: '.acr-about__text > *', fx: 'up', stagger: true, step: 90 },
      { sel: '.acr-about__media', fx: 'right' },
      { sel: '.acr-prose > h2, .acr-prose > h3, .acr-prose > p, .acr-prose > ul, .acr-prose > ol, .acr-prose > .acr-callout, .acr-prose > .acr-prose__deal, .acr-prose > .acr-tip', fx: 'up' },
      { sel: '.acr-ticket, .acr-why__card, .acr-svc__card, .acr-feature__card, .acr-steps__item, .acr-promo, .acr-brands li, .acr-post, .acr-faq__item', fx: 'up', stagger: true }
    ];
    var revealEls = [];
    revealGroups.forEach(function (g) {
      document.querySelectorAll(g.sel).forEach(function (el) {
        if (el.closest('.acr-hero, .acr-pagehero, .acr-header, .acr-footer, .acr-help') || el.classList.contains('acr-reveal')) return;
        el.classList.add('acr-reveal', 'acr-reveal--' + g.fx);
        var d = g.base || 0;
        if (g.stagger) {
          var i = Array.prototype.indexOf.call(el.parentNode.children, el);
          d += Math.min(i, 8) * (g.step || 70);
        }
        if (d) el.style.transitionDelay = d + 'ms';
        revealEls.push(el);
      });
    });
    if (revealEls.length) {
      doc.classList.add('acr-anim');
      var revealObserver = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          var el = entry.target;
          revealObserver.unobserve(el);
          el.classList.add('is-revealed');
          var delay = parseInt(el.style.transitionDelay, 10) || 0;
          /* hand control back to the element's own styles (hover lifts etc.) once the reveal has finished */
          setTimeout(function () {
            el.classList.remove('acr-reveal', 'acr-reveal--up', 'acr-reveal--zoom', 'acr-reveal--right', 'is-revealed');
            el.style.transitionDelay = '';
          }, 900 + delay);
        });
      }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
      revealEls.forEach(function (el) { revealObserver.observe(el); });
    }
  }
})();

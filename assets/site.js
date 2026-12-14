/* AC Repair Coral Springs — interactions (progressive enhancement: the page works without this file) */
(function () {
  var doc = document.documentElement;
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* 1. Scroll progress bar + header state + floating back-to-top */
  var bar = document.createElement('div');
  bar.className = 'acr-progress';
  bar.setAttribute('aria-hidden', 'true');
  document.body.appendChild(bar);

  var topBtn = document.createElement('a');
  topBtn.className = 'acr-totop';
  topBtn.href = '#top';
  topBtn.setAttribute('aria-label', 'Back to top');
  topBtn.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 19V5M5 12l7-7 7 7"/></svg>';
  document.body.appendChild(topBtn);

  var header = document.querySelector('.acr-header');
  var hero = document.querySelector('.acr-hero--photo:not(.acr-hero--carousel), .acr-pagehero--photo');
  var ticking = false;
  function onScroll() {
    var y = window.scrollY || doc.scrollTop;
    var max = doc.scrollHeight - window.innerHeight;
    bar.style.transform = 'scaleX(' + (max > 0 ? Math.min(y / max, 1) : 0) + ')';
    if (header) header.classList.toggle('is-scrolled', y > 8);
    topBtn.classList.toggle('is-visible', y > 700);
    if (hero && !reduce && y < 1200) hero.style.setProperty('--py', (y * 0.25).toFixed(1) + 'px');
    ticking = false;
  }
  window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  onScroll();

  /* 2. Mobile menu (animated drawer) */
  var toggle = document.querySelector('.acr-menu-toggle'), drawer = document.getElementById('acr-drawer');
  if (toggle && drawer) {
    toggle.addEventListener('click', function () {
      var open = toggle.getAttribute('aria-expanded') === 'true';
      toggle.setAttribute('aria-expanded', String(!open));
      drawer.classList.toggle('is-open', !open);
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && drawer.classList.contains('is-open')) { toggle.click(); toggle.focus(); }
    });
  }

  /* 3. Brand logos as a continuous marquee (clone is hidden from assistive tech) */
  var brands = document.querySelector('.acr-brands');
  if (brands && !reduce) {
    var wrap = document.createElement('div');
    wrap.className = 'acr-marquee';
    brands.parentNode.insertBefore(wrap, brands);
    var track = document.createElement('div');
    track.className = 'acr-marquee__track';
    wrap.appendChild(track);
    track.appendChild(brands);
    var clone = brands.cloneNode(true);
    clone.setAttribute('aria-hidden', 'true');
    clone.removeAttribute('aria-label');
    track.appendChild(clone);
  }

  /* 3b. Hero carousel: autoplay crossfade + swipe; pauses on hover/focus, off for reduced motion */
  var car = document.querySelector('.acr-hero--carousel');
  if (car) {
    var slides = car.querySelectorAll('.acr-carousel__slide'), cur = 0, timer = null, hold = false;
    var setState = function (el, on) { el.classList.toggle('is-active', on); el.inert = !on; if (on) el.removeAttribute('aria-hidden'); else el.setAttribute('aria-hidden', 'true'); };
    slides.forEach(function (sl, i) { setState(sl, i === 0); });
    var play = function () { clearInterval(timer); timer = (!reduce && !hold) ? setInterval(function () { go(cur + 1); }, 6000) : null; };
    var go = function (n) { setState(slides[cur], false); cur = (n + slides.length) % slides.length; setState(slides[cur], true); play(); };
    car.addEventListener('mouseenter', function () { hold = true; play(); });
    car.addEventListener('mouseleave', function () { hold = false; play(); });
    car.addEventListener('focusin', function () { hold = true; play(); });
    car.addEventListener('focusout', function (e) { if (!car.contains(e.relatedTarget)) { hold = false; play(); } });
    var sx = null;
    car.addEventListener('pointerdown', function (e) { if (e.pointerType !== 'mouse') sx = e.clientX; });
    car.addEventListener('pointerup', function (e) { if (sx !== null && Math.abs(e.clientX - sx) > 50) go(cur + (e.clientX < sx ? 1 : -1)); sx = null; });
    play();
  }

  /* 4. Pointer glow on cards */
  document.querySelectorAll('.acr-why li, .acr-badges li, .acr-leadform, .acr-tile--cta').forEach(function (el) {
    el.addEventListener('pointermove', function (e) {
      var r = el.getBoundingClientRect();
      el.style.setProperty('--mx', (e.clientX - r.left) + 'px');
      el.style.setProperty('--my', (e.clientY - r.top) + 'px');
    });
  });

  /* 5. Reveal on scroll, staggered within each group */
  if (reduce || !('IntersectionObserver' in window)) return;
  var groups = [
    '.acr-badges > li', '.acr-tickets > li', '.acr-why > li', '.acr-tiles > li', '.acr-promos > li', '.acr-posts > li',
    '.acr-about__media', '.acr-about__text', '.acr-head', '.acr-why__head', '.acr-why__cta',
    '.acr-cta__text', '.acr-cta .acr-map', '.acr-layout > *', '.acr-layout__aside > *', '.acr-footer__grid > div',
    '.acr-pagehero .acr-container > *', '.acr-hero__text > *', '.acr-contactband .acr-leadform'
  ];
  var els = [];
  groups.forEach(function (sel) {
    document.querySelectorAll(sel).forEach(function (el) {
      if (el.classList.contains('acr-reveal')) return;
      var i = Array.prototype.indexOf.call(el.parentNode.children, el);
      el.classList.add('acr-reveal');
      el.style.setProperty('--d', Math.min(i, 8) * 70 + 'ms');
      els.push(el);
    });
  });
  doc.classList.add('acr-js-reveal');
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) {
      if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); }
    });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
  els.forEach(function (el) { io.observe(el); });
})();

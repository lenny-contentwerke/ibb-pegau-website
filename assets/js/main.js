/* IBB Pegau – Seitenlogik */
(function () {
  var header = document.querySelector('.site-header');
  var toggle = document.querySelector('.nav__toggle');
  var sticky = document.querySelector('.sticky-cta');
  var alwaysSolid = header && header.hasAttribute('data-solid');

  function onScroll() {
    var y = window.scrollY;
    if (header) header.classList.toggle('is-solid', alwaysSolid || y > 40);
    if (sticky) sticky.classList.toggle('is-visible', y > window.innerHeight * 0.7);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  if (toggle) {
    toggle.addEventListener('click', function () {
      var open = document.body.classList.toggle('nav-open');
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    document.querySelectorAll('.nav__links a').forEach(function (a) {
      a.addEventListener('click', function () {
        document.body.classList.remove('nav-open');
        toggle.setAttribute('aria-expanded', 'false');
      });
    });
  }

  // Reveal beim Scrollen
  var els = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    els.forEach(function (el) { io.observe(el); });
  } else {
    els.forEach(function (el) { el.classList.add('is-in'); });
  }

  // Hintergrundvideo im Hero – eigene MP4-Datei, startet sofort nach dem Laden.
  // Kein YouTube: keine Steuerung/Symbole, keine Verbindung zu Google.
  // Bis das Video läuft, ist ein Standbild aus dem Video zu sehen (poster).
  var VIDEO_DESKTOP = 'assets/video/ibb-hero-1600.mp4';
  var VIDEO_MOBILE = 'assets/video/ibb-hero-540.mp4';
  var VIDEO_POSTER = 'assets/video/ibb-hero-poster.jpg';
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var saveData = navigator.connection && navigator.connection.saveData;
  if (!reduce && !saveData) {
    var small = window.matchMedia('(max-width: 900px)').matches;
    document.querySelectorAll('.hero:not(.hero--sub) .hero__bg, .funnel-page__bg').forEach(function (bg) {  // Unterseiten (hero--sub) zeigen ein festes Bild
      var box = document.createElement('div');
      box.className = 'bg-video is-playing';
      box.setAttribute('aria-hidden', 'true');
      var v = document.createElement('video');
      v.muted = true;            // stumm ist Voraussetzung für Autoplay
      v.defaultMuted = true;
      v.loop = true;
      v.autoplay = true;
      v.playsInline = true;
      v.setAttribute('muted', '');
      v.setAttribute('playsinline', '');
      v.setAttribute('disablepictureinpicture', '');
      v.preload = 'auto';
      v.poster = VIDEO_POSTER;
      v.src = small ? VIDEO_MOBILE : VIDEO_DESKTOP;
      v.tabIndex = -1;
      box.appendChild(v);
      bg.appendChild(box);
      var p = v.play();
      if (p && p.catch) p.catch(function () { /* Autoplay blockiert: Standbild bleibt stehen */ });
    });
  }

  var yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();
})();

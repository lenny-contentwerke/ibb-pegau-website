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

  // YouTube-Hintergrundvideo im Hero (das Foto bleibt als Vorschaubild darunter)
  var VIDEO_ID = 'w3gMKFnRRQ8';
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var saveData = navigator.connection && navigator.connection.saveData;
  var bgs = document.querySelectorAll('.hero__bg, .funnel-page__bg');
  if (VIDEO_ID && !reduce && !saveData && bgs.length) {
    // Das Video wird erst sichtbar, wenn es nachweislich läuft und YouTube seine
    // Start-Einblendung (Play/Pause, Pfeile, Titel) ausgeblendet hat. Bei Pause,
    // Puffern o. Ä. wird es sofort wieder ausgeblendet – dann sieht man das Foto.
    var SHOW_DELAY = 2500;
    var players = [];
    bgs.forEach(function (bg, i) {
      var box = document.createElement('div');
      box.className = 'bg-video';
      box.setAttribute('aria-hidden', 'true');
      var mount = document.createElement('div');
      mount.id = 'bg-video-' + i;
      box.appendChild(mount);
      bg.appendChild(box);
      players.push({ box: box, mount: mount });
    });

    window.IBB_BG_PLAYERS = [];
    // YouTube blendet bei stummen Videos automatische Untertitel ein – abschalten
    function noCaptions(pl) {
      try { pl.setOption('captions', 'track', {}); pl.unloadModule('captions'); pl.unloadModule('cc'); } catch (err) {}
    }
    window.onYouTubeIframeAPIReady = function () {
      players.forEach(function (p) {
        var timer = null;
        var looping = false;
        var player = new YT.Player(p.mount.id, {
          host: 'https://www.youtube-nocookie.com',
          videoId: VIDEO_ID,
          playerVars: {
            autoplay: 1, mute: 1, controls: 0, disablekb: 1, fs: 0, rel: 0,
            iv_load_policy: 3, modestbranding: 1, playsinline: 1, showinfo: 0, cc_load_policy: 0, cc_lang_pref: 'xx', hl: 'de'
          },
          events: {
            onReady: function (e) {
              window.IBB_BG_PLAYERS.push(e.target);
              var f = e.target.getIframe();
              f.tabIndex = -1;
              f.title = 'Hintergrundvideo IBB Pegau';
              e.target.mute();
              e.target.playVideo();
              // Eigene Endlosschleife: Video kurz vor Ende weich aufs Foto ausblenden,
              // zurückspulen und erst wieder einblenden, wenn YouTubes Einblendung weg ist
              setInterval(function () {
                var d = player.getDuration ? player.getDuration() : 0;
                var t = player.getCurrentTime ? player.getCurrentTime() : 0;
                if (!d || looping) return;
                if (t > d - 1.8) {
                  looping = true;
                  clearTimeout(timer);
                  p.box.classList.remove('is-playing');
                  setTimeout(function () {
                    player.seekTo(0.05, true);
                    player.playVideo();
                    timer = setTimeout(function () {
                      looping = false;
                      if (player.getPlayerState() === YT.PlayerState.PLAYING) p.box.classList.add('is-playing');
                    }, SHOW_DELAY);
                  }, 1300);
                }
              }, 200);
            },
            onStateChange: function (e) {
              if (looping) return; // während der Schleife steuert der Loop-Timer
              clearTimeout(timer);
              if (e.data === YT.PlayerState.PLAYING) {
                noCaptions(e.target);
                timer = setTimeout(function () { p.box.classList.add('is-playing'); }, SHOW_DELAY);
              } else if (e.data !== YT.PlayerState.BUFFERING || !p.box.classList.contains('is-playing')) {
                p.box.classList.remove('is-playing');
                if (e.data === YT.PlayerState.PAUSED || e.data === YT.PlayerState.ENDED || e.data === YT.PlayerState.CUED) {
                  e.target.playVideo();
                }
              }
            }
          }
        });
      });
    };
    var s = document.createElement('script');
    s.src = 'https://www.youtube.com/iframe_api';
    s.async = true;
    document.head.appendChild(s);
  }

  var yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();
})();

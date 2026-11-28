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
    var SHOW_AFTER = 4500;   // ms ununterbrochene Wiedergabe, bevor das Video sichtbar wird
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
        var playingSince = 0;  // Zeitpunkt, seit dem das Video ununterbrochen läuft
        var readyAt = 0;
        var captionsOff = false;
        var looping = false;
        function hide() { p.box.classList.remove('is-playing'); }
        new YT.Player(p.mount.id, {
          host: 'https://www.youtube-nocookie.com',
          videoId: VIDEO_ID,
          playerVars: {
            autoplay: 1, mute: 1, controls: 0, disablekb: 1, fs: 0, rel: 0,
            iv_load_policy: 3, modestbranding: 1, playsinline: 1, showinfo: 0, cc_load_policy: 0, cc_lang_pref: 'xx', hl: 'de'
          },
          events: {
            onReady: function (e) {
              var player = e.target;
              window.IBB_BG_PLAYERS.push(player);
              var f = player.getIframe();
              f.tabIndex = -1;
              f.title = 'Hintergrundvideo IBB Pegau';
              player.mute();
              readyAt = Date.now();
              // Ein Takt steuert alles: Sichtbarkeit, Endlosschleife, Neustart.
              // Sichtbar wird das Video erst nach SHOW_AFTER ms echter Wiedergabe –
              // so lange zeigt YouTube nach dem Start seine Steuerung (Pause, Pfeile).
              setInterval(function () {
                var state = player.getPlayerState();
                var t = player.getCurrentTime() || 0;
                var d = player.getDuration() || 0;
                var now = Date.now();
                if (state === YT.PlayerState.PLAYING) {
                  if (!captionsOff) { noCaptions(player); captionsOff = true; }
                  if (!playingSince) playingSince = now;
                  if (looping) return;
                  if (d && t > d - 1.8) {            // kurz vor Ende: ausblenden, zurückspulen
                    looping = true;
                    hide();
                    setTimeout(function () {
                      player.seekTo(0.05, true);
                      playingSince = Date.now();      // nach dem Zurückspulen wieder SHOW_AFTER abwarten
                      looping = false;
                    }, 1300);
                    return;
                  }
                  if (now - playingSince >= SHOW_AFTER) p.box.classList.add('is-playing');
                } else {
                  playingSince = 0;
                  hide();                             // Pause, Puffern, Ende: sofort Foto zeigen
                  if (state !== YT.PlayerState.BUFFERING && now - readyAt > 1500) player.playVideo();
                }
              }, 150);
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

/* IBB Pegau – Anfrage-Funnel
   3 Klick-Schritte + Kontaktdaten. Auswahl springt automatisch weiter.

   VERSAND: Die Anfrage geht als JSON per POST an send.php, das sie per E-Mail
   an kontakt@ibb-pegau.de schickt (Empfänger in send.php einstellbar).
   Voraussetzung: Webhosting mit PHP.
   Lokal (localhost / Datei geöffnet) läuft das Formular im Demo-Modus:
   Es zeigt die Danke-Seite, verschickt aber NICHTS. */
var FORM_ENDPOINT = 'send.php';
// Demo-Modus lokal und auf GitHub Pages (Vorschau ohne PHP)
var DEMO_MODE = location.protocol === 'file:' || /^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname) || /\.github\.io$/.test(location.hostname);

(function () {
  var form = document.getElementById('funnel');
  if (!form) return;
  var steps = Array.prototype.slice.call(form.querySelectorAll('.fstep'));
  var bar = document.getElementById('bar');
  var back = document.getElementById('back');
  var info = document.getElementById('stepinfo');
  var chips = document.getElementById('chips');
  var F = form.elements;
  var TOTAL = 4;
  var current = 1;

  function show(step) {
    current = step;
    steps.forEach(function (s) { s.classList.toggle('is-active', String(s.dataset.step) === String(step)); });
    var done = step === 'done';
    bar.style.width = done ? '100%' : ((step - 1) / TOTAL * 100 + 6) + '%';
    back.classList.toggle('is-shown', !done && step > 1);
    info.textContent = done ? 'Fertig' : 'Schritt ' + step + ' von ' + TOTAL;
    if (step === 4) renderChips();
    var active = form.querySelector('.fstep.is-active');
    var focusEl = done ? active : active.querySelector('input:checked, input:not([type=hidden]):not([tabindex="-1"])');
    if (focusEl && window.innerWidth > 640) focusEl.focus({ preventScroll: true });
    var top = form.getBoundingClientRect().top + window.scrollY - 110;
    if (window.scrollY > top) window.scrollTo({ top: top, behavior: 'smooth' });
  }

  function val(name) {
    var el = form.querySelector('input[name="' + name + '"]:checked');
    return el ? el.value : '';
  }

  function renderChips() {
    chips.innerHTML = '';
    ['hallentyp', 'groesse', 'zeitpunkt'].forEach(function (n) {
      var v = val(n);
      if (v) { var s = document.createElement('span'); s.textContent = v; chips.appendChild(s); }
    });
  }

  // Auto-Weiter bei Auswahl
  form.querySelectorAll('.fstep[data-step="1"] input, .fstep[data-step="2"] input, .fstep[data-step="3"] input').forEach(function (inp) {
    inp.addEventListener('change', function () {
      var s = Number(inp.closest('.fstep').dataset.step);
      setTimeout(function () { show(s + 1); }, 260);
    });
  });
  back.addEventListener('click', function () { if (current > 1) show(current - 1); });

  // Vorauswahl über ?typ=landwirtschaft | gewerbe
  var typ = new URLSearchParams(location.search).get('typ');
  var map = { landwirtschaft: 't1', gewerbe: 't2', industrie: 't3' };
  if (typ && map[typ]) { document.getElementById(map[typ]).checked = true; show(2); }
  else show(1);

  function setErr(id, msg, input) {
    document.getElementById('err-' + id).textContent = msg;
    if (input) input.setAttribute('aria-invalid', msg ? 'true' : 'false');
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var name = F.name.value.trim();
    var email = F.email.value.trim();
    var ok = true;
    setErr('name', name.length < 2 ? 'Bitte geben Sie Ihren Namen an.' : '', F.name);
    setErr('email', /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ? '' : 'Bitte geben Sie eine gültige E-Mail-Adresse an.', F.email);
    setErr('consent', F.datenschutz.checked ? '' : 'Bitte bestätigen Sie die Datenschutzerklärung.');
    if (name.length < 2 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !F.datenschutz.checked) ok = false;
    if (!ok) { var f = form.querySelector('[aria-invalid="true"]'); if (f) f.focus(); return; }
    if (F.website.value) { show('done'); return; } // Spam-Schutz

    var payload = {
      hallentyp: val('hallentyp'), groesse: val('groesse'), zeitpunkt: val('zeitpunkt'),
      name: name, email: email, telefon: F.telefon.value.trim(),
      quelle: document.referrer || 'direkt', seite: location.href
    };
    var btn = document.getElementById('submit');
    btn.disabled = true; btn.textContent = 'Wird gesendet …';

    if (!FORM_ENDPOINT || DEMO_MODE) {
      console.warn('[IBB Anfrage] Demo-Modus (lokal) – nichts versendet. Online geht die Anfrage an send.php.', payload);
      show('done');
      return;
    }
    fetch(FORM_ENDPOINT, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) })
      .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { if (!r.ok || !j.ok) throw new Error(r.status); show('done'); }); })
      .catch(function () {
        btn.disabled = false; btn.textContent = 'Anfrage senden';
        setErr('consent', 'Das hat leider nicht geklappt. Bitte versuchen Sie es erneut oder rufen Sie uns an: 034296 730.');
      });
  });
})();

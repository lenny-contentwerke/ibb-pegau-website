# IBB Pegau – Website

Statische Website (HTML/CSS/JS) plus ein kleines PHP-Skript für den Formularversand.
Kein Build-Schritt nötig: Den kompletten Ordnerinhalt auf den Webspace hochladen – fertig.

## Ordnerstruktur

```
ibb-pegau-website/
├── index.html            Startseite
├── landwirtschaft.html   Unterseite Landwirtschaftliche Hallen
├── gewerbehallen.html    Unterseite Gewerbehallen
├── anfrage.html          Anfrage-Funnel (3 Klicks + Kontaktdaten)
├── impressum.html        Impressum (übernommen von ibb-boennigheim.de)
├── datenschutz.html      Datenschutzerklärung (übernommen von ibb-boennigheim.de)
├── send.php              Verschickt die Anfrage per E-Mail
├── robots.txt
├── sitemap.xml
└── assets/
    ├── css/style.css     Komplettes Design (Farben, Schrift, Kampagnen-Boxen, Buttons)
    ├── css/fonts.css     Lokale Schriften (@font-face)
    ├── fonts/            Barlow + League Spartan als woff2 (lokal, keine Google-Verbindung)
    ├── js/main.js        Navigation, Scroll-Effekte, YouTube-Hintergrundvideo
    ├── js/anfrage.js     Logik des Anfrage-Funnels
    └── img/              Alle Bilder (Logo, Hallenfotos, Prozessbilder) – Hero/Banner in 2560 px
```

## Wichtige Einstellungen

| Was | Wo |
|---|---|
| Empfänger der Anfragen (aktuell kontakt@ibb-pegau.de) | `send.php`, Variable `$EMPFAENGER` |
| Absenderadresse der Mails (muss zur Domain gehören) | `send.php`, Variable `$ABSENDER` |
| Hintergrundvideo (YouTube-ID, aktuell `w3gMKFnRRQ8`) | `assets/js/main.js`, Variable `VIDEO_ID` |
| Telefonnummer, Texte, Bilder | direkt in den HTML-Dateien |

Header und Footer stehen in jeder HTML-Datei einzeln – Änderungen am Menü bitte in allen sechs Dateien machen.

## Live-Gang – Checkliste

1. **Hosting mit PHP** (z. B. IONOS, Strato, All-Inkl). Ohne PHP funktioniert der Formularversand nicht.
2. Ordnerinhalt per FTP/SFTP ins Webroot der Domain laden.
3. **Formular testen**: Eine Testanfrage abschicken und prüfen, ob sie bei kontakt@ibb-pegau.de ankommt
   (auch im Spam-Ordner nachsehen). Lokal läuft das Formular nur im Demo-Modus und verschickt nichts.
4. **Cookie-/Consent-Banner** prüfen: Die Schriften sind lokal eingebunden (keine Verbindung zu Google).
   Das YouTube-Hintergrundvideo lädt aber weiterhin Inhalte von YouTube/Google – dafür ggf. ein
   Consent-Tool einsetzen oder das Video als eigene MP4-Datei hosten.
5. Impressum/Datenschutz sind als eigene Seiten eingebaut (Texte von ibb-boennigheim.de übernommen) – rechtlich prüfen lassen (z. B. TMG → DDG, Google Maps wird nicht genutzt).
6. Bei Bedarf: Weiterleitungen von alten URLs (z. B. `/formular` → `/anfrage.html`) beim Hoster einrichten.

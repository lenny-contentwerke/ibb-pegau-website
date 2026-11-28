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
    ├── video/            Hintergrundvideo als MP4 (Desktop 1600 px, Handy 960 px) + Standbild
    ├── fonts/            Barlow + League Spartan als woff2 (lokal, keine Google-Verbindung)
    ├── js/main.js        Navigation, Scroll-Effekte, Hintergrundvideo
    ├── js/anfrage.js     Logik des Anfrage-Funnels
    └── img/              Alle Bilder (Logo, Hallenfotos, Prozessbilder) – Hero/Banner in 2560 px
```

## Wichtige Einstellungen

| Was | Wo |
|---|---|
| Empfänger der Anfragen (aktuell kontakt@ibb-pegau.de) | `send.php`, Variable `$EMPFAENGER` |
| Absenderadresse der Mails (muss zur Domain gehören) | `send.php`, Variable `$ABSENDER` |
| Hintergrundvideo (MP4-Dateien, Quelle: youtu.be/w3gMKFnRRQ8) | `assets/video/`, Pfade in `assets/js/main.js` (`VIDEO_DESKTOP`, `VIDEO_MOBILE`, `VIDEO_POSTER`) |
| Telefonnummer, Texte, Bilder | direkt in den HTML-Dateien |

Header und Footer stehen in jeder HTML-Datei einzeln – Änderungen am Menü bitte in allen sechs Dateien machen.

## Live-Gang – Checkliste

1. **Hosting mit PHP** (z. B. IONOS, Strato, All-Inkl). Ohne PHP funktioniert der Formularversand nicht.
2. Ordnerinhalt per FTP/SFTP ins Webroot der Domain laden.
3. **Formular testen**: Eine Testanfrage abschicken und prüfen, ob sie bei kontakt@ibb-pegau.de ankommt
   (auch im Spam-Ordner nachsehen). Lokal läuft das Formular nur im Demo-Modus und verschickt nichts.
4. **Keine externen Dienste**: Schriften und Hintergrundvideo liegen lokal – die Seite baut keine
   Verbindung zu Google/YouTube auf. Ein Cookie-Banner ist dafür nicht nötig.
5. Impressum/Datenschutz sind als eigene Seiten eingebaut (Texte von ibb-boennigheim.de übernommen) – rechtlich prüfen lassen (z. B. TMG → DDG; YouTube und Google Maps werden nicht genutzt).
6. Bei Bedarf: Weiterleitungen von alten URLs (z. B. `/formular` → `/anfrage.html`) beim Hoster einrichten.

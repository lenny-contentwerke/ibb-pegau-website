<?php
/**
 * IBB Pegau – Versand des Anfrage-Formulars per E-Mail
 *
 * Läuft auf jedem Webhosting mit PHP (z. B. IONOS, Strato, All-Inkl, Hetzner Webhosting).
 * Empfängt die Anfrage als JSON von assets/js/anfrage.js und schickt sie per mail().
 *
 * EINSTELLUNGEN – bei Bedarf anpassen:
 */
$EMPFAENGER = 'kontakt@ibb-pegau.de';          // hier kommen die Anfragen an
$ABSENDER   = 'website@ibb-pegau.de';          // muss eine Adresse der eigenen Domain sein (sonst Spam-Ordner)
$BETREFF    = 'Neue Hallen-Anfrage über ibb-pegau.de';

// ---------------------------------------------------------------------------

header('Content-Type: application/json; charset=utf-8');

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['ok' => false, 'error' => 'method']);
    exit;
}

$data = json_decode(file_get_contents('php://input'), true);
if (!is_array($data)) {
    http_response_code(400);
    echo json_encode(['ok' => false, 'error' => 'invalid']);
    exit;
}

// Spam-Schutz: verstecktes Feld muss leer sein
if (!empty($data['website'])) {
    echo json_encode(['ok' => true]);
    exit;
}

// Einfache Drossel: max. 1 Anfrage pro 30 Sekunden je Besucher
session_start();
if (isset($_SESSION['ibb_last']) && time() - $_SESSION['ibb_last'] < 30) {
    http_response_code(429);
    echo json_encode(['ok' => false, 'error' => 'rate']);
    exit;
}

function feld($data, $key, $max = 200) {
    $v = isset($data[$key]) ? (string) $data[$key] : '';
    $v = str_replace(["\r", "\n", "\0"], ' ', $v);   // verhindert Header-Injection
    return trim(mb_substr(strip_tags($v), 0, $max));
}

$name      = feld($data, 'name', 120);
$email     = feld($data, 'email', 160);
$telefon   = feld($data, 'telefon', 60);
$hallentyp = feld($data, 'hallentyp');
$groesse   = feld($data, 'groesse');
$zeitpunkt = feld($data, 'zeitpunkt');
$seite     = feld($data, 'seite', 300);
$quelle    = feld($data, 'quelle', 300);

if (mb_strlen($name) < 2 || !filter_var($email, FILTER_VALIDATE_EMAIL)) {
    http_response_code(422);
    echo json_encode(['ok' => false, 'error' => 'validation']);
    exit;
}

$text  = "Neue Anfrage über das Formular auf ibb-pegau.de\n";
$text .= "==============================================\n\n";
$text .= "Hallentyp:   $hallentyp\n";
$text .= "Größe:       $groesse\n";
$text .= "Zeitpunkt:   $zeitpunkt\n\n";
$text .= "Name:        $name\n";
$text .= "E-Mail:      $email\n";
$text .= "Telefon:     " . ($telefon !== '' ? $telefon : '–') . "\n\n";
$text .= "Gesendet am: " . date('d.m.Y H:i') . " Uhr\n";
$text .= "Formular:    $seite\n";
$text .= "Herkunft:    $quelle\n";
$text .= "Datenschutz: akzeptiert\n";

$headers  = "From: IBB Pegau Website <$ABSENDER>\r\n";
$headers .= "Reply-To: $name <$email>\r\n";
$headers .= "MIME-Version: 1.0\r\n";
$headers .= "Content-Type: text/plain; charset=UTF-8\r\n";
$headers .= "Content-Transfer-Encoding: 8bit\r\n";

$subject = '=?UTF-8?B?' . base64_encode($BETREFF . ' – ' . $hallentyp) . '?=';

$ok = mail($EMPFAENGER, $subject, $text, $headers, '-f' . $ABSENDER);

if ($ok) {
    $_SESSION['ibb_last'] = time();
    echo json_encode(['ok' => true]);
} else {
    http_response_code(500);
    echo json_encode(['ok' => false, 'error' => 'mail']);
}

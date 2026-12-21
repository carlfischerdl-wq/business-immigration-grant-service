<?php
// ============================================================
// Kontaktformular: prüft die Anfrage und verschickt sie per E-Mail.
// Einstellungen stehen in config.php (Vorlage: config.example.php).
// Benötigt PHP 7.4 oder neuer, keine weiteren Pakete.
//
// GET  senden.php  -> Rechenaufgabe (unsichtbares Captcha)
// POST senden.php  -> Formulardaten + Lösung als JSON
// ============================================================
declare(strict_types=1);
ini_set('display_errors', '0');

const AUFWAND       = 50000; // Rechenaufgabe: höchstens so viele Versuche im Browser
const MIN_SEKUNDEN  = 3;     // schneller füllt kein Mensch das Formular aus
const MAX_SEKUNDEN  = 7200;  // danach ist die Aufgabe abgelaufen
const MAX_JE_STUNDE = 10;    // Anfragen pro Internetanschluss und Stunde

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
header('X-Robots-Tag: noindex');

function antwort(int $status, array $daten): void
{
    http_response_code($status);
    echo json_encode($daten);
    exit;
}

// Technische Fehler: Details nur ins Server-Protokoll, nie an den Besucher
function stoerung(int $status, string $code, string $detail): void
{
    error_log('BIGS-Kontaktformular: ' . $detail);
    antwort($status, ['ok' => false, 'code' => $code]);
}

// ---------- Einstellungen ----------
$cfg = is_file(__DIR__ . '/config.php') ? require __DIR__ . '/config.php' : null;
if (!is_array($cfg)) {
    stoerung(503, 'config', 'config.php fehlt oder ist ungültig.');
}
$empfaenger = (string)($cfg['empfaenger'] ?? '');
$absender   = (string)($cfg['absender'] ?? '');
$versand    = (string)($cfg['versand'] ?? 'smtp');
$smtp       = (array)($cfg['smtp'] ?? []);
if (!filter_var($empfaenger, FILTER_VALIDATE_EMAIL) || !filter_var($absender, FILTER_VALIDATE_EMAIL)) {
    stoerung(503, 'config', 'Empfänger oder Absender in config.php ist keine gültige E-Mail-Adresse.');
}
if ($versand !== 'mail' && (empty($smtp['server']) || empty($smtp['benutzer']) || empty($smtp['passwort']))) {
    stoerung(503, 'config', 'SMTP-Zugangsdaten in config.php sind nicht vollständig.');
}

// ---------- Ablage (Schlüssel, benutzte Aufgaben, Zähler) ----------
$ablage = (string)($cfg['ablage'] ?? '');
if ($ablage === '') {
    $ablage = sys_get_temp_dir() . '/bigs-kontakt-' . substr(hash('sha256', __DIR__), 0, 12);
}
if (!is_dir($ablage) && !@mkdir($ablage, 0700, true) && !is_dir($ablage)) {
    stoerung(500, 'server', 'Ablage-Ordner lässt sich nicht anlegen: ' . $ablage);
}

function schluessel(string $ablage): string
{
    $datei = $ablage . '/schluessel';
    for ($i = 0; $i < 5; $i++) {
        $k = is_file($datei) ? (string)file_get_contents($datei) : '';
        if (strlen($k) === 64) {
            return $k;
        }
        $h = @fopen($datei, 'x');
        if ($h) {
            $k = bin2hex(random_bytes(32));
            fwrite($h, $k);
            fclose($h);
            @chmod($datei, 0600);
            return $k;
        }
        usleep(100000); // ein anderer Aufruf legt den Schlüssel gerade an
    }
    stoerung(500, 'server', 'Schlüssel lässt sich nicht speichern in: ' . $ablage);
    return '';
}
$key = schluessel($ablage);

// ---------- GET: neue Rechenaufgabe ----------
$methode = $_SERVER['REQUEST_METHOD'] ?? 'GET';
if ($methode === 'GET') {
    $salt      = bin2hex(random_bytes(12)) . '.' . time();
    $challenge = hash('sha256', $salt . ':' . random_int(0, AUFWAND));
    antwort(200, [
        'ok'        => true,
        'salt'      => $salt,
        'challenge' => $challenge,
        'max'       => AUFWAND,
        'wait'      => MIN_SEKUNDEN,
        'signature' => hash_hmac('sha256', $salt . ':' . $challenge, $key),
    ]);
}
if ($methode !== 'POST') {
    antwort(405, ['ok' => false, 'code' => 'method']);
}

// ---------- POST: Daten lesen ----------
$roh = (string)file_get_contents('php://input', false, null, 0, 60001);
$ein = strlen($roh) <= 60000 ? json_decode($roh, true) : null;
if (!is_array($ein)) {
    antwort(400, ['ok' => false, 'code' => 'input']);
}

// Text säubern und kürzen. Einzeilige Felder verlieren alle Zeilenumbrüche,
// damit niemand zusätzliche Mail-Kopfzeilen einschleusen kann.
function feld(array $ein, string $name, int $max, bool $mehrzeilig = false): string
{
    $t = $ein[$name] ?? '';
    if (!is_string($t)) {
        return '';
    }
    if ($mehrzeilig) {
        $t = str_replace(["\r\n", "\r"], "\n", $t);
        $t = (string)preg_replace('/[^\P{C}\n\t]/u', '', $t);
    } else {
        $t = (string)preg_replace('/[\p{C}\p{Zl}\p{Zp}]+/u', ' ', $t);
    }
    $t = trim($t);
    return preg_match('/^.{0,' . $max . '}/us', $t, $m) ? trim($m[0]) : '';
}

// ---------- Spamschutz 1: Rechenaufgabe und Ausfüllzeit ----------
$pow       = is_array($ein['pow'] ?? null) ? $ein['pow'] : [];
$salt      = is_string($pow['salt'] ?? null) ? $pow['salt'] : '';
$challenge = is_string($pow['challenge'] ?? null) ? $pow['challenge'] : '';
$signature = is_string($pow['signature'] ?? null) ? $pow['signature'] : '';
$number    = is_int($pow['number'] ?? null) ? $pow['number'] : -1;

if (!preg_match('/^[0-9a-f]{24}\.([0-9]{10})$/D', $salt, $m)
    || !hash_equals(hash_hmac('sha256', $salt . ':' . $challenge, $key), $signature)
    || !hash_equals(hash('sha256', $salt . ':' . $number), $challenge)) {
    antwort(422, ['ok' => false, 'code' => 'captcha']);
}
$alter = time() - (int)$m[1];
if ($alter < MIN_SEKUNDEN || $alter > MAX_SEKUNDEN) {
    antwort(422, ['ok' => false, 'code' => 'captcha']);
}

// ---------- Spamschutz 2: verstecktes Feld ----------
if (feld($ein, 'website', 200) !== '') {
    antwort(422, ['ok' => false, 'code' => 'spam']);
}

// ---------- Pflichtfelder ----------
$email     = feld($ein, 'email', 200);
$nachricht = feld($ein, 'message', 8000, true);
$vorname   = feld($ein, 'firstName', 100);
$nachname  = feld($ein, 'lastName', 100);
if ($vorname === '' || $nachname === '' || $nachricht === ''
    || !filter_var($email, FILTER_VALIDATE_EMAIL) || ($ein['privacy'] ?? null) !== true) {
    antwort(422, ['ok' => false, 'code' => 'fields']);
}

// ---------- Aufräumen, dann Aufgabe entwerten (jede gilt nur einmal) ----------
foreach (['n-', 'r-'] as $art) {
    foreach (glob($ablage . '/' . $art . '*') ?: [] as $alt) {
        if ((int)@filemtime($alt) < time() - MAX_SEKUNDEN - 600) {
            @unlink($alt);
        }
    }
}
$marke = @fopen($ablage . '/n-' . hash('sha256', $salt), 'x');
if (!$marke) {
    antwort(422, ['ok' => false, 'code' => 'captcha']);
}
fclose($marke);

// ---------- Spamschutz 3: Höchstzahl je Anschluss (IP nur verschlüsselt abgelegt) ----------
$zaehler = @fopen($ablage . '/r-' . hash_hmac('sha256', (string)($_SERVER['REMOTE_ADDR'] ?? ''), $key), 'c+');
if (!$zaehler) {
    stoerung(500, 'server', 'Zähler lässt sich nicht speichern in: ' . $ablage);
}
flock($zaehler, LOCK_EX);
$zeiten = array_filter(
    array_map('intval', explode(',', (string)stream_get_contents($zaehler))),
    static function (int $z): bool { return $z > time() - 3600; }
);
$zuviel = count($zeiten) >= MAX_JE_STUNDE;
if (!$zuviel) {
    $zeiten[] = time();
    ftruncate($zaehler, 0);
    rewind($zaehler);
    fwrite($zaehler, implode(',', $zeiten));
}
fclose($zaehler);
if ($zuviel) {
    antwort(429, ['ok' => false, 'code' => 'limit']);
}

// ---------- E-Mail zusammenbauen ----------
$firma  = feld($ein, 'company', 200);
$seite  = feld($ein, 'site', 20);
$zeilen = [
    'Name'        => $vorname . ' ' . $nachname,
    'E-Mail'      => $email,
    'Telefon'     => feld($ein, 'phone', 60),
    'Firma'       => $firma,
    'Land'        => feld($ein, 'country', 80),
    'Thema'       => feld($ein, 'topic', 120),
    'Investition' => feld($ein, 'volume', 60),
    'Seite'       => $seite,
];
$text = "Neue Anfrage über das Kontaktformular der BIGS-Website\n\n";
foreach ($zeilen as $name => $wert) {
    $text .= $name . ': ' . ($wert !== '' ? $wert : '-') . "\n";
}
$text .= "\nNachricht:\n" . $nachricht . "\n\n--\n"
    . "Antworten geht direkt an den Absender der Anfrage.\n";

// Kopfzeile mit Umlauten, polnischen oder kyrillischen Zeichen kodieren (RFC 2047)
function kopfzeile(string $t): string
{
    $teile = [];
    $stueck = '';
    foreach (preg_split('//u', $t, -1, PREG_SPLIT_NO_EMPTY) ?: [] as $zeichen) {
        if (strlen($stueck . $zeichen) > 42) {
            $teile[] = $stueck;
            $stueck = '';
        }
        $stueck .= $zeichen;
    }
    $teile[] = $stueck;
    return implode("\r\n ", array_map(static function (string $s): string {
        return '=?UTF-8?B?' . base64_encode($s) . '?=';
    }, $teile));
}

$betreff = 'BIGS-Anfrage' . ($seite !== '' ? ' (' . $seite . ')' : '') . ': '
    . $vorname . ' ' . $nachname . ($firma !== '' ? ', ' . $firma : '');
$domain  = substr($absender, (int)strrpos($absender, '@') + 1);
$koepfe  = [
    'From: ' . kopfzeile('BIGS Kontaktformular') . ' <' . $absender . '>',
    'Reply-To: <' . $email . '>',
    'Date: ' . date('r'),
    'Message-ID: <' . bin2hex(random_bytes(16)) . '@' . $domain . '>',
    'MIME-Version: 1.0',
    'Content-Type: text/plain; charset=UTF-8',
    'Content-Transfer-Encoding: base64',
];
$inhalt = rtrim(chunk_split(base64_encode(str_replace("\n", "\r\n", $text)), 76, "\r\n"));

// ---------- SMTP-Versand (immer verschlüsselt, Zertifikat wird geprüft) ----------
function smtp_senden(array $smtp, string $von, string $an, string $mail): void
{
    $server = (string)$smtp['server'];
    $ssl    = ($smtp['verschluesselung'] ?? 'starttls') === 'ssl';
    $port   = (int)($smtp['port'] ?? ($ssl ? 465 : 587));
    $kontext = stream_context_create(['ssl' => [
        'verify_peer' => true, 'verify_peer_name' => true, 'peer_name' => $server,
    ]]);
    $v = @stream_socket_client(
        ($ssl ? 'ssl://' : 'tcp://') . $server . ':' . $port, $nr, $fehler, 15, STREAM_CLIENT_CONNECT, $kontext
    );
    if (!$v) {
        throw new RuntimeException('Keine Verbindung zum Mailserver (' . $fehler . ')');
    }
    stream_set_timeout($v, 20);

    // Schickt eine Zeile (oder nichts) und erwartet einen bestimmten Antwortcode.
    // $schritt steht im Fehlerprotokoll, damit dort nie Zugangsdaten landen.
    $dialog = static function (?string $zeile, int $erwartet, string $schritt) use ($v): string {
        if ($zeile !== null) {
            $rest = $zeile . "\r\n";
            while ($rest !== '') {
                $n = fwrite($v, $rest);
                if ($n === false || $n === 0) {
                    throw new RuntimeException('Verbindung abgebrochen bei ' . $schritt);
                }
                $rest = (string)substr($rest, $n);
            }
        }
        $antwort = '';
        do {
            $z = fgets($v, 2048);
            if ($z === false) {
                throw new RuntimeException('Keine Antwort bei ' . $schritt);
            }
            $antwort .= $z;
        } while (strlen($z) > 3 && $z[3] === '-');
        if ((int)substr($z, 0, 3) !== $erwartet) {
            throw new RuntimeException('Mailserver lehnt ab bei ' . $schritt . ': ' . trim($z));
        }
        return $antwort;
    };

    $ich = 'EHLO ' . (preg_replace('/[^A-Za-z0-9.-]/', '', (string)gethostname()) ?: 'localhost');
    $dialog(null, 220, 'Begrüßung');
    $kann = $dialog($ich, 250, 'EHLO');
    if (!$ssl) {
        $dialog('STARTTLS', 220, 'STARTTLS');
        if (stream_socket_enable_crypto($v, true, STREAM_CRYPTO_METHOD_TLS_CLIENT) !== true) {
            throw new RuntimeException('Verschlüsselung (STARTTLS) fehlgeschlagen');
        }
        $kann = $dialog($ich, 250, 'EHLO');
    }
    $benutzer = (string)$smtp['benutzer'];
    $passwort = (string)$smtp['passwort'];
    if (preg_match('/^250[ -]AUTH\b.*\bPLAIN\b/mi', $kann)) {
        $dialog('AUTH PLAIN ' . base64_encode("\0" . $benutzer . "\0" . $passwort), 235, 'Anmeldung');
    } else {
        $dialog('AUTH LOGIN', 334, 'Anmeldung');
        $dialog(base64_encode($benutzer), 334, 'Anmeldung (Benutzer)');
        $dialog(base64_encode($passwort), 235, 'Anmeldung (Passwort)');
    }
    $dialog('MAIL FROM:<' . $von . '>', 250, 'Absender');
    $dialog('RCPT TO:<' . $an . '>', 250, 'Empfänger');
    $dialog('DATA', 354, 'DATA');
    $dialog(preg_replace('/^\./m', '..', $mail) . "\r\n.", 250, 'Versand');
    @fwrite($v, "QUIT\r\n");
    fclose($v);
}

// ---------- Verschicken ----------
try {
    if ($versand === 'mail') {
        if (!mail($empfaenger, kopfzeile($betreff), $inhalt, implode("\r\n", $koepfe))) {
            throw new RuntimeException('PHP-Funktion mail() hat den Versand abgelehnt');
        }
    } else {
        $kopf = array_merge(['To: <' . $empfaenger . '>', 'Subject: ' . kopfzeile($betreff)], $koepfe);
        smtp_senden($smtp, $absender, $empfaenger, implode("\r\n", $kopf) . "\r\n\r\n" . $inhalt);
    }
} catch (Throwable $e) {
    stoerung(502, 'mail', $e->getMessage());
}
antwort(200, ['ok' => true]);

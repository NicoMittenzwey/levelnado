<?php
// Levelnado-Zaehldienst fuer ein einfaches Webhosting mit PHP (ab 8.0), ohne Datenbank. Zaehlt Bewertungen nur als Summen.
// Bei den Summen stehen keine Einzelstimmen, Kennungen, IP-Adressen oder Zeitpunkte.
// Gegen Schummeln: je Internetanschluss und Hauptspiel zaehlt nur eine Meldung in 30 Sekunden (nicht je Anschluss allein, Schulklassen teilen sich einen).
// Dafuer liegt die IP-Adresse kurz als Pruefsumme mit geheimem, wechselndem Schluessel in bremse.json. PHP laeuft nur bei einem Aufruf,
// deshalb loescht jeder Aufruf die abgelaufenen Eintraege, und der Browser ruft nach dem Bewerten von selbst noch einmal auf.
// Die Datei liegt in levelnado-daten/ NEBEN dem Webseiten-Ordner: nicht abrufbar, und ein Upload der Seite ueberschreibt sie nicht.
//
// POST  {haupt, vorher: {spiel: 1-3}, nachher: {spiel: 1-3}}
//       vorher = was dieser Browser fuer dieses Hauptspiel schon gemeldet hat (beim ersten Mal {})
// GET   Summen und Vergleiche fuer die Werkstatt, mit ?aufraeumen nur Abgelaufenes loeschen
declare(strict_types=1);
ini_set('display_errors', '0');

const ORDNER = __DIR__ . '/../levelnado-daten';
const SPIELLISTEN = ['themen.js', 'inselspiele.js', 'kitaspiele.js']; // nur Spiele, die hier stehen, werden gezaehlt
const MIN_VERGLEICHE = 30;  // vorher schlaegt der Dienst kein neues Hauptspiel vor
const SPERRE = 30;          // Sekunden zwischen zwei Meldungen vom selben Anschluss zum selben Hauptspiel
const JE_MINUTE = 300;      // Meldungen je Minute von allen zusammen
const MAX_SPIELE = 40;      // Bewertungen in einer Meldung
const MAX_DATEI = 3000000;  // Notbremse, damit Unfug den Speicherplatz nicht fuellt
const ARTEN = ['besser', 'gleich', 'schlechter'];

function antwort(int $status, mixed $daten, string $cache = 'no-store'): never {
  http_response_code($status);
  header('Content-Type: application/json; charset=utf-8');
  header('X-Content-Type-Options: nosniff');
  header('Cache-Control: ' . $cache);
  echo json_encode($daten, JSON_THROW_ON_ERROR);
  exit;
}

// Fehlt die Datei, geht es bei null los. Ist sie kaputt, bricht der Dienst ab, statt sie zu ueberschreiben.
function lade(string $name): array {
  $pfad = ORDNER . '/' . $name;
  if (!file_exists($pfad)) return [];
  $text = file_get_contents($pfad);
  if ($text === false) throw new RuntimeException($name . ' nicht lesbar');
  $d = json_decode($text, true, 16, JSON_THROW_ON_ERROR);
  if (!is_array($d)) throw new RuntimeException($name . ' ist kaputt');
  return $d;
}

// Erst daneben schreiben, dann tauschen: So bleibt bei einem Abbruch die alte Datei heil.
function sichere(string $name, array $d): void {
  $text = json_encode($d, JSON_THROW_ON_ERROR | JSON_FORCE_OBJECT);
  if (strlen($text) > MAX_DATEI) throw new RuntimeException($name . ' wird zu gross');
  $neu = ORDNER . '/' . $name . '.neu';
  if (file_put_contents($neu, $text) !== strlen($text) || !rename($neu, ORDNER . '/' . $name)) throw new RuntimeException($name . ' nicht schreibbar');
}

function spiele(): array {
  $l = [];
  foreach (SPIELLISTEN as $datei) {
    $text = file_get_contents(__DIR__ . '/' . $datei);
    if ($text === false) throw new RuntimeException($datei . ' fehlt');
    preg_match_all('/\bid:\s*[\'"]([a-z0-9_-]{1,40})[\'"]/', $text, $m);
    foreach ($m[1] as $id) $l[$id] = true;
  }
  return $l;
}

// Aus {spiel: note} wird ein Array, oder null, wenn etwas nicht stimmt
function noten(mixed $o, array $erlaubt): ?array {
  if (!$o instanceof stdClass) return null;
  $l = [];
  foreach (get_object_vars($o) as $id => $n) {
    if (!isset($erlaubt[$id]) || !in_array($n, [1, 2, 3], true)) return null;
    $l[$id] = $n;
  }
  return count($l) <= MAX_SPIELE ? $l : null;
}

// Wie fand dieses Kind das Bonus-Spiel im Vergleich zum Hauptspiel?
function vergleich(array $noten, string $haupt, string $id): ?string {
  return !isset($noten[$haupt], $noten[$id]) ? null : ARTEN[1 - ($noten[$id] <=> $noten[$haupt])];
}

// Untere Grenze des Gewinnanteils (Wilson, 95 %). Ueber 0,5 heisst: der Vorsprung ist kaum Zufall.
function deutlich(int $besser, int $schlechter): bool {
  $n = $besser + $schlechter; $z = 1.96;
  if (!$n) return false;
  $p = $besser / $n;
  return ($p + $z * $z / (2 * $n) - $z * sqrt(($p * (1 - $p) + $z * $z / (4 * $n)) / $n)) / (1 + $z * $z / $n) > 0.5;
}

// Ein Aufruf nach dem anderen. Die Sperre endet spaetestens mit dem Skript.
function sperre() {
  if (!is_dir(ORDNER) && !mkdir(ORDNER, 0700) && !is_dir(ORDNER)) throw new RuntimeException('Ordner fehlt');
  $f = fopen(ORDNER . '/sperre', 'c');
  if (!$f || !flock($f, LOCK_EX)) throw new RuntimeException('keine Sperre');
  return $f;
}

// Bremse ohne abgelaufene Eintraege, gleich so gespeichert. Ist keiner mehr da, gibt es einen neuen Schluessel. Nur mit sperre() aufrufen.
function aufgeraeumt(): array {
  $alt = lade('bremse.json'); $jetzt = time();
  $zuletzt = array_filter($alt['zuletzt'] ?? [], fn($t) => $t <= $jetzt && $jetzt - $t < SPERRE);
  $neu = ['minute' => $alt['minute'] ?? 0, 'anzahl' => $alt['anzahl'] ?? 0, 'schluessel' => $zuletzt ? $alt['schluessel'] : bin2hex(random_bytes(32)), 'zuletzt' => $zuletzt];
  if (!empty($alt['zuletzt']) && $zuletzt !== $alt['zuletzt']) sichere('bremse.json', $neu);
  return $neu;
}

// Bei IPv6 zaehlt der ganze Anschluss (die ersten 64 Bit), denn die hintere Haelfte wechselt staendig
function anschluss(): string {
  $ip = $_SERVER['REMOTE_ADDR'] ?? ''; $roh = inet_pton($ip);
  return $roh !== false && strlen($roh) === 16 ? bin2hex(substr($roh, 0, 8)) : $ip;
}

function zaehle(string $text): never {
  $m = json_decode($text, false, 8);
  $erlaubt = spiele();
  $haupt = $m instanceof stdClass ? ($m->haupt ?? null) : null;
  $vorher = $haupt !== null ? noten($m->vorher ?? null, $erlaubt) : null;
  $nachher = $haupt !== null ? noten($m->nachher ?? null, $erlaubt) : null;
  if (!is_string($haupt) || !isset($erlaubt[$haupt]) || $vorher === null || $nachher === null) antwort(400, 'ungueltig');

  $sperre = sperre();
  $bremse = aufgeraeumt();
  $wer = hash_hmac('sha256', anschluss() . '|' . $haupt, $bremse['schluessel']);
  $minute = intdiv(time(), 60);
  $n = $bremse['minute'] === $minute ? $bremse['anzahl'] + 1 : 1;
  if (isset($bremse['zuletzt'][$wer]) || $n > JE_MINUTE) antwort(429, 'zu viele Meldungen');
  $bremse['zuletzt'][$wer] = time();
  sichere('bremse.json', ['minute' => $minute, 'anzahl' => $n] + $bremse);

  $s = lade('stand.json');
  // max(0, ...): gefaelschte Abzuege koennen keine Summe unter null druecken
  $buche = function (string $art, string $id, string|int $feld, int $d) use (&$s, $haupt) {
    $s[$haupt][$art][$id][$feld] = max(0, ($s[$haupt][$art][$id][$feld] ?? 0) + $d);
  };
  foreach (array_keys($vorher + $nachher) as $id) {
    $id = (string)$id; $a = $vorher[$id] ?? null; $b = $nachher[$id] ?? null;
    if ($a !== $b) { if ($a) $buche('noten', $id, $a, -1); if ($b) $buche('noten', $id, $b, 1); }
    if ($id === $haupt) continue;
    $a = vergleich($vorher, $haupt, $id); $b = vergleich($nachher, $haupt, $id);
    if ($a !== $b) { if ($a) $buche('duelle', $id, $a, -1); if ($b) $buche('duelle', $id, $b, 1); }
  }
  sichere('stand.json', $s);
  antwort(200, ['ok' => true]);
}

function stand(): never {
  $aus = [];
  foreach (lade('stand.json') as $haupt => $x) {
    $noten = []; $duelle = [];
    foreach ($x['noten'] ?? [] as $id => $n) $noten[$id] = [$n[1] ?? 0, $n[2] ?? 0, $n[3] ?? 0];
    foreach ($x['duelle'] ?? [] as $id => $d) {
      $d = array_merge(array_fill_keys(ARTEN, 0), $d);
      $duelle[$id] = $d + ['vorschlag' => array_sum($d) >= MIN_VERGLEICHE && deutlich($d['besser'], $d['schlechter'])];
    }
    $aus[$haupt] = ['noten' => (object)$noten, 'duelle' => (object)$duelle];
  }
  antwort(200, (object)$aus, 'public, max-age=300');
}

try {
  $art = $_SERVER['REQUEST_METHOD'] ?? '';
  if ($art === 'GET') {
    if (file_exists(ORDNER . '/bremse.json')) { $sperre = sperre(); aufgeraeumt(); fclose($sperre); }
    if (isset($_GET['aufraeumen'])) antwort(200, ['ok' => true]);
    stand();
  }
  if ($art !== 'POST') antwort(405, 'nur GET und POST');
  // Browser schicken mit, von welcher Seite die Meldung kommt. Es zaehlt nur die eigene.
  $von = preg_replace('~^https?://~', '', $_SERVER['HTTP_ORIGIN'] ?? '');
  if ($von === '' || $von !== ($_SERVER['HTTP_HOST'] ?? '')) antwort(403, 'falsche Seite');
  $text = file_get_contents('php://input', false, null, 0, 6001);
  if ($text === false || strlen($text) > 6000) antwort(413, 'zu gross');
  zaehle($text);
} catch (Throwable $e) {
  error_log('Levelnado: ' . $e->getMessage());
  antwort(503, 'gerade nicht erreichbar');
}

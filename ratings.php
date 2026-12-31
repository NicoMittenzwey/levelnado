<?php
// Levelnado rating counter for simple web hosting with PHP (8.0 or later), no database. Counts ratings only as totals.
// The totals contain no single votes, identifiers, IP addresses or points in time.
// Against cheating: per internet connection and main game only one report counts in 30 seconds (not per connection alone, school classes share one).
// For this, the IP address is kept briefly as a hash with a secret, changing key in throttle.json. PHP only runs when it is called,
// so every call deletes the expired entries, and the browser calls once more by itself after rating.
// The files are in levelnado-data/ NEXT TO the website folder: they cannot be requested, and uploading the site does not overwrite them.
//
// POST  {main, previous: {game: 1-3}, after: {game: 1-3}}
//       previous = what this browser has already reported for this main game (the first time {})
// GET   totals and comparisons for the workshop, with ?cleanup only delete what has expired
declare(strict_types=1);
ini_set('display_errors', '0');

const DATA_DIR = __DIR__ . '/../levelnado-data';
const GAME_LISTS = __DIR__ . '/games/*/games.js'; // only games listed here are counted
const MIN_COMPARISONS = 30; // below this, the service does not suggest a new main game
const LOCK_SECONDS = 30;    // seconds between two reports from the same connection for the same main game
const PER_MINUTE = 300;     // reports per minute from everyone together
const MAX_GAMES = 40;       // ratings in one report
const MAX_FILE = 3000000;   // emergency brake, so that nonsense does not fill up the storage
const OUTCOMES = ['better', 'equal', 'worse'];

function respond(int $status, mixed $data, string $cache = 'no-store'): never {
  http_response_code($status);
  header('Content-Type: application/json; charset=utf-8');
  header('X-Content-Type-Options: nosniff');
  header('Cache-Control: ' . $cache);
  echo json_encode($data, JSON_THROW_ON_ERROR);
  exit;
}

// If the file is missing, counting starts at zero. If it is broken, the service stops instead of overwriting it.
function load(string $name): array {
  $path = DATA_DIR . '/' . $name;
  if (!file_exists($path)) return [];
  $text = file_get_contents($path);
  if ($text === false) throw new RuntimeException($name . ' is not readable');
  $d = json_decode($text, true, 16, JSON_THROW_ON_ERROR);
  if (!is_array($d)) throw new RuntimeException($name . ' is broken');
  return $d;
}

// Write a new file first, then swap: this way the old file stays intact if something is interrupted.
function save(string $name, array $d): void {
  $text = json_encode($d, JSON_THROW_ON_ERROR | JSON_FORCE_OBJECT);
  if (strlen($text) > MAX_FILE) throw new RuntimeException($name . ' is getting too big');
  $new = DATA_DIR . '/' . $name . '.new';
  if (file_put_contents($new, $text) !== strlen($text) || !rename($new, DATA_DIR . '/' . $name)) throw new RuntimeException($name . ' is not writable');
}

function games(): array {
  $l = [];
  foreach (glob(GAME_LISTS) ?: throw new RuntimeException('game lists are missing') as $file) {
    $text = file_get_contents($file);
    if ($text === false) throw new RuntimeException($file . ' is missing');
    preg_match_all('/\bid:\s*[\'"]([a-z0-9_-]{1,40})[\'"]/', $text, $m);
    foreach ($m[1] as $id) $l[$id] = true;
  }
  return $l;
}

// Turns {game: rating} into an array, or null if something is wrong
function ratings(mixed $o, array $allowed): ?array {
  if (!$o instanceof stdClass) return null;
  $l = [];
  foreach (get_object_vars($o) as $id => $n) {
    if (!isset($allowed[$id]) || !in_array($n, [1, 2, 3], true)) return null;
    $l[$id] = $n;
  }
  return count($l) <= MAX_GAMES ? $l : null;
}

// How did this child like the bonus game compared with the main game?
function compare(array $ratings, string $main, string $id): ?string {
  return !isset($ratings[$main], $ratings[$id]) ? null : OUTCOMES[1 - ($ratings[$id] <=> $ratings[$main])];
}

// Lower bound of the share of wins (Wilson, 95 %). Above 0.5 means: the lead is hardly down to chance.
function isClear(int $better, int $worse): bool {
  $n = $better + $worse; $z = 1.96;
  if (!$n) return false;
  $p = $better / $n;
  return ($p + $z * $z / (2 * $n) - $z * sqrt(($p * (1 - $p) + $z * $z / (4 * $n)) / $n)) / (1 + $z * $z / $n) > 0.5;
}

// One call after another. The lock ends with the script at the latest.
function lock() {
  if (!is_dir(DATA_DIR) && !mkdir(DATA_DIR, 0700) && !is_dir(DATA_DIR)) throw new RuntimeException('data folder is missing');
  $f = fopen(DATA_DIR . '/lock', 'c');
  if (!$f || !flock($f, LOCK_EX)) throw new RuntimeException('no lock');
  return $f;
}

// Throttle without expired entries, saved right away. If none are left, there is a new key. Only call while holding lock().
function cleanedThrottle(): array {
  $old = load('throttle.json'); $now = time();
  $recent = array_filter($old['recent'] ?? [], fn($t) => $t <= $now && $now - $t < LOCK_SECONDS);
  $new = ['minute' => $old['minute'] ?? 0, 'count' => $old['count'] ?? 0, 'key' => $recent ? $old['key'] : bin2hex(random_bytes(32)), 'recent' => $recent];
  if (!empty($old['recent']) && $recent !== $old['recent']) save('throttle.json', $new);
  return $new;
}

// With IPv6 the whole connection counts (the first 64 bits), because the second half changes all the time
function connection(): string {
  $ip = $_SERVER['REMOTE_ADDR'] ?? ''; $raw = inet_pton($ip);
  return $raw !== false && strlen($raw) === 16 ? bin2hex(substr($raw, 0, 8)) : $ip;
}

function countReport(string $text): never {
  $m = json_decode($text, false, 8);
  $allowed = games();
  $main = $m instanceof stdClass ? ($m->main ?? null) : null;
  $previous = $main !== null ? ratings($m->previous ?? null, $allowed) : null;
  $after = $main !== null ? ratings($m->after ?? null, $allowed) : null;
  if (!is_string($main) || !isset($allowed[$main]) || $previous === null || $after === null) respond(400, 'invalid');

  $lock = lock();
  $throttle = cleanedThrottle();
  $who = hash_hmac('sha256', connection() . '|' . $main, $throttle['key']);
  $minute = intdiv(time(), 60);
  $n = $throttle['minute'] === $minute ? $throttle['count'] + 1 : 1;
  if (isset($throttle['recent'][$who]) || $n > PER_MINUTE) respond(429, 'too many reports');
  $throttle['recent'][$who] = time();
  save('throttle.json', ['minute' => $minute, 'count' => $n] + $throttle);

  $s = load('totals.json');
  // max(0, ...): forged deductions cannot push a total below zero
  $book = function (string $kind, string $id, string|int $field, int $d) use (&$s, $main) {
    $s[$main][$kind][$id][$field] = max(0, ($s[$main][$kind][$id][$field] ?? 0) + $d);
  };
  foreach (array_keys($previous + $after) as $id) {
    $id = (string)$id; $a = $previous[$id] ?? null; $b = $after[$id] ?? null;
    if ($a !== $b) { if ($a) $book('ratings', $id, $a, -1); if ($b) $book('ratings', $id, $b, 1); }
    if ($id === $main) continue;
    $a = compare($previous, $main, $id); $b = compare($after, $main, $id);
    if ($a !== $b) { if ($a) $book('duels', $id, $a, -1); if ($b) $book('duels', $id, $b, 1); }
  }
  save('totals.json', $s);
  respond(200, ['ok' => true]);
}

function totals(): never {
  $out = [];
  foreach (load('totals.json') as $main => $x) {
    $ratings = []; $duels = [];
    foreach ($x['ratings'] ?? [] as $id => $n) $ratings[$id] = [$n[1] ?? 0, $n[2] ?? 0, $n[3] ?? 0];
    foreach ($x['duels'] ?? [] as $id => $d) {
      $d = array_merge(array_fill_keys(OUTCOMES, 0), $d);
      $duels[$id] = $d + ['suggestion' => array_sum($d) >= MIN_COMPARISONS && isClear($d['better'], $d['worse'])];
    }
    $out[$main] = ['ratings' => (object)$ratings, 'duels' => (object)$duels];
  }
  respond(200, (object)$out, 'public, max-age=300');
}

try {
  $method = $_SERVER['REQUEST_METHOD'] ?? '';
  if ($method === 'GET') {
    if (file_exists(DATA_DIR . '/throttle.json')) { $lock = lock(); cleanedThrottle(); fclose($lock); }
    if (isset($_GET['cleanup'])) respond(200, ['ok' => true]);
    totals();
  }
  if ($method !== 'POST') respond(405, 'only GET and POST');
  // Browsers send along which site a report comes from. Only our own counts.
  $origin = preg_replace('~^https?://~', '', $_SERVER['HTTP_ORIGIN'] ?? '');
  if ($origin === '' || $origin !== ($_SERVER['HTTP_HOST'] ?? '')) respond(403, 'wrong site');
  $text = file_get_contents('php://input', false, null, 0, 6001);
  if ($text === false || strlen($text) > 6000) respond(413, 'too big');
  countReport($text);
} catch (Throwable $e) {
  error_log('Levelnado: ' . $e->getMessage());
  respond(503, 'not available right now');
}

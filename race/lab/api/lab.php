<?php
// اتصال «ألعاب 3D المباشرة» فقط. مستقل عن api/relay.php وغرفه وبياناته.
// كل غرفة ثلاثة ملفات داخل data: r_ (مفتاح المعلم) و v_ (حالة اللعبة) و e_ (رسائل الطلاب).
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store, no-cache, must-revalidate, max-age=0');
header('X-Content-Type-Options: nosniff');
@set_time_limit(15);
const HEAD = 16;            // أول سطر في ملف الرسائل: موضع البداية (15 رقمًا + سطر جديد)
const J = JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES;

$DATA = __DIR__ . '/data';
function out($code, $b) { http_response_code($code); echo json_encode($b, J); exit; }

if ($_SERVER['REQUEST_METHOD'] === 'GET') {
  if (!is_dir($DATA)) @mkdir($DATA, 0755, true);
  out(200, ['ok' => 1, 'lab' => 1, 'writable' => is_writable($DATA) ? 1 : 0, 'php' => PHP_VERSION]);
}

$raw = file_get_contents('php://input', false, null, 0, 262145);
if (strlen($raw) > 262144) out(413, ['e' => 'big']);
$q = json_decode($raw, true);
if (!is_array($q)) out(400, ['e' => 'json']);
$op = isset($q['op']) ? $q['op'] : '';

function put_atomic($f, $s) {
  $t = $f . '.' . mt_rand() . '.tmp';
  if (@file_put_contents($t, $s) === false) out(500, ['e' => 'nowrite']);
  if (!@rename($t, $f)) { @file_put_contents($f, $s, LOCK_EX); @unlink($t); }
}

if ($op === 'new') {
  if (!is_dir($DATA)) @mkdir($DATA, 0755, true);
  foreach ((array)@glob($DATA . '/[rve]_*') as $f) if (@filemtime($f) < time() - 43200) @unlink($f);
  for ($i = 0; $i < 60; $i++) {
    $c = (string)mt_rand(1000, 9999);
    $fp = @fopen("$DATA/r_$c.json", 'x');
    if (!$fp) { if (!is_writable($DATA)) out(500, ['e' => 'nowrite']); continue; }
    $k = bin2hex(random_bytes(12));
    fwrite($fp, json_encode(['k' => $k])); fclose($fp);
    file_put_contents("$DATA/e_$c.log", str_pad('0', HEAD - 1, '0') . "\n");
    out(200, ['ok' => 1, 'r' => $c, 'k' => $k]);
  }
  out(503, ['e' => 'full']);
}

$r = isset($q['r']) ? $q['r'] : '';
if (!is_string($r) || !preg_match('/^\d{4}$/', $r)) out(400, ['e' => 'room']);
$R = "$DATA/r_$r.json"; $V = "$DATA/v_$r.json"; $E = "$DATA/e_$r.log";
if (!is_file($R)) out(404, ['e' => 'noroom']);

if ($op === 't') { // المعلم: ينشر الحالة ويستلم رسائل الطلاب
  $m = json_decode((string)@file_get_contents($R), true);
  if (!is_array($m) || !isset($q['k']) || !is_string($q['k']) || !hash_equals($m['k'], $q['k'])) out(403, ['e' => 'key']);
  if (isset($q['out']) && is_array($q['out'])) put_atomic($V, json_encode($q['out'], J));
  else @touch($V);
  @touch($R);
  $off = isset($q['off']) ? (int)$q['off'] : -1;
  $fp = @fopen($E, 'c+'); if (!$fp) out(500, ['e' => 'nowrite']);
  flock($fp, LOCK_EX);
  $size = fstat($fp)['size'];
  if ($size < HEAD) { fwrite($fp, str_pad('0', HEAD - 1, '0') . "\n"); $size = HEAD; }
  rewind($fp); $base = (int)fread($fp, HEAD - 1);
  $end = $base + $size - HEAD;
  if ($off < $base || $off > $end) $off = $end;
  fseek($fp, HEAD + $off - $base);
  $txt = (string)stream_get_contents($fp);
  if ($off - $base > 262144) { // ما قبل off وصل للمعلم: نحذفه حتى لا يكبر الملف
    ftruncate($fp, 0); rewind($fp);
    fwrite($fp, str_pad((string)$off, HEAD - 1, '0', STR_PAD_LEFT) . "\n" . $txt); fflush($fp);
  }
  flock($fp, LOCK_UN); fclose($fp);
  $ev = [];
  foreach (explode("\n", $txt) as $l) if ($l !== '') { $x = json_decode($l, true); if (is_array($x)) $ev[] = $x; }
  out(200, ['ok' => 1, 'off' => $off + strlen($txt), 'ev' => $ev]);
}

if ($op === 's') { // الطالب: يرسل رسائله ويستلم الحالة في طلب واحد
  if (strlen($raw) > 8192) out(413, ['e' => 'big']);
  $id = isset($q['id']) ? $q['id'] : '';
  if (!is_string($id) || !preg_match('/^p[a-z0-9]{6,14}$/', $id)) out(400, ['e' => 'id']);
  if (isset($q['m']) && is_array($q['m'])) {
    $line = json_encode(['i' => $id, 'm' => $q['m']], J) . "\n";
    clearstatcache();
    if (@filesize($E) < 6000000) {
      $fp = @fopen($E, 'a'); if (!$fp) out(500, ['e' => 'nowrite']);
      flock($fp, LOCK_EX); fwrite($fp, $line); fflush($fp); flock($fp, LOCK_UN); fclose($fp);
    }
  }
  $d = json_decode((string)@file_get_contents($V), true);
  if (!is_array($d)) out(200, ['ok' => 1, 'wait' => 1]);
  $o = ['ok' => 1, 's' => $d['s'], 'h' => $d['h'], 'age' => time() - (int)@filemtime($V)];
  if (isset($d['nm'][$id])) $o['nm'] = $d['nm'][$id];
  if (isset($d['to'][$id])) $o['to'] = $d['to'][$id];
  if (!isset($q['s']) || $q['s'] !== $d['s']) {
    $o['v'] = isset($d['v']) ? $d['v'] : null;
    if (isset($d['me'][$id])) $o['me'] = $d['me'][$id]; // سؤاله هو فقط
  }
  out(200, $o);
}
out(400, ['e' => 'op']);

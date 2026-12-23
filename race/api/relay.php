<?php
// خادم الموقع: طريق احتياطي للطلاب والمعلم.
// إذا كان في config.js رابط Firebase: يمرّر الطلبات إليه (فيلتقي الجميع في المكان نفسه).
// إذا لم يوجد رابط: يحفظ بيانات الغرف في ملفات داخل api/data (تعمل الأداة بلا Firebase).
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store, no-cache, must-revalidate, max-age=0');
header('Pragma: no-cache');
header('X-Content-Type-Options: nosniff');
@set_time_limit(25);

function out($code, $b) { http_response_code($code); echo json_encode($b, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES); exit; }

$DATA = __DIR__ . '/data';
$FB = '';
$cfgText = @file_get_contents(dirname(__DIR__) . '/config.js');
if ($cfgText !== false && preg_match('/\bfb\s*:\s*["\'](https?:\/\/[^"\'\s]+?)\/*["\']/', $cfgText, $m)) $FB = $m[1];

/* ---------- صوت احتياطي للقراءة: يُحفظ كل مقطع مرة واحدة ثم يُقدَّم من موقعك ---------- */
if ($_SERVER['REQUEST_METHOD'] === 'GET' && isset($_GET['tts'])) {
  $t = trim((string)$_GET['tts']);
  $len = function_exists('mb_strlen') ? mb_strlen($t, 'UTF-8') : strlen($t);
  if ($t === '' || $len > 200) { http_response_code(400); exit; }
  if (!is_dir($DATA)) @mkdir($DATA, 0755, true);
  $f = $DATA . '/tts_' . md5($t) . '.mp3';
  if (!is_file($f) || filesize($f) < 500) {
    $all = (array)@glob($DATA . '/tts_*.mp3');
    if (count($all) > 3000) { http_response_code(429); exit; }
    if (mt_rand(1, 50) === 1) foreach ($all as $o) if (@filemtime($o) < time() - 1209600) @unlink($o);
    if (!function_exists('curl_init')) { http_response_code(500); exit; }
    $ch = curl_init('https://translate.google.com/translate_tts?ie=UTF-8&client=tw-ob&tl=ar&q=' . rawurlencode($t));
    curl_setopt_array($ch, [CURLOPT_RETURNTRANSFER => true, CURLOPT_TIMEOUT => 8, CURLOPT_CONNECTTIMEOUT => 5, CURLOPT_FOLLOWLOCATION => true,
      CURLOPT_USERAGENT => 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/120 Safari/537.36', CURLOPT_REFERER => 'https://translate.google.com/']);
    $b = curl_exec($ch); $code = curl_getinfo($ch, CURLINFO_HTTP_CODE); curl_close($ch);
    if ($code !== 200 || !is_string($b) || strlen($b) < 500) { http_response_code(502); exit; }
    @file_put_contents($f, $b, LOCK_EX);
  } else { $b = file_get_contents($f); }
  header('Content-Type: audio/mpeg');
  header('Cache-Control: public, max-age=2592000');
  header('Content-Length: ' . strlen($b));
  echo $b; exit;
}

if ($_SERVER['REQUEST_METHOD'] === 'GET') {
  $w = is_dir($DATA) ? is_writable($DATA) : @mkdir($DATA, 0755, true);
  out(200, ['ok' => 1, 'store' => $FB ? 'firebase' : 'file', 'curl' => function_exists('curl_init') ? 1 : 0, 'writable' => $w ? 1 : 0, 'php' => PHP_VERSION]);
}

$raw = file_get_contents('php://input');
if (strlen($raw) > 65536) out(413, ['e' => 'big']);
$q = json_decode($raw, true);
if (!is_array($q)) out(400, ['e' => 'json']);
$op = isset($q['op']) ? $q['op'] : '';
if ($op === 'ping') out(200, ['ok' => 1]);

$room = isset($_GET['r']) ? $_GET['r'] : (isset($q['r']) ? $q['r'] : '');
if (!is_string($room) || !preg_match('/^\d{4}$/', $room)) out(400, ['e' => 'room']);

function path_ok($p, $root) {
  if ($p === '' || $p === null) return $root;
  return is_string($p) && preg_match('/^(host|pub|me|join|ans)(\/[a-z0-9]{3,24})?$/', $p);
}

/* ---------- Firebase ---------- */
function fb_url($path) { global $FB, $room; return $FB . '/lite/' . $room . ($path !== '' ? '/' . $path : '') . '.json'; }
function fb_handle($method, $path, $body = null) {
  $u = fb_url($path) . ($method === 'GET' ? '' : '?print=silent');
  $ch = curl_init($u);
  curl_setopt_array($ch, [CURLOPT_CUSTOMREQUEST => $method, CURLOPT_RETURNTRANSFER => true, CURLOPT_TIMEOUT => 8, CURLOPT_CONNECTTIMEOUT => 5]);
  if ($body !== null) curl_setopt($ch, CURLOPT_POSTFIELDS, $body);
  return $ch;
}
function fb_run($handles) {
  $mh = curl_multi_init();
  foreach ($handles as $h) curl_multi_add_handle($mh, $h);
  do { $st = curl_multi_exec($mh, $run); if ($run) curl_multi_select($mh, 1.0); } while ($run && $st === CURLM_OK);
  $res = [];
  foreach ($handles as $k => $h) {
    $code = curl_getinfo($h, CURLINFO_HTTP_CODE);
    $txt = curl_multi_getcontent($h);
    curl_multi_remove_handle($mh, $h); curl_close($h);
    if ($code < 200 || $code >= 300) out(502, ['e' => 'fb' . $code]);
    $res[$k] = ($txt === '' || $txt === null) ? null : json_decode($txt);
  }
  curl_multi_close($mh);
  return $res;
}

/* ---------- ملفات ---------- */
function f_open($lock) {
  global $DATA, $room;
  if (!is_dir($DATA)) @mkdir($DATA, 0755, true);
  $fp = @fopen($DATA . '/room_' . $room . '.json', 'c+');
  if (!$fp) out(500, ['e' => 'nowrite']);
  flock($fp, $lock);
  $t = stream_get_contents($fp);
  $d = $t ? json_decode($t, true) : null;
  return [$fp, is_array($d) ? $d : []];
}
function f_close($fp, $d = null) {
  if ($d !== null) {
    ftruncate($fp, 0); rewind($fp);
    fwrite($fp, json_encode($d, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES));
    fflush($fp);
  }
  flock($fp, LOCK_UN); fclose($fp);
}
function f_get($d, $path) {
  if ($path === '') return $d ? $d : null;
  foreach (explode('/', $path) as $k) { if (!is_array($d) || !array_key_exists($k, $d)) return null; $d = $d[$k]; }
  return $d;
}
function f_set(&$d, $parts, $v) {
  $o = &$d;
  $last = array_pop($parts);
  foreach ($parts as $k) { if (!isset($o[$k]) || !is_array($o[$k])) { if ($v === null) return; $o[$k] = []; } $o = &$o[$k]; }
  if ($v === null) unset($o[$last]); else $o[$last] = $v;
}
function f_clean() {
  global $DATA;
  if (mt_rand(1, 40) !== 1) return;
  foreach ((array)@glob($DATA . '/room_*.json') as $f) if (@filemtime($f) < time() - 43200) @unlink($f);
}
function pick($d, $keys) { $o = []; foreach ($keys as $k) $o[$k] = f_get($d, $k); return $o; }

$p = isset($q['p']) ? $q['p'] : '';
$v = array_key_exists('v', $q) ? $q['v'] : null;

if ($FB && !function_exists('curl_init')) out(500, ['e' => 'nocurl']);

switch ($op) {
  case 'get':
    if (!path_ok($p, true)) out(400, ['e' => 'path']);
    if ($FB) { $r = fb_run([fb_handle('GET', $p)]); out(200, ['v' => $r[0]]); }
    list($fp, $d) = f_open(LOCK_SH); f_close($fp); out(200, ['v' => f_get($d, $p)]);

  case 'put': case 'patch': case 'del':
    if (!path_ok($p, $op === 'del')) out(400, ['e' => 'path']);
    if ($op === 'patch' && !is_array($v)) out(400, ['e' => 'val']);
    if ($FB) {
      $m = ['put' => 'PUT', 'patch' => 'PATCH', 'del' => 'DELETE'][$op];
      fb_run([fb_handle($m, $p, $op === 'del' ? null : json_encode($v, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES))]);
      out(200, ['ok' => 1]);
    }
    list($fp, $d) = f_open(LOCK_EX);
    $parts = $p === '' ? [] : explode('/', $p);
    if ($op === 'del') { if ($parts) f_set($d, $parts, null); else $d = []; }
    elseif ($op === 'put') { if ($parts) f_set($d, $parts, $v); else $d = is_array($v) ? $v : []; }
    else foreach ($v as $k => $x) {
      if (!preg_match('/^[a-z0-9]{1,24}(\/[a-z0-9]{1,24})*$/i', (string)$k)) continue;
      f_set($d, array_merge($parts, explode('/', (string)$k)), $x);
    }
    f_close($fp, $d);
    if ($op === 'del' && $p === '') f_clean();
    out(200, ['ok' => 1]);

  case 'ssync': // الطالب: حالة اللعبة + سجله في طلب واحد
    $id = isset($q['id']) ? $q['id'] : '';
    if (!is_string($id) || !preg_match('/^[a-z0-9]{3,24}$/', $id)) out(400, ['e' => 'id']);
    if ($FB) { $r = fb_run(['pub' => fb_handle('GET', 'pub'), 'me' => fb_handle('GET', 'me/' . $id)]); out(200, $r); }
    list($fp, $d) = f_open(LOCK_SH); f_close($fp);
    out(200, ['pub' => f_get($d, 'pub'), 'me' => f_get($d, 'me/' . $id)]);

  case 'tsync': // المعلم: الداخلون والإجابات
    if ($FB) { $r = fb_run(['join' => fb_handle('GET', 'join'), 'ans' => fb_handle('GET', 'ans')]); out(200, $r); }
    list($fp, $d) = f_open(LOCK_SH); f_close($fp);
    out(200, pick($d, ['join', 'ans']));
}
out(400, ['e' => 'op']);

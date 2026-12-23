<?php
// مفتاح المعلم: 1 = العرض ثلاثي الأبعاد للطلاب، 0 = العرض العادي
header('Content-Type: text/plain'); header('Cache-Control: no-store');
$f = __DIR__ . '/data/d3.txt';
if (isset($_POST['v'])) @file_put_contents($f, $_POST['v'] === '0' ? '0' : '1', LOCK_EX);
echo @file_get_contents($f) === '0' ? '0' : '1';

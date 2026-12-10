<?php
// Receives RSVP form and saves it to data/rsvp.csv
require __DIR__ . '/config.php';
header('Content-Type: application/json; charset=utf-8');

if ($_SERVER['REQUEST_METHOD'] !== 'POST') { http_response_code(405); echo json_encode(['ok'=>false]); exit; }
if (!empty($_POST['website'])) { echo json_encode(['ok'=>true]); exit; } // honeypot: bots fill this

$clean = function ($s, $max) {
    $s = trim(strip_tags((string)$s));
    $s = mb_substr($s, 0, $max);
    return preg_match('/^[=+\-@]/', $s) ? "'" . $s : $s;   // block spreadsheet formula injection
};
$name   = $clean($_POST['name'] ?? '', 60);
$guests = max(1, min(10, (int)($_POST['guests'] ?? 1)));
$attend = ($_POST['attend'] ?? '') === 'no' ? 'no' : 'yes';
$wish   = $clean($_POST['wish'] ?? '', 300);

if ($name === '') { echo json_encode(['ok'=>false,'error'=>'Name is required']); exit; }

$fp = fopen($CONFIG['rsvp_file'], 'a');
if (!$fp) { http_response_code(500); echo json_encode(['ok'=>false,'error'=>'Cannot save']); exit; }
flock($fp, LOCK_EX);
fputcsv($fp, [date('Y-m-d H:i:s'), $name, $guests, $attend, $wish]);
flock($fp, LOCK_UN);
fclose($fp);
echo json_encode(['ok'=>true]);

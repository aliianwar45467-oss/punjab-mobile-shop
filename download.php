<?php
$f = basename($_GET['f'] ?? '');
if ($f === '' || !preg_match('/^[a-zA-Z0-9._-]+$/', $f)) {
    http_response_code(400);
    exit('Invalid file');
}

$path = __DIR__ . '/uploads/' . $f;
if (!is_file($path)) {
    http_response_code(404);
    exit('File not found');
}

$ext = strtolower(pathinfo($f, PATHINFO_EXTENSION));
$allowed = ['pdf', 'doc', 'docx', 'jpg', 'jpeg', 'png'];
if (!in_array($ext, $allowed, true)) {
    http_response_code(403);
    exit('Forbidden');
}

$origName = basename($_GET['name'] ?? $f);
$origName = preg_replace('/[^a-zA-Z0-9._ -]/', '_', $origName) ?: $f;

$mimeMap = [
    'pdf' => 'application/pdf',
    'doc' => 'application/msword',
    'docx' => 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'jpg' => 'image/jpeg',
    'jpeg' => 'image/jpeg',
    'png' => 'image/png'
];

header('Content-Description: File Transfer');
header('Content-Type: ' . ($mimeMap[$ext] ?? 'application/octet-stream'));
header('Content-Disposition: attachment; filename="' . $origName . '"');
header('Content-Length: ' . filesize($path));
header('Cache-Control: no-transform, no-store, no-cache, must-revalidate');
header('Pragma: no-cache');

readfile($path);
exit;

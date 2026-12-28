<?php
$f = basename($_GET['f'] ?? '');
if ($f === '' || !preg_match('/^[a-zA-Z0-9._-]+$/', $f)) {
    http_response_code(400);
    exit('Invalid file');
}

$persistentPath = dirname(__DIR__) . '/pms_uploads/' . $f;
$localPath = __DIR__ . '/uploads/' . $f;
if (is_file($persistentPath)) {
    $path = $persistentPath;
} elseif (is_file($localPath)) {
    $path = $localPath;
} else {
    http_response_code(404);
    exit('File not found');
}

$ext = strtolower(pathinfo($f, PATHINFO_EXTENSION));
$allowed = ['pdf', 'doc', 'docx', 'jpg', 'jpeg', 'png', 'webp'];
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
    'png' => 'image/png',
    'webp' => 'image/webp'
];

$isImage = in_array($ext, ['jpg', 'jpeg', 'png', 'webp'], true);
$forceDownload = isset($_GET['name']) && $_GET['name'] !== '';

header('Content-Type: ' . ($mimeMap[$ext] ?? 'application/octet-stream'));
if ($isImage && !$forceDownload) {
    header('Content-Disposition: inline; filename="' . $origName . '"');
    header('Cache-Control: public, max-age=86400');
} else {
    header('Content-Description: File Transfer');
    header('Content-Disposition: attachment; filename="' . $origName . '"');
    header('Cache-Control: no-transform, no-store, no-cache, must-revalidate');
    header('Pragma: no-cache');
}
header('Content-Length: ' . filesize($path));

readfile($path);
exit;

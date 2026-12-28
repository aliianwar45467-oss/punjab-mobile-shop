<?php
header('Content-Type: application/json');

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['ok' => false, 'error' => 'Method not allowed']);
    exit;
}

if (!isset($_FILES['file']) || $_FILES['file']['error'] !== UPLOAD_ERR_OK) {
    http_response_code(400);
    echo json_encode(['ok' => false, 'error' => 'No valid file uploaded']);
    exit;
}

$file = $_FILES['file'];
$maxBytes = 15 * 1024 * 1024; // 15 MB
if ($file['size'] > $maxBytes) {
    http_response_code(400);
    echo json_encode(['ok' => false, 'error' => 'File exceeds 15 MB limit']);
    exit;
}

$origName = basename($file['name']);
$ext = strtolower(pathinfo($origName, PATHINFO_EXTENSION));
$allowed = ['pdf', 'doc', 'docx', 'jpg', 'jpeg', 'png', 'webp'];
if (!in_array($ext, $allowed, true)) {
    http_response_code(400);
    echo json_encode(['ok' => false, 'error' => 'Unsupported file type']);
    exit;
}

$localUploadDir = __DIR__ . '/uploads';
$parentDir = dirname(__DIR__);
$persistentUploadDir = $parentDir . '/pms_uploads';

if (@is_dir($persistentUploadDir) && @is_writable($persistentUploadDir)) {
    $uploadDir = $persistentUploadDir;
} elseif (@is_writable($parentDir) && (@mkdir($persistentUploadDir, 0755, true) || @is_dir($persistentUploadDir))) {
    $uploadDir = $persistentUploadDir;
} else {
    $uploadDir = $localUploadDir;
}

if (!@is_dir($uploadDir)) {
    @mkdir($uploadDir, 0755, true);
}

$safeBase = preg_replace('/[^a-zA-Z0-9_-]/', '_', pathinfo($origName, PATHINFO_FILENAME));
$safeBase = substr($safeBase, 0, 50) ?: 'document';
$uniqueName = date('Ymd_His') . '_' . bin2hex(random_bytes(4)) . '_' . $safeBase . '.' . $ext;
$destPath = $uploadDir . '/' . $uniqueName;

if (!move_uploaded_file($file['tmp_name'], $destPath)) {
    http_response_code(500);
    echo json_encode(['ok' => false, 'error' => 'Failed to save file']);
    exit;
}

$scheme = (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off') ? 'https' : 'http';
$host = $_SERVER['HTTP_HOST'] ?? 'punjabmobileshop.com';
$basePath = rtrim(dirname($_SERVER['SCRIPT_NAME']), '/\\');
$fileUrl = $scheme . '://' . $host . ($basePath ? $basePath : '') . '/download.php?f=' . rawurlencode($uniqueName);

echo json_encode([
    'ok' => true,
    'fileName' => $origName,
    'fileUrl' => $fileUrl
]);

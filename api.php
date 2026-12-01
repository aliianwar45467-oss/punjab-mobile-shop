<?php
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store, no-cache, must-revalidate, max-age=0');

$dataDir = __DIR__ . '/data';
$dbFile = $dataDir . '/db.json';

if (!is_dir($dataDir)) {
    mkdir($dataDir, 0755, true);
}

$allowedCollections = ['products', 'phones', 'packages', 'orders', 'services', 'prints', 'settings'];
$action = $_GET['action'] ?? '';

function loadDb($dbFile) {
    if (!file_exists($dbFile)) {
        return [];
    }
    $fp = fopen($dbFile, 'r');
    if (!$fp) return [];
    flock($fp, LOCK_SH);
    $raw = stream_get_contents($fp);
    flock($fp, LOCK_UN);
    fclose($fp);
    $decoded = json_decode($raw, true);
    return is_array($decoded) ? $decoded : [];
}

function updateDb($dbFile, $callback) {
    $fp = fopen($dbFile, 'c+');
    if (!$fp) {
        http_response_code(500);
        echo json_encode(['ok' => false, 'error' => 'Cannot open database']);
        exit;
    }
    flock($fp, LOCK_EX);
    $raw = stream_get_contents($fp);
    $db = json_decode($raw ?: '{}', true);
    if (!is_array($db)) $db = [];

    $db = $callback($db);

    ftruncate($fp, 0);
    rewind($fp);
    fwrite($fp, json_encode($db, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE));
    fflush($fp);
    flock($fp, LOCK_UN);
    fclose($fp);
    return $db;
}

if ($_SERVER['REQUEST_METHOD'] === 'GET' && $action === 'all') {
    echo json_encode(['ok' => true, 'data' => loadDb($dbFile)]);
    exit;
}

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $input = json_decode(file_get_contents('php://input'), true);
    if (!is_array($input)) {
        http_response_code(400);
        echo json_encode(['ok' => false, 'error' => 'Invalid JSON']);
        exit;
    }

    if ($action === 'seed') {
        $seedData = $input['data'] ?? null;
        if (!is_array($seedData)) {
            http_response_code(400);
            echo json_encode(['ok' => false, 'error' => 'Missing seed data']);
            exit;
        }
        updateDb($dbFile, function ($db) use ($seedData, $allowedCollections) {
            foreach ($allowedCollections as $k) {
                if (!isset($db[$k]) && isset($seedData[$k])) {
                    $db[$k] = $seedData[$k];
                }
            }
            return $db;
        });
        echo json_encode(['ok' => true]);
        exit;
    }

    $col = $input['collection'] ?? '';
    if (!in_array($col, $allowedCollections, true)) {
        http_response_code(400);
        echo json_encode(['ok' => false, 'error' => 'Invalid collection']);
        exit;
    }

    if ($action === 'save_collection') {
        $payload = $input['data'] ?? null;
        if ($payload === null) {
            http_response_code(400);
            echo json_encode(['ok' => false, 'error' => 'Missing data']);
            exit;
        }
        updateDb($dbFile, function ($db) use ($col, $payload) {
            $db[$col] = $payload;
            return $db;
        });
        echo json_encode(['ok' => true]);
        exit;
    }

    if ($action === 'append_item') {
        $item = $input['item'] ?? null;
        if (!is_array($item)) {
            http_response_code(400);
            echo json_encode(['ok' => false, 'error' => 'Missing item']);
            exit;
        }
        updateDb($dbFile, function ($db) use ($col, $item) {
            if (!isset($db[$col]) || !is_array($db[$col])) {
                $db[$col] = [];
            }
            array_unshift($db[$col], $item);
            return $db;
        });
        echo json_encode(['ok' => true]);
        exit;
    }
}

http_response_code(400);
echo json_encode(['ok' => false, 'error' => 'Unknown action']);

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

function getVisitorIp() {
    $candidates = [
        $_SERVER['HTTP_CF_CONNECTING_IP'] ?? '',
        explode(',', $_SERVER['HTTP_X_FORWARDED_FOR'] ?? '')[0] ?? '',
        $_SERVER['HTTP_X_REAL_IP'] ?? '',
        $_SERVER['REMOTE_ADDR'] ?? ''
    ];
    foreach ($candidates as $ip) {
        $ip = trim($ip);
        if (filter_var($ip, FILTER_VALIDATE_IP)) {
            return $ip;
        }
    }
    return '0.0.0.0';
}

function lookupGeo($ip, $geoCacheFile) {
    if (!filter_var($ip, FILTER_VALIDATE_IP, FILTER_FLAG_NO_PRIV_RANGE | FILTER_FLAG_NO_RES_RANGE)) {
        return ['city' => 'Local Network', 'region' => '', 'country' => 'Local', 'isp' => 'Localhost'];
    }
    $cache = loadDb($geoCacheFile);
    if (isset($cache[$ip]) && is_array($cache[$ip])) {
        return $cache[$ip];
    }

    $geo = ['city' => 'Unknown', 'region' => '', 'country' => 'Unknown', 'isp' => ''];
    $url = 'http://ip-api.com/json/' . urlencode($ip) . '?fields=status,country,regionName,city,isp';
    $raw = false;
    if (function_exists('curl_init')) {
        $ch = curl_init($url);
        curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
        curl_setopt($ch, CURLOPT_CONNECTTIMEOUT, 2);
        curl_setopt($ch, CURLOPT_TIMEOUT, 2);
        $raw = curl_exec($ch);
        curl_close($ch);
    } else {
        $ctx = stream_context_create(['http' => ['timeout' => 2]]);
        $raw = @file_get_contents($url, false, $ctx);
    }
    if ($raw) {
        $data = json_decode($raw, true);
        if (is_array($data) && ($data['status'] ?? '') === 'success') {
            $geo = [
                'city' => $data['city'] ?: 'Unknown',
                'region' => $data['regionName'] ?: '',
                'country' => $data['country'] ?: 'Unknown',
                'isp' => $data['isp'] ?: ''
            ];
            updateDb($geoCacheFile, function ($db) use ($ip, $geo) {
                if (count($db) > 2000) {
                    $db = array_slice($db, -1000, null, true);
                }
                $db[$ip] = $geo;
                return $db;
            });
        }
    }
    return $geo;
}

$trafficFile = $dataDir . '/traffic.json';
$geoCacheFile = $dataDir . '/geo_cache.json';

if ($_SERVER['REQUEST_METHOD'] === 'GET' && $action === 'all') {
    echo json_encode(['ok' => true, 'data' => loadDb($dbFile)]);
    exit;
}

function isBotOrHostingCheck($ua, $isp = '') {
    $ua = (string)$ua;
    $isp = (string)$isp;
    if ($ua && preg_match('/bot|crawl|spider|headless|slurp|bingpreview|lighthouse|pagespeed|curl|wget|python|uptime|monitor|pingdom|ahrefs|semrush|mj12bot|yandex|baiduspider/i', $ua)) {
        return true;
    }
    if ($isp && preg_match('/hostinger|amazon|aws|google\s*(llc|cloud)|microsoft|azure|digitalocean|linode|vultr|hetzner|ovh|oracle|alibaba|tencent|contabo|fastly|akamai/i', $isp)) {
        return true;
    }
    return false;
}

if ($_SERVER['REQUEST_METHOD'] === 'GET' && $action === 'traffic') {
    $t = loadDb($trafficFile);
    $now = time();
    $liveCutoff = $now - 90;
    $todayKey = gmdate('Y-m-d', $now + 5 * 3600); // PKT (UTC+5)
    $visitors = isset($t['visitors']) && is_array($t['visitors']) ? $t['visitors'] : [];

    $liveList = [];
    $recentList = [];
    foreach ($visitors as $v) {
        if (isBotOrHostingCheck('', $v['isp'] ?? '')) {
            continue;
        }
        $isLive = ($v['lastSeen'] ?? 0) >= $liveCutoff;
        $v['isLive'] = $isLive;
        $v['secondsAgo'] = max(0, $now - ($v['lastSeen'] ?? $now));
        $recentList[] = $v;
        if ($isLive) {
            $liveList[] = $v;
        }
    }

    usort($recentList, function ($a, $b) {
        return ($b['lastSeen'] ?? 0) <=> ($a['lastSeen'] ?? 0);
    });
    usort($liveList, function ($a, $b) {
        return ($b['lastSeen'] ?? 0) <=> ($a['lastSeen'] ?? 0);
    });

    $cityCounts = [];
    $pageCounts = [];
    $sourceCounts = [];
    $deviceCounts = ['Mobile' => 0, 'Desktop' => 0];
    foreach ($recentList as $v) {
        $cityLabel = trim(($v['city'] ?? 'Unknown') . (!empty($v['country']) && $v['country'] !== 'Pakistan' ? ', ' . $v['country'] : ''));
        $cityCounts[$cityLabel] = ($cityCounts[$cityLabel] ?? 0) + 1;
        $pg = $v['page'] ?? 'Home';
        $pageCounts[$pg] = ($pageCounts[$pg] ?? 0) + ($v['hits'] ?? 1);
        $src = $v['referrer'] ?? 'Direct';
        $sourceCounts[$src] = ($sourceCounts[$src] ?? 0) + 1;
        $dev = $v['device'] ?? 'Desktop';
        if (stripos($dev, 'Mobile') !== false) {
            $deviceCounts['Mobile']++;
        } else {
            $deviceCounts['Desktop']++;
        }
    }
    arsort($cityCounts);
    arsort($pageCounts);
    arsort($sourceCounts);

    $actions = isset($t['actions']) && is_array($t['actions']) ? $t['actions'] : [];
    arsort($actions);

    $dailyTrend = [];
    for ($i = 6; $i >= 0; $i--) {
        $ts = $now + 5 * 3600 - ($i * 86400);
        $dKey = gmdate('Y-m-d', $ts);
        $dLabel = gmdate('d M', $ts);
        $dEntry = $t['daily'][$dKey] ?? ['views' => 0, 'uniqueIds' => []];
        $dailyTrend[] = [
            'date' => $dKey,
            'label' => $dLabel,
            'views' => (int)($dEntry['views'] ?? 0),
            'visitors' => is_array($dEntry['uniqueIds'] ?? null) ? count($dEntry['uniqueIds']) : 0
        ];
    }

    $todayStats = $t['daily'][$todayKey] ?? ['views' => 0, 'uniqueIds' => []];
    echo json_encode([
        'ok' => true,
        'serverTime' => $now,
        'liveCount' => count($liveList),
        'todayViews' => (int)($todayStats['views'] ?? 0),
        'todayVisitors' => is_array($todayStats['uniqueIds'] ?? null) ? count($todayStats['uniqueIds']) : 0,
        'totalViews' => (int)($t['totalViews'] ?? 0),
        'visitors' => array_slice($recentList, 0, 80),
        'topCities' => array_slice($cityCounts, 0, 8, true),
        'topPages' => array_slice($pageCounts, 0, 6, true),
        'topSources' => array_slice($sourceCounts, 0, 6, true),
        'topActions' => array_slice($actions, 0, 8, true),
        'deviceSplit' => $deviceCounts,
        'dailyTrend' => $dailyTrend
    ]);
    exit;
}

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $input = json_decode(file_get_contents('php://input'), true);
    if (!is_array($input)) {
        http_response_code(400);
        echo json_encode(['ok' => false, 'error' => 'Invalid JSON']);
        exit;
    }

    if ($action === 'track') {
        $ua = $_SERVER['HTTP_USER_AGENT'] ?? '';
        if (isBotOrHostingCheck($ua, '')) {
            echo json_encode(['ok' => true, 'ignored' => 'bot']);
            exit;
        }
        $vid = substr(preg_replace('/[^a-zA-Z0-9_-]/', '', $input['visitorId'] ?? ''), 0, 48);
        if (!$vid) {
            echo json_encode(['ok' => false, 'error' => 'Missing visitorId']);
            exit;
        }
        $page = substr(strip_tags($input['page'] ?? 'Home'), 0, 60);
        $referrer = substr(strip_tags($input['referrer'] ?? 'Direct'), 0, 60);
        $device = substr(strip_tags($input['device'] ?? 'Desktop'), 0, 40);
        $isNewView = !empty($input['isNewView']);
        $ip = getVisitorIp();
        $geo = lookupGeo($ip, $geoCacheFile);
        if (isBotOrHostingCheck($ua, $geo['isp'] ?? '')) {
            echo json_encode(['ok' => true, 'ignored' => 'host_check']);
            exit;
        }
        $now = time();
        $todayKey = gmdate('Y-m-d', $now + 5 * 3600);

        updateDb($trafficFile, function ($t) use ($vid, $page, $referrer, $device, $isNewView, $ip, $geo, $now, $todayKey) {
            if (!isset($t['visitors']) || !is_array($t['visitors'])) $t['visitors'] = [];
            if (!isset($t['daily']) || !is_array($t['daily'])) $t['daily'] = [];
            if (!isset($t['totalViews'])) $t['totalViews'] = 0;

            $existing = $t['visitors'][$vid] ?? null;
            $hits = $existing ? (int)($existing['hits'] ?? 1) : 0;
            if ($isNewView || !$existing) {
                $hits += 1;
                $t['totalViews'] += 1;
                if (!isset($t['daily'][$todayKey])) {
                    $t['daily'][$todayKey] = ['views' => 0, 'uniqueIds' => []];
                }
                $t['daily'][$todayKey]['views'] += 1;
            }
            if (!isset($t['daily'][$todayKey])) {
                $t['daily'][$todayKey] = ['views' => 0, 'uniqueIds' => []];
            }
            if (!in_array($vid, $t['daily'][$todayKey]['uniqueIds'], true)) {
                $t['daily'][$todayKey]['uniqueIds'][] = $vid;
            }

            $t['visitors'][$vid] = [
                'visitorId' => $vid,
                'ip' => $ip,
                'city' => $geo['city'] ?: 'Unknown',
                'region' => $geo['region'] ?: '',
                'country' => $geo['country'] ?: 'Unknown',
                'isp' => $geo['isp'] ?: '',
                'page' => $page,
                'referrer' => $referrer ?: 'Direct',
                'device' => $device,
                'firstSeen' => $existing['firstSeen'] ?? $now,
                'lastSeen' => $now,
                'hits' => max(1, $hits)
            ];

            // Keep visitors from the last 48 hours (max 150 entries)
            $cutoff = $now - 48 * 3600;
            foreach ($t['visitors'] as $k => $v) {
                if (($v['lastSeen'] ?? 0) < $cutoff) {
                    unset($t['visitors'][$k]);
                }
            }
            if (count($t['visitors']) > 150) {
                uasort($t['visitors'], function ($a, $b) {
                    return ($b['lastSeen'] ?? 0) <=> ($a['lastSeen'] ?? 0);
                });
                $t['visitors'] = array_slice($t['visitors'], 0, 150, true);
            }
            // Keep last 14 days of daily stats
            if (count($t['daily']) > 14) {
                ksort($t['daily']);
                $t['daily'] = array_slice($t['daily'], -14, null, true);
            }
            return $t;
        });

        echo json_encode(['ok' => true]);
        exit;
    }

    if ($action === 'track_action') {
        $ua = $_SERVER['HTTP_USER_AGENT'] ?? '';
        if (isBotOrHostingCheck($ua, '')) {
            echo json_encode(['ok' => true, 'ignored' => 'bot']);
            exit;
        }
        $actName = trim(substr(strip_tags($input['action'] ?? ''), 0, 80));
        if (!$actName) {
            echo json_encode(['ok' => false, 'error' => 'Missing action']);
            exit;
        }
        updateDb($trafficFile, function ($t) use ($actName) {
            if (!isset($t['actions']) || !is_array($t['actions'])) $t['actions'] = [];
            $t['actions'][$actName] = (int)($t['actions'][$actName] ?? 0) + 1;
            return $t;
        });
        echo json_encode(['ok' => true]);
        exit;
    }

    if ($action === 'clear_traffic') {
        updateDb($trafficFile, function () {
            return ['visitors' => [], 'daily' => [], 'actions' => [], 'totalViews' => 0];
        });
        echo json_encode(['ok' => true]);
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

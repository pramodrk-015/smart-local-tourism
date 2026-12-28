<?php
declare(strict_types=1);

require_once __DIR__ . '/helpers.php';

$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';
$pdo = get_db();

function format_place(array $row): array
{
    $row['id'] = (int)$row['id'];
    $row['entry_fee'] = (float)$row['entry_fee'];
    $row['latitude'] = (float)$row['latitude'];
    $row['longitude'] = (float)$row['longitude'];
    $row['rating'] = (float)$row['rating'];
    $row['review_count'] = (int)$row['review_count'];
    $row['is_featured'] = (bool)$row['is_featured'];
    $row['is_popular'] = (bool)$row['is_popular'];
    $row['highlights'] = is_string($row['highlights']) ? (json_decode($row['highlights'], true) ?: []) : ($row['highlights'] ?: []);
    return $row;
}

if ($method === 'GET') {
    if (!empty($_GET['id'])) {
        $id = (int)$_GET['id'];
        $stmt = $pdo->prepare('SELECT * FROM places WHERE id = ? LIMIT 1');
        $stmt->execute([$id]);
        $row = $stmt->fetch();
        if (!$row) {
            json_response(['ok' => false, 'error' => 'Destination not found.'], 404);
        }
        $place = format_place($row);

        // Nearby businesses using Haversine formula
        $bizRows = $pdo->query('SELECT * FROM businesses')->fetchAll();
        $nearbyBiz = [];
        foreach ($bizRows as $b) {
            $dist = haversine_km($place['latitude'], $place['longitude'], (float)$b['latitude'], (float)$b['longitude']);
            $b['distance_km'] = $dist;
            $b['price'] = (float)$b['price'];
            $b['rating'] = (float)$b['rating'];
            $b['services'] = is_string($b['services_json']) ? (json_decode($b['services_json'], true) ?: []) : [];
            unset($b['services_json']);
            $nearbyBiz[] = $b;
        }
        usort($nearbyBiz, fn($a, $b) => $a['distance_km'] <=> $b['distance_km']);

        $otherRows = $pdo->prepare('SELECT * FROM places WHERE id != ?');
        $otherRows->execute([$id]);
        $nearbyPlaces = [];
        foreach ($otherRows->fetchAll() as $p) {
            $fp = format_place($p);
            $fp['distance_km'] = haversine_km($place['latitude'], $place['longitude'], $fp['latitude'], $fp['longitude']);
            $nearbyPlaces[] = $fp;
        }
        usort($nearbyPlaces, fn($a, $b) => $a['distance_km'] <=> $b['distance_km']);

        json_response([
            'ok'                => true,
            'place'             => $place,
            'nearby_businesses' => array_slice($nearbyBiz, 0, 4),
            'nearby_places'     => array_slice($nearbyPlaces, 0, 3),
        ]);
    }

    $where = [];
    $params = [];

    if (!empty($_GET['q'])) {
        $q = '%' . trim((string)$_GET['q']) . '%';
        $where[] = '(name LIKE ? OR location LIKE ? OR area LIKE ? OR category LIKE ? OR short_description LIKE ?)';
        array_push($params, $q, $q, $q, $q, $q);
    }
    if (!empty($_GET['category']) && $_GET['category'] !== 'All') {
        $where[] = 'category = ?';
        $params[] = (string)$_GET['category'];
    }
    if (!empty($_GET['area']) && $_GET['area'] !== 'All') {
        $where[] = 'area = ?';
        $params[] = (string)$_GET['area'];
    }
    if (isset($_GET['max_fee']) && $_GET['max_fee'] !== '') {
        $where[] = 'entry_fee <= ?';
        $params[] = (float)$_GET['max_fee'];
    }
    if (isset($_GET['min_rating']) && $_GET['min_rating'] !== '') {
        $where[] = 'rating >= ?';
        $params[] = (float)$_GET['min_rating'];
    }
    if (!empty($_GET['featured'])) {
        $where[] = 'is_featured = 1';
    }

    $sortMap = [
        'rating'     => 'rating DESC, review_count DESC',
        'fee_asc'    => 'entry_fee ASC, rating DESC',
        'fee_desc'   => 'entry_fee DESC, rating DESC',
        'name'       => 'name ASC',
        'newest'     => 'created_at DESC',
    ];
    $orderBy = $sortMap[$_GET['sort'] ?? 'rating'] ?? $sortMap['rating'];

    $sql = 'SELECT * FROM places' . ($where ? ' WHERE ' . implode(' AND ', $where) : '') . " ORDER BY {$orderBy}";
    $stmt = $pdo->prepare($sql);
    $stmt->execute($params);
    $items = array_map('format_place', $stmt->fetchAll());

    json_response(['ok' => true, 'places' => $items, 'count' => count($items)]);
}

if ($method === 'POST') {
    require_admin();
    $d = read_json_body();
    $name = trim((string)($d['name'] ?? ''));
    if ($name === '') {
        json_response(['ok' => false, 'error' => 'Destination name is required.'], 422);
    }
    $highlights = is_array($d['highlights'] ?? null) ? json_encode($d['highlights']) : json_encode([]);
    $stmt = $pdo->prepare('INSERT INTO places (name, slug, category, location, area, short_description, description, timings, entry_fee, fee_note, contact_phone, contact_email, best_season, latitude, longitude, image_url, is_featured, is_popular, highlights) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)');
    $stmt->execute([
        $name,
        slugify($name),
        $d['category'] ?? 'Hill Station',
        trim((string)($d['location'] ?? '')),
        trim((string)($d['area'] ?? 'Kochi')),
        trim((string)($d['short_description'] ?? '')),
        trim((string)($d['description'] ?? '')),
        trim((string)($d['timings'] ?? '9:00 AM - 6:00 PM')),
        (float)($d['entry_fee'] ?? 0),
        trim((string)($d['fee_note'] ?? '')),
        trim((string)($d['contact_phone'] ?? '')),
        trim((string)($d['contact_email'] ?? '')),
        trim((string)($d['best_season'] ?? 'Oct - Mar')),
        (float)($d['latitude'] ?? 9.9658),
        (float)($d['longitude'] ?? 76.2421),
        trim((string)($d['image_url'] ?? 'assets/images/place-munnar.jpg')),
        !empty($d['is_featured']) ? 1 : 0,
        !empty($d['is_popular']) ? 1 : 0,
        $highlights,
    ]);
    $newId = (int)$pdo->lastInsertId();
    $row = $pdo->prepare('SELECT * FROM places WHERE id = ?');
    $row->execute([$newId]);
    json_response(['ok' => true, 'place' => format_place($row->fetch()), 'message' => 'Destination added successfully!'], 201);
}

if ($method === 'PUT') {
    require_admin();
    $d = read_json_body();
    $id = (int)($d['id'] ?? $_GET['id'] ?? 0);
    if ($id <= 0) {
        json_response(['ok' => false, 'error' => 'Valid destination ID required.'], 422);
    }
    $highlights = is_array($d['highlights'] ?? null) ? json_encode($d['highlights']) : json_encode([]);
    $stmt = $pdo->prepare('UPDATE places SET name=?, category=?, location=?, area=?, short_description=?, description=?, timings=?, entry_fee=?, fee_note=?, contact_phone=?, contact_email=?, best_season=?, latitude=?, longitude=?, image_url=?, is_featured=?, is_popular=?, highlights=? WHERE id=?');
    $stmt->execute([
        trim((string)($d['name'] ?? '')),
        $d['category'] ?? 'Hill Station',
        trim((string)($d['location'] ?? '')),
        trim((string)($d['area'] ?? 'Kochi')),
        trim((string)($d['short_description'] ?? '')),
        trim((string)($d['description'] ?? '')),
        trim((string)($d['timings'] ?? '9:00 AM - 6:00 PM')),
        (float)($d['entry_fee'] ?? 0),
        trim((string)($d['fee_note'] ?? '')),
        trim((string)($d['contact_phone'] ?? '')),
        trim((string)($d['contact_email'] ?? '')),
        trim((string)($d['best_season'] ?? 'Oct - Mar')),
        (float)($d['latitude'] ?? 9.9658),
        (float)($d['longitude'] ?? 76.2421),
        trim((string)($d['image_url'] ?? 'assets/images/place-munnar.jpg')),
        !empty($d['is_featured']) ? 1 : 0,
        !empty($d['is_popular']) ? 1 : 0,
        $highlights,
        $id,
    ]);
    $row = $pdo->prepare('SELECT * FROM places WHERE id = ?');
    $row->execute([$id]);
    $fetched = $row->fetch();
    if (!$fetched) {
        json_response(['ok' => false, 'error' => 'Destination not found.'], 404);
    }
    json_response(['ok' => true, 'place' => format_place($fetched), 'message' => 'Destination updated successfully!']);
}

if ($method === 'DELETE') {
    require_admin();
    $id = (int)($_GET['id'] ?? (read_json_body()['id'] ?? 0));
    if ($id <= 0) {
        json_response(['ok' => false, 'error' => 'Valid destination ID required.'], 422);
    }
    $pdo->prepare("DELETE FROM reviews WHERE target_type = 'place' AND target_id = ?")->execute([$id]);
    $pdo->prepare('DELETE FROM places WHERE id = ?')->execute([$id]);
    json_response(['ok' => true, 'message' => 'Destination deleted successfully.']);
}

json_response(['ok' => false, 'error' => 'Method not allowed.'], 405);

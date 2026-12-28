<?php
declare(strict_types=1);

require_once __DIR__ . '/helpers.php';

$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';
$pdo = get_db();

function format_business(array $row): array
{
    $row['id'] = (int)$row['id'];
    $row['price'] = (float)$row['price'];
    $row['latitude'] = (float)$row['latitude'];
    $row['longitude'] = (float)$row['longitude'];
    $row['rating'] = (float)$row['rating'];
    $row['review_count'] = (int)$row['review_count'];
    $row['is_featured'] = (bool)$row['is_featured'];
    $row['is_popular'] = (bool)$row['is_popular'];
    $row['services'] = is_string($row['services_json']) ? (json_decode($row['services_json'], true) ?: []) : ($row['services_json'] ?: []);
    unset($row['services_json']);
    return $row;
}

if ($method === 'GET') {
    if (!empty($_GET['id'])) {
        $id = (int)$_GET['id'];
        $stmt = $pdo->prepare('SELECT * FROM businesses WHERE id = ? LIMIT 1');
        $stmt->execute([$id]);
        $row = $stmt->fetch();
        if (!$row) {
            json_response(['ok' => false, 'error' => 'Business not found.'], 404);
        }
        $biz = format_business($row);

        $placeRows = $pdo->query('SELECT * FROM places')->fetchAll();
        $nearbyPlaces = [];
        foreach ($placeRows as $p) {
            $p['distance_km'] = haversine_km($biz['latitude'], $biz['longitude'], (float)$p['latitude'], (float)$p['longitude']);
            $p['entry_fee'] = (float)$p['entry_fee'];
            $p['rating'] = (float)$p['rating'];
            $p['highlights'] = is_string($p['highlights']) ? (json_decode($p['highlights'], true) ?: []) : [];
            $nearbyPlaces[] = $p;
        }
        usort($nearbyPlaces, fn($a, $b) => $a['distance_km'] <=> $b['distance_km']);

        $otherBizRows = $pdo->prepare('SELECT * FROM businesses WHERE id != ?');
        $otherBizRows->execute([$id]);
        $nearbyBiz = [];
        foreach ($otherBizRows->fetchAll() as $b) {
            $fb = format_business($b);
            $fb['distance_km'] = haversine_km($biz['latitude'], $biz['longitude'], $fb['latitude'], $fb['longitude']);
            $nearbyBiz[] = $fb;
        }
        usort($nearbyBiz, fn($a, $b) => $a['distance_km'] <=> $b['distance_km']);

        json_response([
            'ok'                => true,
            'business'          => $biz,
            'nearby_places'     => array_slice($nearbyPlaces, 0, 3),
            'nearby_businesses' => array_slice($nearbyBiz, 0, 3),
        ]);
    }

    $where = [];
    $params = [];

    if (!empty($_GET['q'])) {
        $q = '%' . trim((string)$_GET['q']) . '%';
        $where[] = '(name LIKE ? OR category LIKE ? OR subcategory LIKE ? OR location LIKE ? OR area LIKE ? OR short_description LIKE ?)';
        array_push($params, $q, $q, $q, $q, $q, $q);
    }
    if (!empty($_GET['category']) && $_GET['category'] !== 'All') {
        $where[] = 'category = ?';
        $params[] = (string)$_GET['category'];
    }
    if (!empty($_GET['area']) && $_GET['area'] !== 'All') {
        $where[] = 'area = ?';
        $params[] = (string)$_GET['area'];
    }
    if (isset($_GET['max_price']) && $_GET['max_price'] !== '') {
        $where[] = 'price <= ?';
        $params[] = (float)$_GET['max_price'];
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
        'price_asc'  => 'price ASC, rating DESC',
        'price_desc' => 'price DESC, rating DESC',
        'name'       => 'name ASC',
    ];
    $orderBy = $sortMap[$_GET['sort'] ?? 'rating'] ?? $sortMap['rating'];

    $sql = 'SELECT * FROM businesses' . ($where ? ' WHERE ' . implode(' AND ', $where) : '') . " ORDER BY {$orderBy}";
    $stmt = $pdo->prepare($sql);
    $stmt->execute($params);
    $items = array_map('format_business', $stmt->fetchAll());

    json_response(['ok' => true, 'businesses' => $items, 'count' => count($items)]);
}

if ($method === 'POST') {
    require_admin();
    $d = read_json_body();
    $name = trim((string)($d['name'] ?? ''));
    if ($name === '') {
        json_response(['ok' => false, 'error' => 'Business name is required.'], 422);
    }
    $services = is_array($d['services'] ?? null) ? json_encode($d['services']) : json_encode([]);
    $stmt = $pdo->prepare('INSERT INTO businesses (name, slug, category, subcategory, location, area, short_description, description, price, price_unit, opening_hours, contact_phone, contact_email, website, latitude, longitude, image_url, is_featured, is_popular, services_json) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)');
    $stmt->execute([
        $name,
        slugify($name),
        $d['category'] ?? 'Hotels & Resorts',
        trim((string)($d['subcategory'] ?? '')),
        trim((string)($d['location'] ?? '')),
        trim((string)($d['area'] ?? 'Kochi')),
        trim((string)($d['short_description'] ?? '')),
        trim((string)($d['description'] ?? '')),
        (float)($d['price'] ?? 0),
        trim((string)($d['price_unit'] ?? 'per visit')),
        trim((string)($d['opening_hours'] ?? '9:00 AM - 9:00 PM')),
        trim((string)($d['contact_phone'] ?? '')),
        trim((string)($d['contact_email'] ?? '')),
        trim((string)($d['website'] ?? '')),
        (float)($d['latitude'] ?? 9.9658),
        (float)($d['longitude'] ?? 76.2421),
        trim((string)($d['image_url'] ?? 'assets/images/place-alleppey.jpg')),
        !empty($d['is_featured']) ? 1 : 0,
        !empty($d['is_popular']) ? 1 : 0,
        $services,
    ]);
    $newId = (int)$pdo->lastInsertId();
    $row = $pdo->prepare('SELECT * FROM businesses WHERE id = ?');
    $row->execute([$newId]);
    json_response(['ok' => true, 'business' => format_business($row->fetch()), 'message' => 'Business added successfully!'], 201);
}

if ($method === 'PUT') {
    require_admin();
    $d = read_json_body();
    $id = (int)($d['id'] ?? $_GET['id'] ?? 0);
    if ($id <= 0) {
        json_response(['ok' => false, 'error' => 'Valid business ID required.'], 422);
    }
    $services = is_array($d['services'] ?? null) ? json_encode($d['services']) : json_encode([]);
    $stmt = $pdo->prepare('UPDATE businesses SET name=?, category=?, subcategory=?, location=?, area=?, short_description=?, description=?, price=?, price_unit=?, opening_hours=?, contact_phone=?, contact_email=?, website=?, latitude=?, longitude=?, image_url=?, is_featured=?, is_popular=?, services_json=? WHERE id=?');
    $stmt->execute([
        trim((string)($d['name'] ?? '')),
        $d['category'] ?? 'Hotels & Resorts',
        trim((string)($d['subcategory'] ?? '')),
        trim((string)($d['location'] ?? '')),
        trim((string)($d['area'] ?? 'Kochi')),
        trim((string)($d['short_description'] ?? '')),
        trim((string)($d['description'] ?? '')),
        (float)($d['price'] ?? 0),
        trim((string)($d['price_unit'] ?? 'per visit')),
        trim((string)($d['opening_hours'] ?? '9:00 AM - 9:00 PM')),
        trim((string)($d['contact_phone'] ?? '')),
        trim((string)($d['contact_email'] ?? '')),
        trim((string)($d['website'] ?? '')),
        (float)($d['latitude'] ?? 9.9658),
        (float)($d['longitude'] ?? 76.2421),
        trim((string)($d['image_url'] ?? 'assets/images/place-alleppey.jpg')),
        !empty($d['is_featured']) ? 1 : 0,
        !empty($d['is_popular']) ? 1 : 0,
        $services,
        $id,
    ]);
    $row = $pdo->prepare('SELECT * FROM businesses WHERE id = ?');
    $row->execute([$id]);
    $fetched = $row->fetch();
    if (!$fetched) {
        json_response(['ok' => false, 'error' => 'Business not found.'], 404);
    }
    json_response(['ok' => true, 'business' => format_business($fetched), 'message' => 'Business updated successfully!']);
}

if ($method === 'DELETE') {
    require_admin();
    $id = (int)($_GET['id'] ?? (read_json_body()['id'] ?? 0));
    if ($id <= 0) {
        json_response(['ok' => false, 'error' => 'Valid business ID required.'], 422);
    }
    $pdo->prepare("DELETE FROM reviews WHERE target_type = 'business' AND target_id = ?")->execute([$id]);
    $pdo->prepare('DELETE FROM businesses WHERE id = ?')->execute([$id]);
    json_response(['ok' => true, 'message' => 'Business deleted successfully.']);
}

json_response(['ok' => false, 'error' => 'Method not allowed.'], 405);

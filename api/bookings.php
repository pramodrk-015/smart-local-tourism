<?php
declare(strict_types=1);

require_once __DIR__ . '/helpers.php';

$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';
$pdo = get_db();

if ($method === 'GET') {
    $user = require_auth();
    if ($user['role'] === 'admin' && !empty($_GET['scope']) && $_GET['scope'] === 'all') {
        $stmt = $pdo->query('SELECT b.*, u.name AS user_name, u.email AS user_email FROM bookings b LEFT JOIN users u ON u.id = b.user_id ORDER BY b.created_at DESC');
        json_response(['ok' => true, 'bookings' => $stmt->fetchAll()]);
    }

    $stmt = $pdo->prepare('SELECT * FROM bookings WHERE user_id = ? ORDER BY created_at DESC');
    $stmt->execute([(int)$user['id']]);
    json_response(['ok' => true, 'bookings' => $stmt->fetchAll()]);
}

if ($method === 'POST') {
    $user = require_auth();
    $d = read_json_body();

    $itemType = ($d['item_type'] ?? 'business') === 'place' ? 'place' : 'business';
    $itemId = (int)($d['item_id'] ?? $d['business_id'] ?? $d['place_id'] ?? 0);
    $date = trim((string)($d['booking_date'] ?? ''));
    $time = trim((string)($d['booking_time'] ?? '10:00'));
    $visitors = max(1, min(30, (int)($d['visitors'] ?? 1)));
    $units = max(1, min(30, (int)($d['nights_or_units'] ?? 1)));
    $guestName = trim((string)($d['guest_name'] ?? $user['name']));
    $guestEmail = trim((string)($d['guest_email'] ?? $user['email']));
    $guestPhone = trim((string)($d['guest_phone'] ?? $user['phone']));
    $requests = trim((string)($d['special_requests'] ?? ''));

    if ($itemId <= 0) {
        json_response(['ok' => false, 'error' => 'Please select a valid destination or service to book.'], 422);
    }
    if (!preg_match('/^\d{4}-\d{2}-\d{2}$/', $date)) {
        json_response(['ok' => false, 'error' => 'Please select a valid booking date.'], 422);
    }
    if ($guestName === '' || !filter_var($guestEmail, FILTER_VALIDATE_EMAIL) || $guestPhone === '') {
        json_response(['ok' => false, 'error' => 'Guest name, valid email, and phone number are required.'], 422);
    }

    if ($itemType === 'place') {
        $stmt = $pdo->prepare('SELECT id, name, entry_fee FROM places WHERE id = ? LIMIT 1');
        $stmt->execute([$itemId]);
        $item = $stmt->fetch();
        if (!$item) {
            json_response(['ok' => false, 'error' => 'Selected place not found.'], 404);
        }
        $unitPrice = (float)$item['entry_fee'];
        $subtotal = $unitPrice * $visitors;
        $businessId = null;
        $placeId = (int)$item['id'];
    } else {
        $stmt = $pdo->prepare('SELECT id, name, price, price_unit FROM businesses WHERE id = ? LIMIT 1');
        $stmt->execute([$itemId]);
        $item = $stmt->fetch();
        if (!$item) {
            json_response(['ok' => false, 'error' => 'Selected business/service not found.'], 404);
        }
        $unitPrice = (float)$item['price'];
        $perPerson = stripos((string)$item['price_unit'], 'person') !== false || stripos((string)$item['price_unit'], 'seat') !== false;
        $subtotal = $perPerson ? ($unitPrice * $visitors) : ($unitPrice * $units);
        $businessId = (int)$item['id'];
        $placeId = null;
    }

    $tax = round($subtotal * 0.12, 2);
    $total = round($subtotal + $tax, 2);
    $ref = 'STBP-' . date('Y') . '-' . random_int(1000, 9999);

    $ins = $pdo->prepare('INSERT INTO bookings (booking_ref, user_id, business_id, place_id, item_type, item_name, booking_date, booking_time, visitors, nights_or_units, unit_price, subtotal, tax_amount, total_price, guest_name, guest_email, guest_phone, special_requests, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, "Confirmed")');
    $ins->execute([
        $ref,
        (int)$user['id'],
        $businessId,
        $placeId,
        $itemType,
        $item['name'],
        $date,
        $time,
        $visitors,
        $units,
        $unitPrice,
        $subtotal,
        $tax,
        $total,
        $guestName,
        $guestEmail,
        $guestPhone,
        $requests,
    ]);

    $id = (int)$pdo->lastInsertId();
    $get = $pdo->prepare('SELECT * FROM bookings WHERE id = ?');
    $get->execute([$id]);
    json_response(['ok' => true, 'booking' => $get->fetch(), 'message' => 'Booking confirmed! Ref: ' . $ref], 201);
}

if ($method === 'PUT') {
    $user = require_auth();
    $d = read_json_body();
    $id = (int)($d['id'] ?? $_GET['id'] ?? 0);
    $status = (string)($d['status'] ?? '');
    $allowed = ['Confirmed', 'Pending', 'Completed', 'Cancelled'];

    if ($id <= 0 || !in_array($status, $allowed, true)) {
        json_response(['ok' => false, 'error' => 'Invalid booking ID or status.'], 422);
    }

    $stmt = $pdo->prepare('SELECT * FROM bookings WHERE id = ? LIMIT 1');
    $stmt->execute([$id]);
    $booking = $stmt->fetch();
    if (!$booking) {
        json_response(['ok' => false, 'error' => 'Booking not found.'], 404);
    }

    if ($user['role'] !== 'admin' && ((int)$booking['user_id'] !== (int)$user['id'] || $status !== 'Cancelled')) {
        json_response(['ok' => false, 'error' => 'You can only cancel your own bookings.'], 403);
    }

    $upd = $pdo->prepare('UPDATE bookings SET status = ? WHERE id = ?');
    $upd->execute([$status, $id]);

    $get = $pdo->prepare('SELECT * FROM bookings WHERE id = ?');
    $get->execute([$id]);
    json_response(['ok' => true, 'booking' => $get->fetch(), 'message' => 'Booking status updated to ' . $status . '.']);
}

json_response(['ok' => false, 'error' => 'Method not allowed.'], 405);

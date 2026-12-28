<?php
declare(strict_types=1);

require_once __DIR__ . '/helpers.php';

require_admin();
$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';
$action = $_GET['action'] ?? 'stats';
$pdo = get_db();

if ($action === 'stats' && $method === 'GET') {
    $totalUsers = (int)$pdo->query("SELECT COUNT(*) FROM users")->fetchColumn();
    $totalPlaces = (int)$pdo->query("SELECT COUNT(*) FROM places")->fetchColumn();
    $totalBusinesses = (int)$pdo->query("SELECT COUNT(*) FROM businesses")->fetchColumn();
    $totalBookings = (int)$pdo->query("SELECT COUNT(*) FROM bookings")->fetchColumn();
    $totalReviews = (int)$pdo->query("SELECT COUNT(*) FROM reviews")->fetchColumn();
    $totalRevenue = (float)$pdo->query("SELECT COALESCE(SUM(total_price), 0) FROM bookings WHERE status != 'Cancelled'")->fetchColumn();
    $avgRating = round((float)$pdo->query("SELECT COALESCE(AVG(rating), 0) FROM reviews WHERE status = 'published'")->fetchColumn(), 2);
    $unreadMsgs = (int)$pdo->query("SELECT COUNT(*) FROM contact_messages WHERE status = 'new'")->fetchColumn();

    $byCategory = $pdo->query("SELECT category, COUNT(*) AS count FROM businesses GROUP BY category ORDER BY count DESC")->fetchAll();
    $byStatus = $pdo->query("SELECT status, COUNT(*) AS count FROM bookings GROUP BY status")->fetchAll();

    json_response([
        'ok' => true,
        'stats' => [
            'users'             => $totalUsers,
            'places'            => $totalPlaces,
            'businesses'        => $totalBusinesses,
            'bookings'          => $totalBookings,
            'reviews'           => $totalReviews,
            'revenue'           => $totalRevenue,
            'avg_rating'        => $avgRating,
            'unread_messages'   => $unreadMsgs,
            'business_by_cat'   => $byCategory,
            'bookings_by_status'=> $byStatus,
        ],
    ]);
}

if ($action === 'users' && $method === 'GET') {
    $stmt = $pdo->query('SELECT id, name, email, phone, role, city, avatar_initials, status, created_at FROM users ORDER BY created_at DESC');
    json_response(['ok' => true, 'users' => $stmt->fetchAll()]);
}

if ($action === 'users' && $method === 'PUT') {
    $d = read_json_body();
    $id = (int)($d['id'] ?? 0);
    if ($id <= 0) {
        json_response(['ok' => false, 'error' => 'Valid user ID required.'], 422);
    }
    $status = in_array($d['status'] ?? '', ['active', 'blocked'], true) ? $d['status'] : null;
    $role = in_array($d['role'] ?? '', ['user', 'admin'], true) ? $d['role'] : null;
    if ($status !== null) {
        $pdo->prepare('UPDATE users SET status = ? WHERE id = ?')->execute([$status, $id]);
    }
    if ($role !== null) {
        $pdo->prepare('UPDATE users SET role = ? WHERE id = ?')->execute([$role, $id]);
    }
    json_response(['ok' => true, 'message' => 'User account updated.']);
}

if ($action === 'users' && $method === 'DELETE') {
    $id = (int)($_GET['id'] ?? (read_json_body()['id'] ?? 0));
    $admin = require_admin();
    if ($id <= 0 || $id === (int)$admin['id']) {
        json_response(['ok' => false, 'error' => 'Cannot delete this account.'], 422);
    }
    $pdo->prepare('DELETE FROM users WHERE id = ?')->execute([$id]);
    json_response(['ok' => true, 'message' => 'User deleted successfully.']);
}

json_response(['ok' => false, 'error' => 'Invalid admin action.'], 404);

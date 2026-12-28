<?php
declare(strict_types=1);

require_once __DIR__ . '/helpers.php';

$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';
$pdo = get_db();

if ($method === 'GET') {
    $targetType = $_GET['target_type'] ?? '';
    $targetId = (int)($_GET['target_id'] ?? 0);
    $mine = !empty($_GET['mine']);

    if ($mine) {
        $user = require_auth();
        $stmt = $pdo->prepare('SELECT r.*, u.name AS author_name, u.avatar_initials FROM reviews r JOIN users u ON u.id = r.user_id WHERE r.user_id = ? ORDER BY r.created_at DESC');
        $stmt->execute([(int)$user['id']]);
        json_response(['ok' => true, 'reviews' => $stmt->fetchAll()]);
    }

    if ($targetType && $targetId > 0) {
        $stmt = $pdo->prepare("SELECT r.*, u.name AS author_name, u.avatar_initials, u.city AS author_city FROM reviews r JOIN users u ON u.id = r.user_id WHERE r.target_type = ? AND r.target_id = ? AND r.status = 'published' ORDER BY r.created_at DESC");
        $stmt->execute([$targetType, $targetId]);
        json_response(['ok' => true, 'reviews' => $stmt->fetchAll()]);
    }

    // All reviews (for admin or testimonials)
    $limit = min(50, max(1, (int)($_GET['limit'] ?? 30)));
    $stmt = $pdo->prepare("SELECT r.*, u.name AS author_name, u.avatar_initials, u.city AS author_city FROM reviews r JOIN users u ON u.id = r.user_id ORDER BY r.created_at DESC LIMIT ?");
    $stmt->bindValue(1, $limit, PDO::PARAM_INT);
    $stmt->execute();
    json_response(['ok' => true, 'reviews' => $stmt->fetchAll()]);
}

if ($method === 'POST') {
    $user = require_auth();
    $d = read_json_body();
    $targetType = ($d['target_type'] ?? '') === 'place' ? 'place' : 'business';
    $targetId = (int)($d['target_id'] ?? 0);
    $rating = (int)($d['rating'] ?? 0);
    $title = trim((string)($d['title'] ?? ''));
    $comment = trim((string)($d['comment'] ?? ''));

    if ($targetId <= 0 || $rating < 1 || $rating > 5 || strlen($comment) < 5) {
        json_response(['ok' => false, 'error' => 'Please choose a rating (1-5) and write a review (at least 5 characters).'], 422);
    }

    $table = $targetType === 'place' ? 'places' : 'businesses';
    $chk = $pdo->prepare("SELECT name FROM {$table} WHERE id = ? LIMIT 1");
    $chk->execute([$targetId]);
    $item = $chk->fetch();
    if (!$item) {
        json_response(['ok' => false, 'error' => 'Target listing not found.'], 404);
    }

    $ins = $pdo->prepare('INSERT INTO reviews (user_id, target_type, target_id, target_name, rating, title, comment, status) VALUES (?, ?, ?, ?, ?, ?, ?, "published")');
    $ins->execute([(int)$user['id'], $targetType, $targetId, $item['name'], $rating, $title, $comment]);
    recalculate_rating($pdo, $targetType, $targetId);

    $id = (int)$pdo->lastInsertId();
    $get = $pdo->prepare('SELECT r.*, u.name AS author_name, u.avatar_initials, u.city AS author_city FROM reviews r JOIN users u ON u.id = r.user_id WHERE r.id = ?');
    $get->execute([$id]);
    json_response(['ok' => true, 'review' => $get->fetch(), 'message' => 'Thank you for sharing your review!'], 201);
}

if ($method === 'DELETE') {
    $user = require_auth();
    $id = (int)($_GET['id'] ?? (read_json_body()['id'] ?? 0));
    if ($id <= 0) {
        json_response(['ok' => false, 'error' => 'Review ID required.'], 422);
    }
    $stmt = $pdo->prepare('SELECT * FROM reviews WHERE id = ? LIMIT 1');
    $stmt->execute([$id]);
    $rev = $stmt->fetch();
    if (!$rev) {
        json_response(['ok' => false, 'error' => 'Review not found.'], 404);
    }
    if ($user['role'] !== 'admin' && (int)$rev['user_id'] !== (int)$user['id']) {
        json_response(['ok' => false, 'error' => 'Not authorized to delete this review.'], 403);
    }
    $pdo->prepare('DELETE FROM reviews WHERE id = ?')->execute([$id]);
    recalculate_rating($pdo, $rev['target_type'], (int)$rev['target_id']);
    json_response(['ok' => true, 'message' => 'Review deleted.']);
}

json_response(['ok' => false, 'error' => 'Method not allowed.'], 405);

<?php
declare(strict_types=1);

require_once __DIR__ . '/helpers.php';

$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';
$pdo = get_db();

if ($method === 'GET') {
    require_admin();
    $stmt = $pdo->query('SELECT * FROM contact_messages ORDER BY created_at DESC');
    json_response(['ok' => true, 'messages' => $stmt->fetchAll()]);
}

if ($method === 'POST') {
    $d = read_json_body();
    $name = trim((string)($d['name'] ?? ''));
    $email = trim((string)($d['email'] ?? ''));
    $phone = trim((string)($d['phone'] ?? ''));
    $subject = trim((string)($d['subject'] ?? ''));
    $message = trim((string)($d['message'] ?? ''));

    if (strlen($name) < 2 || !filter_var($email, FILTER_VALIDATE_EMAIL) || strlen($subject) < 3 || strlen($message) < 10) {
        json_response(['ok' => false, 'error' => 'Please complete all required fields accurately (message min 10 chars).'], 422);
    }

    $ins = $pdo->prepare('INSERT INTO contact_messages (name, email, phone, subject, message, status) VALUES (?, ?, ?, ?, ?, "new")');
    $ins->execute([$name, $email, $phone, $subject, $message]);
    json_response(['ok' => true, 'message' => 'Thank you for contacting us! Our tourism desk will reply within 24 hours.'], 201);
}

if ($method === 'PUT') {
    require_admin();
    $d = read_json_body();
    $id = (int)($d['id'] ?? 0);
    $status = in_array($d['status'] ?? '', ['new', 'read', 'replied'], true) ? $d['status'] : 'read';
    $pdo->prepare('UPDATE contact_messages SET status = ? WHERE id = ?')->execute([$status, $id]);
    json_response(['ok' => true, 'message' => 'Message marked as ' . $status . '.']);
}

json_response(['ok' => false, 'error' => 'Method not allowed.'], 405);

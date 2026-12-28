<?php
declare(strict_types=1);

require_once __DIR__ . '/helpers.php';

$action = $_GET['action'] ?? '';
$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';
$pdo = get_db();

if ($action === 'health') {
    json_response(['ok' => true, 'mode' => 'mysql', 'database' => DB_NAME]);
}

if ($action === 'me' && $method === 'GET') {
    json_response(['ok' => true, 'user' => current_user()]);
}

if ($action === 'register' && $method === 'POST') {
    $data = read_json_body();
    $name = trim((string)($data['name'] ?? ''));
    $email = strtolower(trim((string)($data['email'] ?? '')));
    $phone = trim((string)($data['phone'] ?? ''));
    $password = (string)($data['password'] ?? '');
    $city = trim((string)($data['city'] ?? ''));

    if (strlen($name) < 2) {
        json_response(['ok' => false, 'error' => 'Please enter your full name (minimum 2 characters).'], 422);
    }
    if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
        json_response(['ok' => false, 'error' => 'Please enter a valid email address.'], 422);
    }
    if (strlen(preg_replace('/\D/', '', $phone) ?: '') < 8) {
        json_response(['ok' => false, 'error' => 'Please enter a valid phone number.'], 422);
    }
    if (strlen($password) < 6) {
        json_response(['ok' => false, 'error' => 'Password must be at least 6 characters long.'], 422);
    }

    $chk = $pdo->prepare('SELECT id FROM users WHERE email = ? LIMIT 1');
    $chk->execute([$email]);
    if ($chk->fetch()) {
        json_response(['ok' => false, 'error' => 'An account with this email already exists.'], 409);
    }

    $hash = password_hash($password, PASSWORD_DEFAULT);
    $initials = make_initials($name);
    $ins = $pdo->prepare('INSERT INTO users (name, email, phone, password_hash, role, city, avatar_initials) VALUES (?, ?, ?, ?, "user", ?, ?)');
    $ins->execute([$name, $email, $phone, $hash, $city, $initials]);
    $userId = (int)$pdo->lastInsertId();

    session_regenerate_id(true);
    $_SESSION['user_id'] = $userId;

    json_response([
        'ok'   => true,
        'user' => current_user(),
        'message' => 'Account created successfully! Welcome aboard.',
    ], 201);
}

if ($action === 'login' && $method === 'POST') {
    $data = read_json_body();
    $email = strtolower(trim((string)($data['email'] ?? '')));
    $password = (string)($data['password'] ?? '');
    $roleHint = (string)($data['role'] ?? '');

    if (!filter_var($email, FILTER_VALIDATE_EMAIL) || $password === '') {
        json_response(['ok' => false, 'error' => 'Email and password are required.'], 422);
    }

    $stmt = $pdo->prepare('SELECT * FROM users WHERE email = ? LIMIT 1');
    $stmt->execute([$email]);
    $user = $stmt->fetch();

    if (!$user || !password_verify($password, $user['password_hash'])) {
        json_response(['ok' => false, 'error' => 'Invalid email or password.'], 401);
    }
    if ($user['status'] !== 'active') {
        json_response(['ok' => false, 'error' => 'This account has been suspended. Please contact support.'], 403);
    }
    if ($roleHint === 'admin' && $user['role'] !== 'admin') {
        json_response(['ok' => false, 'error' => 'This account does not have administrator privileges.'], 403);
    }

    session_regenerate_id(true);
    $_SESSION['user_id'] = (int)$user['id'];
    unset($user['password_hash']);

    json_response(['ok' => true, 'user' => $user, 'message' => 'Signed in successfully!']);
}

if ($action === 'logout' && $method === 'POST') {
    $_SESSION = [];
    if (ini_get('session.use_cookies')) {
        $params = session_get_cookie_params();
        setcookie(session_name(), '', time() - 42000, $params['path'], $params['domain'], $params['secure'], $params['httponly']);
    }
    session_destroy();
    json_response(['ok' => true, 'message' => 'You have been signed out.']);
}

if ($action === 'profile' && ($method === 'PUT' || $method === 'POST')) {
    $user = require_auth();
    $data = read_json_body();
    $name = trim((string)($data['name'] ?? $user['name']));
    $phone = trim((string)($data['phone'] ?? $user['phone']));
    $city = trim((string)($data['city'] ?? $user['city']));
    $bio = trim((string)($data['bio'] ?? $user['bio']));

    if (strlen($name) < 2) {
        json_response(['ok' => false, 'error' => 'Name must be at least 2 characters.'], 422);
    }

    $upd = $pdo->prepare('UPDATE users SET name = ?, phone = ?, city = ?, bio = ?, avatar_initials = ? WHERE id = ?');
    $upd->execute([$name, $phone, $city, $bio, make_initials($name), (int)$user['id']]);

    if (!empty($data['new_password'])) {
        if (strlen((string)$data['new_password']) < 6) {
            json_response(['ok' => false, 'error' => 'New password must be at least 6 characters.'], 422);
        }
        $pwd = $pdo->prepare('UPDATE users SET password_hash = ? WHERE id = ?');
        $pwd->execute([password_hash((string)$data['new_password'], PASSWORD_DEFAULT), (int)$user['id']]);
    }

    json_response(['ok' => true, 'user' => current_user(), 'message' => 'Profile updated successfully!']);
}

json_response(['ok' => false, 'error' => 'Invalid auth action.'], 404);

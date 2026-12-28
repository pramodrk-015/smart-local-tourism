<?php
// ============================================================
// Smart Local Tourism Business Portal - Backend Configuration
// Edit database credentials below to match your MySQL / XAMPP setup.
// ============================================================

declare(strict_types=1);

define('DB_HOST', getenv('STBP_DB_HOST') ?: '127.0.0.1');
define('DB_PORT', getenv('STBP_DB_PORT') ?: '3306');
define('DB_NAME', getenv('STBP_DB_NAME') ?: 'smart_tourism_portal');
define('DB_USER', getenv('STBP_DB_USER') ?: 'root');
define('DB_PASS', getenv('STBP_DB_PASS') ?: '');

if (session_status() === PHP_SESSION_NONE) {
    ini_set('session.cookie_httponly', '1');
    ini_set('session.use_strict_mode', '1');
    session_name('stbp_session');
    session_start();
}

header('Content-Type: application/json; charset=utf-8');
header('X-Content-Type-Options: nosniff');
header('X-Frame-Options: SAMEORIGIN');

function get_db(): PDO
{
    static $pdo = null;
    if ($pdo instanceof PDO) {
        return $pdo;
    }

    $dsn = sprintf('mysql:host=%s;port=%s;dbname=%s;charset=utf8mb4', DB_HOST, DB_PORT, DB_NAME);
    $options = [
        PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
        PDO::ATTR_EMULATE_PREPARES   => false,
    ];

    try {
        $pdo = new PDO($dsn, DB_USER, DB_PASS, $options);
    } catch (PDOException $e) {
        http_response_code(503);
        echo json_encode([
            'ok'    => false,
            'error' => 'Database connection unavailable. Please import database/schema.sql and database/seed.sql into MySQL and verify api/config.php credentials.',
        ]);
        exit;
    }
    return $pdo;
}

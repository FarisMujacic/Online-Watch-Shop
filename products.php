<?php
// api/products.php
require __DIR__ . '/../config.php';

// ---- HEADERS: hard no-cache + sigurnost ----
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store, no-cache, must-revalidate, max-age=0');
header('Pragma: no-cache');
header('Expires: 0');
header('Surrogate-Control: no-store');           // za neke CDN-ove
header('X-Content-Type-Options: nosniff');       // sigurnije parsiranje
header('Cross-Origin-Resource-Policy: same-origin'); // spreci tude sajtove da čitaju ako embedaju

// Dozvoli samo GET/HEAD
$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';
if ($method !== 'GET' && $method !== 'HEAD') {
  http_response_code(405);
  header('Allow: GET, HEAD');
  echo '[]';
  exit;
}

// Lokacija JSON-a (ako nije postavljena u config.php)
if (!defined('DATA_FILE')) {
  define('DATA_FILE', __DIR__ . '/../data/products.json');
}

// Ako neko trayi HEAD — vrati samo headere
if ($method === 'HEAD') {
  http_response_code(200);
  exit;
}

// ---- Ucitaj JSON ----
$raw = @file_get_contents(DATA_FILE);

// Prazno ili nedostupno -> []
if ($raw === false || $raw === '') {
  echo '[]';
  exit;
}

// Validiraj JSON i vrati “ocistenu” verziju
$data = json_decode($raw, true);
if (json_last_error() !== JSON_ERROR_NONE || !is_array($data)) {
  echo '[]';
  exit;
}

// Po zelji: ovdje možeš filtrirati/presloyiti polja prije outputa
echo json_encode($data, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);

<?php
const ADMIN_USER = x;
const ADMIN_PASS_HASH = x

const DATA_DIR        = __DIR__ . '/data';
const DATA_FILE       = __DIR__ . '/data/products.json';
const UPLOAD_DIR      = __DIR__ . '/uploads/';
const BASE_UPLOAD_URL = '/uploads/';

if (!is_dir(DATA_DIR))   @mkdir(DATA_DIR, 0755, true);
if (!is_dir(UPLOAD_DIR)) @mkdir(UPLOAD_DIR, 0755, true);
if (!file_exists(DATA_FILE)) file_put_contents(DATA_FILE, json_encode([], JSON_PRETTY_PRINT|JSON_UNESCAPED_UNICODE));

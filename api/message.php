<?php
declare(strict_types=1);
require __DIR__ . '/mail.php';

$d = input();
$name = line($d, 'name', 80);
$email = filter_var(line($d, 'email', 120), FILTER_VALIDATE_EMAIL);
if (!$email) answer(422, false, 'Check the field: email');
$text = is_string($d['message'] ?? null) ? trim($d['message']) : '';
if (strlen($text) < 10 || strlen($text) > 8000) answer(422, false, 'Check the field: message');
send("Message from $name", "From: $name <$email>\n\n$text", $email);

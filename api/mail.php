<?php
// Shared by book.php and message.php. Settings come from api/config.php, which is never uploaded to GitHub.
declare(strict_types=1);

function answer(int $code, bool $sent, string $error = ''): never {
    http_response_code($code);
    header('Content-Type: application/json');
    header('X-Content-Type-Options: nosniff');
    echo json_encode($error === '' ? ['sent' => $sent] : ['sent' => $sent, 'error' => $error]);
    exit;
}

function input(): array {
    if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') answer(405, false, 'Use POST');
    // JSON only, so a form on another website can't post here.
    if (!str_starts_with($_SERVER['CONTENT_TYPE'] ?? '', 'application/json')) answer(415, false, 'Send JSON');
    $raw = file_get_contents('php://input', false, null, 0, 10001);
    if (strlen($raw) > 10000) answer(413, false, 'Too long');
    $data = json_decode($raw, true);
    if (!is_array($data)) answer(400, false, 'Bad JSON');
    if (!empty($data['website'])) answer(200, true); // a hidden field that only robots fill in
    return $data;
}

// One line of plain text: no line breaks, so nothing can be added to the email's headers.
function line(array $d, string $key, int $max): string {
    $v = $d[$key] ?? '';
    $v = is_scalar($v) ? trim(preg_replace('/[\x00-\x1F\x7F]+/', ' ', (string) $v) ?? '') : '';
    if ($v === '' || strlen($v) > $max) answer(422, false, "Check the field: $key");
    return $v;
}

// At most five emails per visitor in ten minutes.
function slow_down(): void {
    $file = sys_get_temp_dir() . '/your-taxi-' . hash('sha256', $_SERVER['REMOTE_ADDR'] ?? '') . '.json';
    $fh = fopen($file, 'c+'); if (!$fh) return;
    flock($fh, LOCK_EX);
    $times = array_filter(json_decode(stream_get_contents($fh) ?: '[]', true) ?: [], fn($t) => $t > time() - 600);
    $full = count($times) >= 5; if (!$full) $times[] = time();
    ftruncate($fh, 0); rewind($fh); fwrite($fh, json_encode(array_values($times))); fclose($fh);
    if ($full) answer(429, false, 'Too many messages. Try again in ten minutes.');
}

function send(string $subject, string $body, ?string $replyTo = null): never {
    $file = __DIR__ . '/config.php';
    if (!is_file($file)) answer(503, false, 'Email is not set up');
    $c = require $file;
    slow_down();
    $headers = ['From' => $c['from'], 'Content-Type' => 'text/plain; charset=UTF-8'];
    if ($replyTo) $headers['Reply-To'] = $replyTo;
    $ok = @mail($c['to'], '=?UTF-8?B?' . base64_encode($subject) . '?=', $body, $headers);
    answer($ok ? 200 : 502, $ok, $ok ? '' : 'The mail server refused it');
}

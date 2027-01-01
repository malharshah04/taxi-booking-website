<?php
declare(strict_types=1);
require __DIR__ . '/mail.php';

$d = input();
$phone = line($d, 'phone', 16);
if (!preg_match('/^[0-9+ \-]{8,16}$/', $phone)) answer(422, false, 'Check the field: phone');
$when = DateTime::createFromFormat('Y-m-d H:i', line($d, 'date', 10) . ' ' . line($d, 'time', 5));
if (!$when) answer(422, false, 'Check the date and time');

$from = line($d, 'from', 40); $to = line($d, 'to', 40);
send("Taxi from $from to $to", implode("\n", [
    'Name: ' . line($d, 'name', 80), "Phone: $phone", "From: $from", "To: $to",
    'When: ' . $when->format('j F Y, g:i a'), 'Car: ' . line($d, 'carName', 20),
    'Adults: ' . line($d, 'adults', 2), 'Children: ' . line($d, 'children', 2),
    'Distance: ' . line($d, 'km', 6) . ' km', 'Fare shown to the visitor: Rs ' . line($d, 'fare', 7),
]));

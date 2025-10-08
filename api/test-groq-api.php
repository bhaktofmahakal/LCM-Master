<?php
/**
 * Test Groq API Connection
 */

require_once 'config.php';

// Load config
Config::load();
$apiKey = Config::get('GROQ_API_KEY');
$model = Config::get('GROQ_MODEL');

echo "Testing Groq API...\n";
echo "API Key: " . substr($apiKey, 0, 10) . "...\n";
echo "Model: $model\n\n";

// Test API call
$url = 'https://api.groq.com/openai/v1/chat/completions';

$data = [
    'model' => $model,
    'messages' => [
        [
            'role' => 'user',
            'content' => 'What is the LCM of 8 and 10?'
        ]
    ],
    'temperature' => 0.7,
    'max_tokens' => 1024
];

$headers = [
    'Content-Type: application/json',
    'Authorization: Bearer ' . $apiKey
];

$ch = curl_init();
curl_setopt($ch, CURLOPT_URL, $url);
curl_setopt($ch, CURLOPT_POST, true);
curl_setopt($ch, CURLOPT_POSTFIELDS, json_encode($data));
curl_setopt($ch, CURLOPT_HTTPHEADER, $headers);
curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
curl_setopt($ch, CURLOPT_TIMEOUT, 30);

$response = curl_exec($ch);
$httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);

if (curl_errno($ch)) {
    echo "Curl Error: " . curl_error($ch) . "\n";
} else {
    echo "HTTP Code: $httpCode\n";
    echo "Response: \n";
    print_r(json_decode($response, true));
}

curl_close($ch);
?>
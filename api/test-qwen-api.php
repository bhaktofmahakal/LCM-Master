<?php
/**
 * Test Qwen Model API
 */

require_once 'config.php';
Config::load();

$groqApiKey = Config::get('GROQ_API_KEY');
$model = Config::get('GROQ_MODEL');

echo "Testing Qwen Model API...\n";
echo "Model: $model\n";
echo "API Key: " . substr($groqApiKey, 0, 10) . "...\n\n";

$url = 'https://api.groq.com/openai/v1/chat/completions';

$data = [
    'model' => $model,
    'messages' => [
        [
            'role' => 'user',
            'content' => 'What is the LCM of 8 and 10? Give me step-by-step calculation.'
        ]
    ],
    'temperature' => 0.7,
    'max_tokens' => 1024
];

$headers = [
    'Content-Type: application/json',
    'Authorization: Bearer ' . $groqApiKey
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

echo "HTTP Status Code: $httpCode\n";

if (curl_errno($ch)) {
    echo "Curl Error: " . curl_error($ch) . "\n";
} else {
    echo "Response: " . $response . "\n";
    
    $decoded = json_decode($response, true);
    if ($decoded && isset($decoded['choices'][0]['message']['content'])) {
        echo "\nAI Response:\n";
        echo $decoded['choices'][0]['message']['content'] . "\n";
    }
}

curl_close($ch);
?>
<?php
/**
 * Public API Bridge for Game API
 * Bridges requests to the main API in the api directory
 */

// Set working directory to project root
chdir(__DIR__ . '/../..');

// Include the main game API
require_once 'api/game-api.php';

// Create and handle the API request
try {
    $api = new GameAPI();
    $api->handleRequest();
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode([
        'success' => false,
        'error' => $e->getMessage()
    ]);
}
?>
<?php
/**
 * Public API Bridge for LCM Master Pro
 * Bridges requests to the main API in the api directory
 */

// Start output buffering to prevent duplicate output
ob_start();

// Set working directory to project root
chdir(__DIR__ . '/..');

// Include the main API
require_once 'api/game-api.php';

// Clean any unwanted output
ob_clean();

// Create and handle the API request
try {
    $api = new GameAPI();
    $api->handleRequest();
} catch (Exception $e) {
    ob_clean();
    http_response_code(500);
    echo json_encode([
        'success' => false,
        'error' => 'Internal server error: ' . $e->getMessage(),
        'timestamp' => date('c')
    ]);
}

// End output buffering
ob_end_flush();
?>
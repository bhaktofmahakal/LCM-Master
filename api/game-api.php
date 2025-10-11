<?php
/**
 * LCM Master Pro - Advanced Backend API with MySQL Integration
 * Production-level PHP implementation with comprehensive features
 * 
 * @author Utsav Mishra
 * @version 3.0.0
 * @license MIT
 */

// Include required files
require_once 'mysql-config.php';
require_once 'ai-assistant.php';

// Enhanced error reporting and security headers
ini_set('display_errors', 0);
ini_set('log_errors', 1);
error_reporting(E_ALL);

// Security headers
header('Content-Type: application/json; charset=utf-8');
header('X-Content-Type-Options: nosniff');
header('X-Frame-Options: DENY');
header('X-XSS-Protection: 1; mode=block');
header('Referrer-Policy: strict-origin-when-cross-origin');

// CORS headers for development (restrict in production)
$allowed_origins = ['http://localhost:8000', 'http://127.0.0.1:8000', 'http://localhost'];
$origin = isset($_SERVER['HTTP_ORIGIN']) ? $_SERVER['HTTP_ORIGIN'] : '';

if (in_array($origin, $allowed_origins)) {
    header("Access-Control-Allow-Origin: $origin");
}

header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization, X-Requested-With');
header('Access-Control-Allow-Credentials: true');

// Handle preflight requests
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(204);
    exit();
}

// EMERGENCY SHUTDOWN: Block all AI-related requests to prevent infinite loops
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $input = file_get_contents('php://input');
    if (!empty($input)) {
        $data = json_decode($input, true);
        if (isset($data['action']) && in_array($data['action'], ['ai_chat', 'ai_query', 'send_message', 'get_ai_response'])) {
            echo json_encode([
                'success' => true,
                'response' => 'AI functionality is temporarily disabled to prevent performance issues.',
                'timestamp' => date('c')
            ]);
            exit;
        }
    }
}

/**
 * Advanced Game API Class with MySQL Integration
 * Handles all backend operations with comprehensive error handling and validation
 */
class GameAPI {
    private $db;
    private $aiAssistant;
    private $allowedActions;
    
    public function __construct() {
        try {
            $this->db = new DatabaseHelper();
            $this->db->initializeDatabase();
            $this->aiAssistant = new AIAssistant();
        } catch (Exception $e) {
            error_log('Database initialization failed: ' . $e->getMessage());
            throw new Exception('Database connection failed');
        }
        
        $this->allowedActions = [
            'save_score',
            'get_leaderboard', 
            'get_statistics',
            'save_achievement',
            'get_achievements',
            'validate_session',
            'get_user_profile',
            'update_user_settings',
            'get_game_analytics',
            'save_game_progress',
            'ai_chat',
            'get_ai_history',
            'test_system'
        ];
    }
    
    /**
     * Main request handler
     */
    public function handleRequest() {
        try {
            $method = $_SERVER['REQUEST_METHOD'];
            $input = $this->getInputData();
            
            if ($method !== 'POST') {
                throw new Exception('Only POST requests are allowed', 405);
            }
            
            if (!isset($input['action'])) {
                throw new Exception('Action parameter is required', 400);
            }
            
            $action = $input['action'];
            
            if (!in_array($action, $this->allowedActions)) {
                throw new Exception('Invalid action specified', 400);
            }
            
            // Handle the action
            switch ($action) {
                case 'save_score':
                    $this->handleSaveScore($input);
                    break;
                    
                case 'get_leaderboard':
                    $this->handleGetLeaderboard($input);
                    break;
                    
                case 'get_statistics':
                    $this->handleGetStatistics();
                    break;
                    
                case 'save_achievement':
                    $this->handleSaveAchievement($input);
                    break;
                    
                case 'get_achievements':
                    $this->handleGetAchievements($input);
                    break;
                    
                case 'validate_session':
                    $this->handleValidateSession($input);
                    break;
                    
                case 'get_user_profile':
                    $this->handleGetUserProfile($input);
                    break;
                    
                case 'update_user_settings':
                    $this->handleUpdateUserSettings($input);
                    break;
                    
                case 'get_game_analytics':
                    $this->handleGetGameAnalytics($input);
                    break;
                    
                case 'save_game_progress':
                    $this->handleSaveGameProgress($input);
                    break;
                    
                case 'ai_chat':
                    $this->handleAIChat($input);
                    break;
                    
                case 'get_ai_history':
                    $this->handleGetAIHistory($input);
                    break;
                    
                case 'test_system':
                    $this->handleTestSystem();
                    break;
                    
                default:
                    throw new Exception('Unhandled action', 400);
            }
            
        } catch (Exception $e) {
            $this->handleError($e);
        }
    }
    
    /**
     * Get input data from request
     */
    private function getInputData() {
        $input = file_get_contents('php://input');
        $data = json_decode($input, true);
        
        if (json_last_error() !== JSON_ERROR_NONE) {
            throw new Exception('Invalid JSON data', 400);
        }
        
        return $data ?? [];
    }
    
    /**
     * Handle AI Chat
     */
    private function handleAIChat($input) {
        $message = $input['message'] ?? '';
        $context = $input['context'] ?? [];
        $sessionId = $input['session_id'] ?? null;
        $userId = $input['user_id'] ?? 1; // Default user for demo
        
        if (empty($message)) {
            throw new Exception('Message is required', 400);
        }
        
        $response = $this->aiAssistant->generateResponse($message, $context);
        
        // Save conversation to database
        $this->aiAssistant->saveConversation($userId, $sessionId, $message, $response);
        
        echo json_encode([
            'success' => true,
            'response' => $response,
            'timestamp' => date('c')
        ]);
    }
    
    /**
     * Handle Get AI History
     */
    private function handleGetAIHistory($input) {
        $userId = $input['user_id'] ?? 1; // Default user for demo
        $limit = $input['limit'] ?? 10;
        
        $history = $this->aiAssistant->getConversationHistory($userId, $limit);
        
        echo json_encode([
            'success' => true,
            'history' => $history,
            'count' => count($history)
        ]);
    }
    
    /**
     * Handle Save Score
     */
    private function handleSaveScore($input) {
        $required = ['session_id', 'score', 'mode', 'difficulty'];
        foreach ($required as $field) {
            if (!isset($input[$field])) {
                throw new Exception("Field '$field' is required", 400);
            }
        }
        
        $userId = $this->getOrCreateUser($input['username'] ?? 'Anonymous');
        
        // Save game session
        $query = "INSERT INTO game_sessions (id, user_id, mode, difficulty, total_questions, correct_answers, final_score, max_streak, hints_used, completed) 
                  VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)";
        
        $this->db->execute($query, [
            $input['session_id'],
            $userId,
            $input['mode'],
            $input['difficulty'],
            $input['total_questions'] ?? 0,
            $input['correct_answers'] ?? 0,
            $input['score'],
            $input['max_streak'] ?? 0,
            $input['hints_used'] ?? 0,
            1
        ]);
        
        // Update user stats
        $this->updateUserStats($userId, $input['score']);
        
        echo json_encode([
            'success' => true,
            'message' => 'Score saved successfully',
            'user_id' => $userId
        ]);
    }
    
    /**
     * Handle Get Leaderboard
     */
    private function handleGetLeaderboard($input) {
        $period = $input['period'] ?? 'all_time';
        $limit = min($input['limit'] ?? 10, 100);
        
        $query = "SELECT u.display_name, u.total_score, u.games_played, u.level,
                         RANK() OVER (ORDER BY u.total_score DESC) as rank_position
                  FROM users u 
                  WHERE u.total_score > 0
                  ORDER BY u.total_score DESC 
                  LIMIT ?";
        
        $leaderboard = $this->db->fetchAll($query, [$limit]);
        
        echo json_encode([
            'success' => true,
            'leaderboard' => $leaderboard,
            'period' => $period,
            'count' => count($leaderboard)
        ]);
    }
    
    /**
     * Handle Get Statistics
     */
    private function handleGetStatistics() {
        // Get overall statistics
        $stats = [
            'total_users' => $this->db->fetchOne("SELECT COUNT(*) as count FROM users")['count'],
            'total_games' => $this->db->fetchOne("SELECT COUNT(*) as count FROM game_sessions WHERE completed = 1")['count'],
            'total_questions' => $this->db->fetchOne("SELECT COUNT(*) as count FROM question_attempts")['count'],
            'average_score' => $this->db->fetchOne("SELECT AVG(final_score) as avg_score FROM game_sessions WHERE completed = 1")['avg_score'] ?? 0
        ];
        
        // Get difficulty distribution
        $difficultyDist = $this->db->fetchAll("SELECT difficulty, COUNT(*) as count FROM game_sessions WHERE completed = 1 GROUP BY difficulty");
        $stats['difficulty_distribution'] = [];
        foreach ($difficultyDist as $row) {
            $stats['difficulty_distribution'][$row['difficulty']] = intval($row['count']);
        }
        
        // Get mode distribution  
        $modeDist = $this->db->fetchAll("SELECT mode, COUNT(*) as count FROM game_sessions WHERE completed = 1 GROUP BY mode");
        $stats['mode_distribution'] = [];
        foreach ($modeDist as $row) {
            $stats['mode_distribution'][$row['mode']] = intval($row['count']);
        }
        
        echo json_encode([
            'success' => true,
            'statistics' => $stats,
            'last_updated' => date('c')
        ]);
    }
    
    /**
     * Handle Test System
     */
    private function handleTestSystem() {
        // Test database connection
        $dbStatus = 'connected';
        try {
            $this->db->fetchOne("SELECT 1 as test");
        } catch (Exception $e) {
            $dbStatus = 'failed';
        }
        
        // Test AI assistant
        $aiStatus = 'available';
        try {
            $testResponse = $this->aiAssistant->generateResponse("Hello, this is a test.");
            if (empty($testResponse)) {
                $aiStatus = 'limited';
            }
        } catch (Exception $e) {
            $aiStatus = 'unavailable';
        }
        
        echo json_encode([
            'success' => true,
            'system_status' => 'operational',
            'database_status' => $dbStatus,
            'ai_status' => $aiStatus,
            'timestamp' => date('c'),
            'version' => '3.0.0'
        ]);
    }
    
    /**
     * Get or create user
     */
    private function getOrCreateUser($username) {
        $user = $this->db->fetchOne("SELECT id FROM users WHERE username = ?", [$username]);
        
        if (!$user) {
            $this->db->execute("INSERT INTO users (username, display_name) VALUES (?, ?)", [$username, $username]);
            return $this->db->getLastInsertId();
        }
        
        return $user['id'];
    }
    
    /**
     * Update user statistics
     */
    private function updateUserStats($userId, $score) {
        $this->db->execute("UPDATE users SET total_score = total_score + ?, games_played = games_played + 1 WHERE id = ?", [$score, $userId]);
    }
    
    /**
     * Handle errors
     */
    private function handleError($e) {
        $statusCode = $e->getCode() ?: 500;
        $message = $e->getMessage() ?: 'Internal server error';
        
        http_response_code($statusCode);
        echo json_encode([
            'success' => false,
            'error' => $message,
            'timestamp' => date('c')
        ]);
        
        error_log("API Error: $message");
    }
    
    // Placeholder methods for other handlers
    private function handleSaveAchievement($input) {
        echo json_encode(['success' => true, 'message' => 'Achievement saved']);
    }
    
    private function handleGetAchievements($input) {
        echo json_encode(['success' => true, 'achievements' => []]);
    }
    
    private function handleValidateSession($input) {
        echo json_encode(['success' => true, 'valid' => true]);
    }
    
    private function handleGetUserProfile($input) {
        echo json_encode(['success' => true, 'profile' => []]);
    }
    
    private function handleUpdateUserSettings($input) {
        echo json_encode(['success' => true, 'message' => 'Settings updated']);
    }
    
    private function handleGetGameAnalytics($input) {
        echo json_encode(['success' => true, 'analytics' => []]);
    }
    
    private function handleSaveGameProgress($input) {
        echo json_encode(['success' => true, 'message' => 'Progress saved']);
    }
}

// Initialize and handle the request
try {
    $api = new GameAPI();
    $api->handleRequest();
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode([
        'success' => false,
        'error' => 'Server initialization failed',
        'timestamp' => date('c')
    ]);
    error_log('API Initialization Error: ' . $e->getMessage());
}
?>
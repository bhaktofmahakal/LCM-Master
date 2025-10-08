<?php
/**
 * AI Assistant Integration for LCM Master Pro
 * Uses Groq API for intelligent math assistance
 */

require_once 'mysql-config.php';
require_once 'config.php';

class AIAssistant {
    private $groqApiKey;
    private $model;
    private $db;
    
    public function __construct() {
        $aiConfig = Config::getAI();
        $this->groqApiKey = $aiConfig['api_key'];
        $this->model = $aiConfig['model'];
        $this->db = new DatabaseHelper();
        
        if (empty($this->groqApiKey) || $this->groqApiKey === 'your_groq_api_key_here') {
            throw new Exception('Groq API key not configured. Please set GROQ_API_KEY in .env file.');
        }
    }
    
    /**
     * Send message to Groq API
     */
    private function callGroqAPI($messages) {
        $url = 'https://api.groq.com/openai/v1/chat/completions';
        
        $data = [
            'model' => $this->model,
            'messages' => $messages,
            'temperature' => 0.7,
            'max_tokens' => 1024,
            'top_p' => 1,
            'stream' => false
        ];
        
        $headers = [
            'Content-Type: application/json',
            'Authorization: Bearer ' . $this->groqApiKey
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
            throw new Exception('Curl error: ' . curl_error($ch));
        }
        
        curl_close($ch);
        
        if ($httpCode !== 200) {
            throw new Exception('API request failed with status: ' . $httpCode);
        }
        
        return json_decode($response, true);
    }
    
    /**
     * Generate AI response for user question
     */
    public function generateResponse($userMessage, $context = []) {
        try {
            $systemPrompt = $this->getSystemPrompt($context);
            
            $messages = [
                [
                    'role' => 'system',
                    'content' => $systemPrompt
                ],
                [
                    'role' => 'user',
                    'content' => $userMessage
                ]
            ];
            
            $response = $this->callGroqAPI($messages);
            
            if (isset($response['choices'][0]['message']['content'])) {
                return $response['choices'][0]['message']['content'];
            } else {
                throw new Exception('Invalid API response format');
            }
            
        } catch (Exception $e) {
            error_log('AI Assistant Error: ' . $e->getMessage());
            return $this->getFallbackResponse($userMessage);
        }
    }
    
    /**
     * Get system prompt based on context
     */
    private function getSystemPrompt($context) {
        $basePrompt = "You are a friendly AI math tutor specializing in helping students aged 9-13 understand mathematical concepts, particularly LCM (Least Common Multiple). ";
        $basePrompt .= "Your responses should be encouraging, clear, and age-appropriate. ";
        $basePrompt .= "Always provide step-by-step explanations when solving problems. ";
        $basePrompt .= "Use simple language and include encouraging phrases. ";
        
        if (isset($context['current_question'])) {
            $basePrompt .= "\n\nCurrent Question Context:\n";
            $basePrompt .= "Student is working on finding LCM of {$context['current_question']['num1']} and {$context['current_question']['num2']}. ";
            $basePrompt .= "The correct answer is {$context['current_question']['lcm']}. ";
        }
        
        if (isset($context['difficulty'])) {
            $basePrompt .= "Current difficulty level: {$context['difficulty']}. ";
        }
        
        if (isset($context['user_progress'])) {
            $basePrompt .= "Student's progress: {$context['user_progress']['correct_answers']} correct out of {$context['user_progress']['total_attempts']} attempts. ";
        }
        
        $basePrompt .= "\n\nKey topics to help with:";
        $basePrompt .= "\n- What is LCM (Least Common Multiple)";
        $basePrompt .= "\n- How to find LCM using listing method";
        $basePrompt .= "\n- How to find LCM using prime factorization";
        $basePrompt .= "\n- How to find LCM using division method";
        $basePrompt .= "\n- Real-world applications of LCM";
        $basePrompt .= "\n- Common mistakes and how to avoid them";
        
        $basePrompt .= "\n\nAlways end your responses with an encouraging message and ask if they need more help!";
        
        return $basePrompt;
    }
    
    /**
     * Provide fallback response when API fails
     */
    private function getFallbackResponse($userMessage) {
        $message = strtolower($userMessage);
        
        if (strpos($message, 'what is lcm') !== false || strpos($message, 'define lcm') !== false) {
            return "LCM stands for Least Common Multiple!\n\n" .
                   "The LCM of two numbers is the smallest positive number that both numbers can divide into evenly.\n\n" .
                   "For example, the LCM of 4 and 6 is 12, because:\n" .
                   "• 4 × 3 = 12\n" .
                   "• 6 × 2 = 12\n\n" .
                   "12 is the smallest number that both 4 and 6 can divide into!\n\n" .
                   "Would you like me to explain how to find LCM step by step?";
        }
        
        if (strpos($message, 'how to find') !== false || strpos($message, 'calculate') !== false) {
            return "Great question! Here are three easy ways to find LCM:\n\n" .
                   "**Method 1: Listing Method**\n" .
                   "1. List the multiples of each number\n" .
                   "2. Find the smallest common multiple\n\n" .
                   "**Method 2: Prime Factorization**\n" .
                   "1. Break down each number into prime factors\n" .
                   "2. Take the highest power of each prime\n\n" .
                   "**Method 3: Division Method**\n" .
                   "1. Divide by prime numbers\n" .
                   "2. Multiply all the divisors\n\n" .
                   "Which method would you like me to explain in detail?";
        }
        
        if (strpos($message, 'example') !== false) {
            return "Sure! Let me show you an example:\n\n" .
                   "**Find LCM of 8 and 12:**\n\n" .
                   "Multiples of 8: 8, 16, **24**, 32, 40, 48...\n" .
                   "Multiples of 12: 12, **24**, 36, 48, 60...\n\n" .
                   "The first common multiple is 24!\n\n" .
                   "So LCM(8, 12) = 24\n\n" .
                   "Want to try another example? Just ask!";
        }
        
        if (strpos($message, 'tip') !== false || strpos($message, 'help') !== false) {
            return "Here are some helpful tips for finding LCM:\n\n" .
                   "✓ **Quick Tip**: If one number divides the other, the larger number is the LCM!\n" .
                   "✓ **Memory Trick**: LCM is always ≥ the larger number\n" .
                   "✓ **Check Your Work**: Your answer should be divisible by both numbers\n" .
                   "✓ **Start Small**: Begin with the larger number and check multiples\n\n" .
                   "Remember: Practice makes perfect! Keep going!\n\n" .
                   "Need help with the current question? Just ask!";
        }
        
        return "I'm here to help you with LCM!\n\n" .
               "I can help you with:\n" .
               "• Understanding what LCM means\n" .
               "• Learning different methods to find LCM\n" .
               "• Working through examples step-by-step\n" .
               "• Tips and tricks for faster calculation\n\n" .
               "What would you like to learn about?";
    }
    
    /**
     * Get specific help for current question
     */
    public function getQuestionHelp($num1, $num2, $userAnswer = null) {
        $context = [
            'current_question' => [
                'num1' => $num1,
                'num2' => $num2,
                'lcm' => $this->calculateLCM($num1, $num2)
            ]
        ];
        
        $message = "I need help finding the LCM of $num1 and $num2. Can you show me step-by-step?";
        
        if ($userAnswer !== null) {
            $message .= " I answered $userAnswer but I'm not sure if it's correct.";
        }
        
        return $this->generateResponse($message, $context);
    }
    
    /**
     * Calculate LCM using GCD method
     */
    private function calculateLCM($a, $b) {
        return ($a * $b) / $this->gcd($a, $b);
    }
    
    /**
     * Calculate GCD using Euclidean algorithm
     */
    private function gcd($a, $b) {
        while ($b != 0) {
            $temp = $b;
            $b = $a % $b;
            $a = $temp;
        }
        return $a;
    }
    
    /**
     * Save conversation to database
     */
    public function saveConversation($userId, $sessionId, $userMessage, $aiResponse, $messageType = 'general') {
        try {
            $query = "INSERT INTO ai_conversations (user_id, session_id, user_message, ai_response, message_type) VALUES (?, ?, ?, ?, ?)";
            $this->db->execute($query, [$userId, $sessionId, $userMessage, $aiResponse, $messageType]);
            return true;
        } catch (Exception $e) {
            error_log('Failed to save AI conversation: ' . $e->getMessage());
            return false;
        }
    }
    
    /**
     * Get conversation history for user
     */
    public function getConversationHistory($userId, $limit = 10) {
        try {
            $query = "SELECT user_message, ai_response, message_type, created_at 
                     FROM ai_conversations 
                     WHERE user_id = ? 
                     ORDER BY created_at DESC 
                     LIMIT ?";
            return $this->db->fetchAll($query, [$userId, $limit]);
        } catch (Exception $e) {
            error_log('Failed to get conversation history: ' . $e->getMessage());
            return [];
        }
    }
}
?>
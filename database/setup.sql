-- LCM Master Pro - MySQL Database Schema
-- Professional database structure for educational game

CREATE DATABASE IF NOT EXISTS lcm_master_pro;
USE lcm_master_pro;

-- Users table for player profiles
CREATE TABLE users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(50) UNIQUE NOT NULL,
    email VARCHAR(100) UNIQUE,
    display_name VARCHAR(100) NOT NULL,
    avatar_url VARCHAR(255),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    last_active TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    total_score BIGINT DEFAULT 0,
    games_played INT DEFAULT 0,
    level INT DEFAULT 1,
    xp BIGINT DEFAULT 0,
    INDEX idx_username (username),
    INDEX idx_email (email)
);

-- Game sessions table
CREATE TABLE game_sessions (
    id VARCHAR(36) PRIMARY KEY,
    user_id INT,
    mode ENUM('practice', 'challenge', 'tutorial') NOT NULL,
    difficulty ENUM('beginner', 'intermediate', 'advanced', 'expert') NOT NULL,
    start_time TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    end_time TIMESTAMP NULL,
    total_questions INT,
    correct_answers INT DEFAULT 0,
    final_score INT DEFAULT 0,
    max_streak INT DEFAULT 0,
    hints_used INT DEFAULT 0,
    average_time_per_question DECIMAL(10,3),
    completed BOOLEAN DEFAULT FALSE,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL,
    INDEX idx_user_id (user_id),
    INDEX idx_mode_difficulty (mode, difficulty),
    INDEX idx_start_time (start_time)
);

-- Individual question attempts
CREATE TABLE question_attempts (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    session_id VARCHAR(36),
    question_number INT,
    number1 INT NOT NULL,
    number2 INT NOT NULL,
    correct_answer INT NOT NULL,
    user_answer INT,
    is_correct BOOLEAN,
    time_taken DECIMAL(10,3),
    hints_used INT DEFAULT 0,
    attempt_time TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (session_id) REFERENCES game_sessions(id) ON DELETE CASCADE,
    INDEX idx_session_id (session_id),
    INDEX idx_attempt_time (attempt_time)
);

-- User achievements
CREATE TABLE user_achievements (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id INT,
    achievement_id VARCHAR(50) NOT NULL,
    achievement_name VARCHAR(100) NOT NULL,
    earned_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    UNIQUE KEY unique_user_achievement (user_id, achievement_id),
    INDEX idx_user_id (user_id),
    INDEX idx_earned_at (earned_at)
);

-- Leaderboards
CREATE TABLE leaderboards (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id INT,
    category ENUM('total_score', 'games_won', 'accuracy', 'speed') NOT NULL,
    period ENUM('daily', 'weekly', 'monthly', 'all_time') NOT NULL,
    score_value BIGINT NOT NULL,
    rank_position INT,
    period_start DATE NOT NULL,
    last_updated TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    UNIQUE KEY unique_user_category_period (user_id, category, period, period_start),
    INDEX idx_category_period_rank (category, period, rank_position),
    INDEX idx_period_start (period_start)
);

-- AI conversation history
CREATE TABLE ai_conversations (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id INT,
    session_id VARCHAR(36),
    user_message TEXT NOT NULL,
    ai_response TEXT NOT NULL,
    message_type ENUM('question', 'hint', 'explanation', 'general') DEFAULT 'general',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (session_id) REFERENCES game_sessions(id) ON DELETE SET NULL,
    INDEX idx_user_id (user_id),
    INDEX idx_session_id (session_id),
    INDEX idx_created_at (created_at)
);

-- Game statistics aggregated table
CREATE TABLE game_statistics (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    stat_date DATE NOT NULL,
    total_games INT DEFAULT 0,
    total_players INT DEFAULT 0,
    average_score DECIMAL(10,2) DEFAULT 0,
    average_accuracy DECIMAL(5,2) DEFAULT 0,
    most_popular_difficulty VARCHAR(20),
    most_popular_mode VARCHAR(20),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    UNIQUE KEY unique_stat_date (stat_date),
    INDEX idx_stat_date (stat_date)
);

-- Insert default admin user
INSERT INTO users (username, display_name, email, level, total_score) 
VALUES ('admin', 'Game Administrator', 'admin@lcmmaster.com', 10, 50000);

-- Insert sample users for testing
INSERT INTO users (username, display_name, total_score, games_played, level) VALUES
('emma_math', 'Emma', 3210, 25, 8),
('alex_student', 'Alex', 2890, 18, 7),
('sam_learner', 'Sam', 2650, 22, 6),
('maya_bright', 'Maya', 2450, 15, 6),
('josh_quick', 'Josh', 2200, 20, 5);

-- Create views for easy querying
CREATE VIEW user_stats AS
SELECT 
    u.id,
    u.username,
    u.display_name,
    u.total_score,
    u.games_played,
    u.level,
    COALESCE(AVG(qa.is_correct), 0) as accuracy,
    COALESCE(AVG(qa.time_taken), 0) as avg_time_per_question,
    COUNT(DISTINCT ua.achievement_id) as total_achievements
FROM users u
LEFT JOIN game_sessions gs ON u.id = gs.user_id
LEFT JOIN question_attempts qa ON gs.id = qa.session_id
LEFT JOIN user_achievements ua ON u.id = ua.user_id
GROUP BY u.id;

CREATE VIEW top_players AS
SELECT 
    u.username,
    u.display_name,
    u.total_score,
    u.games_played,
    u.level,
    RANK() OVER (ORDER BY u.total_score DESC) as global_rank
FROM users u
ORDER BY u.total_score DESC
LIMIT 100;
<?php
/**
 * Configuration Manager for LCM Master Pro
 * Loads environment variables and provides secure configuration
 */

class Config {
    private static $config = [];
    private static $loaded = false;
    
    /**
     * Load environment variables from .env file
     */
    public static function load() {
        if (self::$loaded) {
            return;
        }
        
        $envFile = __DIR__ . '/../config/.env';
        if (file_exists($envFile)) {
            $lines = file($envFile, FILE_IGNORE_NEW_LINES | FILE_SKIP_EMPTY_LINES);
            
            foreach ($lines as $line) {
                // Skip comments
                if (strpos($line, '#') === 0) {
                    continue;
                }
                
                // Parse key=value pairs
                if (strpos($line, '=') !== false) {
                    list($key, $value) = explode('=', $line, 2);
                    $key = trim($key);
                    $value = trim($value);
                    
                    // Remove inline comments (everything after #)
                    $hashPos = strpos($value, '#');
                    if ($hashPos !== false) {
                        $value = trim(substr($value, 0, $hashPos));
                    }
                    
                    // Remove quotes if present
                    if ((substr($value, 0, 1) === '"' && substr($value, -1) === '"') ||
                        (substr($value, 0, 1) === "'" && substr($value, -1) === "'")) {
                        $value = substr($value, 1, -1);
                    }
                    
                    self::$config[$key] = $value;
                    
                    // Set as environment variable if not already set
                    if (!isset($_ENV[$key])) {
                        $_ENV[$key] = $value;
                        putenv("$key=$value");
                    }
                }
            }
        }
        
        // Set defaults for missing values
        self::setDefaults();
        self::$loaded = true;
    }
    
    /**
     * Set default configuration values
     */
    private static function setDefaults() {
        $defaults = [
            'DB_HOST' => 'localhost',
            'DB_PORT' => '3306',
            'DB_NAME' => 'lcm_master_pro',
            'DB_USERNAME' => 'root',
            'DB_PASSWORD' => '',
            'GROQ_MODEL' => 'mixtral-8x7b-32768',
            'APP_ENV' => 'development',
            'APP_DEBUG' => 'true',
            'APP_NAME' => 'LCM Master Pro',
            'SESSION_LIFETIME' => '1440',
            'CSRF_TOKEN_LIFETIME' => '7200',
            'AUDIO_ENABLED' => 'true',
            'SOUND_VOLUME' => '0.5',
            'CACHE_ENABLED' => 'true',
            'CACHE_LIFETIME' => '3600'
        ];
        
        foreach ($defaults as $key => $value) {
            if (!isset(self::$config[$key])) {
                self::$config[$key] = $value;
            }
        }
    }
    
    /**
     * Get configuration value
     */
    public static function get($key, $default = null) {
        self::load();
        return self::$config[$key] ?? $default;
    }
    
    /**
     * Get database configuration
     */
    public static function getDatabase() {
        return [
            'host' => self::get('DB_HOST'),
            'port' => self::get('DB_PORT'),
            'database' => self::get('DB_NAME'),
            'username' => self::get('DB_USERNAME'),
            'password' => self::get('DB_PASSWORD')
        ];
    }
    
    /**
     * Get AI configuration
     */
    public static function getAI() {
        return [
            'api_key' => self::get('GROQ_API_KEY'),
            'model' => self::get('GROQ_MODEL')
        ];
    }
    
    /**
     * Check if running in development mode
     */
    public static function isDevelopment() {
        return self::get('APP_ENV') === 'development';
    }
    
    /**
     * Check if debug mode is enabled
     */
    public static function isDebug() {
        return filter_var(self::get('APP_DEBUG'), FILTER_VALIDATE_BOOLEAN);
    }
}
?>
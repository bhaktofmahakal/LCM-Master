<?php
/**
 * MySQL Database Configuration for LCM Master Pro
 * Professional database connection with error handling
 */

require_once __DIR__ . '/config.php';

class DatabaseConfig {
    private static $instance = null;
    private $connection;
    private $config;
    
    private function __construct() {
        // Load configuration
        $this->config = Config::getDatabase();
        
        try {
            $dsn = "mysql:host={$this->config['host']};port={$this->config['port']};dbname={$this->config['database']};charset=utf8mb4";
            $options = [
                PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
                PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
                PDO::ATTR_EMULATE_PREPARES => false,
                PDO::ATTR_PERSISTENT => true,
                PDO::MYSQL_ATTR_INIT_COMMAND => "SET NAMES utf8mb4"
            ];
            
            $this->connection = new PDO($dsn, $this->config['username'], $this->config['password'], $options);
            
            // Test connection
            $this->connection->query("SELECT 1");
            
        } catch (PDOException $e) {
            error_log("Database connection failed: " . $e->getMessage());
            throw new Exception("Database connection failed. Please check your configuration.");
        }
    }
    
    public static function getInstance() {
        if (self::$instance === null) {
            self::$instance = new self();
        }
        return self::$instance;
    }
    
    public function getConnection() {
        return $this->connection;
    }
    
    // Prevent cloning and unserialization
    private function __clone() {}
    public function __wakeup() {}
}

/**
 * Database Helper Class
 */
class DatabaseHelper {
    private $db;
    
    public function __construct() {
        $this->db = DatabaseConfig::getInstance()->getConnection();
    }
    
    /**
     * Execute a query with parameters
     */
    public function execute($query, $params = []) {
        try {
            $stmt = $this->db->prepare($query);
            $stmt->execute($params);
            return $stmt;
        } catch (PDOException $e) {
            error_log("Query execution failed: " . $e->getMessage());
            throw new Exception("Database query failed");
        }
    }
    
    /**
     * Fetch single row
     */
    public function fetchOne($query, $params = []) {
        $stmt = $this->execute($query, $params);
        return $stmt->fetch();
    }
    
    /**
     * Fetch all rows
     */
    public function fetchAll($query, $params = []) {
        $stmt = $this->execute($query, $params);
        return $stmt->fetchAll();
    }
    
    /**
     * Get last insert ID
     */
    public function getLastInsertId() {
        return $this->db->lastInsertId();
    }
    
    /**
     * Begin transaction
     */
    public function beginTransaction() {
        return $this->db->beginTransaction();
    }
    
    /**
     * Commit transaction
     */
    public function commit() {
        return $this->db->commit();
    }
    
    /**
     * Rollback transaction
     */
    public function rollback() {
        return $this->db->rollback();
    }
    
    /**
     * Check if table exists
     */
    public function tableExists($tableName) {
        try {
            $query = "SELECT COUNT(*) as count FROM information_schema.tables WHERE table_schema = DATABASE() AND table_name = ?";
            $result = $this->fetchOne($query, [$tableName]);
            return $result && $result['count'] > 0;
        } catch (Exception $e) {
            error_log("Table existence check failed: " . $e->getMessage());
            return false;
        }
    }
    
    /**
     * Initialize database if needed
     */
    public function initializeDatabase() {
        if (!$this->tableExists('users')) {
            // Read and execute the SQL setup file
            $sqlFile = __DIR__ . '/database-setup.sql';
            if (file_exists($sqlFile)) {
                $sql = file_get_contents($sqlFile);
                
                // Split into individual statements
                $statements = array_filter(
                    array_map('trim', explode(';', $sql)),
                    function($statement) {
                        return !empty($statement) && !preg_match('/^\s*(--|\#)/', $statement);
                    }
                );
                
                foreach ($statements as $statement) {
                    if (!empty(trim($statement))) {
                        $this->execute($statement);
                    }
                }
                
                return true;
            }
        }
        return false;
    }
}
?>
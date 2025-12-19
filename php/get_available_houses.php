<?php
// Enable error reporting for debugging
error_reporting(E_ALL);
ini_set('display_errors', 1);

// Set JSON header first
header('Content-Type: application/json');

try {
    // Include config file
    require_once 'config.php';
    
    $database = new Database();
    $db = $database->getConnection();
    
    // Check if connection is successful
    if (!$db) {
        throw new Exception('Database connection failed');
    }
    
    $query = "SELECT * FROM houses WHERE is_available = 1 ORDER BY house_number";
    $stmt = $db->prepare($query);
    
    if (!$stmt) {
        throw new Exception('Failed to prepare query');
    }
    
    $stmt->execute();
    $houses = $stmt->fetchAll(PDO::FETCH_ASSOC);
    
    // If no houses found, return empty array
    if (!$houses) {
        $houses = [];
    }
    
    // Return JSON response
    echo json_encode($houses);
    
} catch (Exception $e) {
    // Return error message as JSON
    http_response_code(500);
    echo json_encode([
        'error' => true,
        'message' => 'Error loading houses: ' . $e->getMessage(),
        'houses' => []
    ]);
}
?>
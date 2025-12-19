<?php
// Enable error reporting for debugging
error_reporting(E_ALL);
ini_set('display_errors', 1);

header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');

try {
    require_once 'config.php';
    
    $database = new Database();
    $db = $database->getConnection();
    
    if (!$db) {
        throw new Exception('Database connection failed');
    }
    
    // Get ALL houses from database
    $query = "SELECT * FROM houses ORDER BY house_number";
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
    
    // Return success with houses
    echo json_encode([
        'success' => true,
        'houses' => $houses,
        'count' => count($houses)
    ]);
    
} catch (Exception $e) {
    // Return error
    http_response_code(500);
    echo json_encode([
        'success' => false,
        'error' => $e->getMessage(),
        'houses' => []
    ]);
}
?>
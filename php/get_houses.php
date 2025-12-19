<?php
// Enable error reporting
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
    
    // Check if we need all houses (for admin) or only available (for public)
    $get_all = isset($_GET['all']) && $_GET['all'] === 'true';
    
    if ($get_all) {
        // Get ALL houses for admin
        $query = "SELECT * FROM houses ORDER BY house_number";
    } else {
        // Get only available houses for public pages
        $query = "SELECT * FROM houses WHERE is_available = 1 ORDER BY house_number";
    }
    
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
    
    echo json_encode($houses);
    
} catch (Exception $e) {
    // Return empty array on error
    http_response_code(500);
    echo json_encode([
        'error' => $e->getMessage(),
        'houses' => []
    ]);
}
?>
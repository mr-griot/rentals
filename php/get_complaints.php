<?php
// Enable error reporting
error_reporting(E_ALL);
ini_set('display_errors', 1);

header('Content-Type: application/json');
require_once 'config.php';

try {
    // Check if user is admin
    checkAdmin();
    
    $database = new Database();
    $db = $database->getConnection();
    
    if (!$db) {
        throw new Exception('Database connection failed');
    }
    
    // Get all complaints with tenant names
    $query = "SELECT c.*, u.full_name as tenant_name 
              FROM complaints c 
              LEFT JOIN users u ON c.house_number = u.house_number 
              ORDER BY c.created_at DESC";
    
    $stmt = $db->prepare($query);
    
    if (!$stmt) {
        throw new Exception('Failed to prepare query');
    }
    
    $stmt->execute();
    $complaints = $stmt->fetchAll(PDO::FETCH_ASSOC);
    
    // If no complaints found, return empty array
    if (!$complaints) {
        $complaints = [];
    }
    
    echo json_encode($complaints);
    
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode([
        'error' => $e->getMessage(),
        'complaints' => []
    ]);
}
?>
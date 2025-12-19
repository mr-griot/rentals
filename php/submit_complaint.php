<?php
// Enable error reporting
error_reporting(E_ALL);
ini_set('display_errors', 1);

header('Content-Type: application/json');
require_once 'config.php';

try {
    // Check if user is logged in
    checkAuth();
    
    if ($_SERVER['REQUEST_METHOD'] != 'POST') {
        throw new Exception('Invalid request method. Use POST.');
    }
    
    $database = new Database();
    $db = $database->getConnection();
    
    if (!$db) {
        throw new Exception('Database connection failed');
    }
    
    $house_number = $_SESSION['house_number'] ?? '';
    $title = $_POST['title'] ?? '';
    $description = $_POST['description'] ?? '';
    
    // Validate input
    if (empty($house_number)) {
        throw new Exception('You must be assigned to a house to submit complaints');
    }
    
    if (empty($title)) {
        throw new Exception('Complaint title is required');
    }
    
    if (empty($description)) {
        throw new Exception('Complaint description is required');
    }
    
    // Insert complaint
    $query = "INSERT INTO complaints (house_number, title, description) 
              VALUES (:house_number, :title, :description)";
    
    $stmt = $db->prepare($query);
    
    if (!$stmt) {
        throw new Exception('Failed to prepare query');
    }
    
    $stmt->bindParam(':house_number', $house_number);
    $stmt->bindParam(':title', $title);
    $stmt->bindParam(':description', $description);
    
    if ($stmt->execute()) {
        $complaint_id = $db->lastInsertId();
        
        echo json_encode([
            'success' => true,
            'message' => 'Complaint submitted successfully',
            'complaint_id' => $complaint_id
        ]);
    } else {
        throw new Exception('Failed to submit complaint');
    }
    
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode([
        'success' => false,
        'message' => $e->getMessage()
    ]);
}
?>
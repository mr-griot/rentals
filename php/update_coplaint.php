<?php
// Enable error reporting
error_reporting(E_ALL);
ini_set('display_errors', 1);

header('Content-Type: application/json');
require_once 'config.php';

try {
    // Check if user is admin
    checkAdmin();
    
    if ($_SERVER['REQUEST_METHOD'] != 'POST') {
        throw new Exception('Invalid request method. Use POST.');
    }
    
    // Get JSON input
    $input = json_decode(file_get_contents('php://input'), true);
    if (!$input) {
        throw new Exception('Invalid JSON input');
    }
    
    $complaint_id = $input['complaint_id'] ?? '';
    $status = $input['status'] ?? '';
    
    // Validate input
    if (empty($complaint_id)) {
        throw new Exception('Complaint ID is required');
    }
    
    if (empty($status)) {
        throw new Exception('Status is required');
    }
    
    // Validate status
    $allowed_statuses = ['pending', 'in-progress', 'resolved'];
    if (!in_array($status, $allowed_statuses)) {
        throw new Exception('Invalid status. Allowed: ' . implode(', ', $allowed_statuses));
    }
    
    $database = new Database();
    $db = $database->getConnection();
    
    if (!$db) {
        throw new Exception('Database connection failed');
    }
    
    // Update complaint status
    $query = "UPDATE complaints SET status = :status WHERE id = :complaint_id";
    $stmt = $db->prepare($query);
    
    if (!$stmt) {
        throw new Exception('Failed to prepare query');
    }
    
    $stmt->bindParam(':status', $status);
    $stmt->bindParam(':complaint_id', $complaint_id);
    
    if ($stmt->execute()) {
        $affected_rows = $stmt->rowCount();
        
        if ($affected_rows > 0) {
            echo json_encode([
                'success' => true,
                'message' => 'Complaint status updated successfully',
                'complaint_id' => $complaint_id,
                'new_status' => $status
            ]);
        } else {
            throw new Exception('No complaint found with ID: ' . $complaint_id);
        }
    } else {
        throw new Exception('Failed to execute query');
    }
    
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode([
        'success' => false,
        'message' => $e->getMessage()
    ]);
}
?>
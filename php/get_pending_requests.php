<?php
require_once 'config.php';
checkAdmin();

$database = new Database();
$db = $database->getConnection();

try {
    $query = "SELECT br.*, u.full_name, u.email 
              FROM booking_requests br 
              JOIN users u ON br.user_id = u.id 
              WHERE br.status = 'pending' 
              ORDER BY br.created_at DESC";
    $stmt = $db->prepare($query);
    $stmt->execute();

    $requests = $stmt->fetchAll(PDO::FETCH_ASSOC);

    header('Content-Type: application/json');
    echo json_encode($requests);
    
} catch (PDOException $e) {
    header('Content-Type: application/json');
    echo json_encode(['error' => 'Failed to fetch requests: ' . $e->getMessage()]);
}
?>
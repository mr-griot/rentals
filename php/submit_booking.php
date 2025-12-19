<?php
require_once 'config.php';
checkAuth();

if ($_SERVER['REQUEST_METHOD'] == 'POST') {
    $input = json_decode(file_get_contents('php://input'), true);
    $house_number = $input['house_number'] ?? '';
    $user_id = $_SESSION['user_id'];

    $database = new Database();
    $db = $database->getConnection();

    // Check if user already has a house
    $check_query = "SELECT house_number FROM users WHERE id = :user_id";
    $check_stmt = $db->prepare($check_query);
    $check_stmt->bindParam(':user_id', $user_id);
    $check_stmt->execute();
    $user = $check_stmt->fetch(PDO::FETCH_ASSOC);

    if (!empty($user['house_number'])) {
        echo json_encode(['success' => false, 'message' => 'You already have a house assigned']);
        exit();
    }

    // Create booking request
    $query = "INSERT INTO booking_requests (user_id, house_number) VALUES (:user_id, :house_number)";
    
    $stmt = $db->prepare($query);
    $stmt->bindParam(':user_id', $user_id);
    $stmt->bindParam(':house_number', $house_number);

    if ($stmt->execute()) {
        echo json_encode(['success' => true, 'message' => 'Booking request submitted']);
    } else {
        echo json_encode(['success' => false, 'message' => 'Failed to submit booking request']);
    }
}
?>
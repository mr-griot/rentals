<?php
require_once 'config.php';
checkAdmin();

if ($_SERVER['REQUEST_METHOD'] == 'POST') {
    $database = new Database();
    $db = $database->getConnection();

    $house_number = $_POST['house_number'] ?? '';
    $message = $_POST['message'] ?? '';

    if (empty($house_number) || empty($message)) {
        echo json_encode(['success' => false, 'message' => 'House number and message are required']);
        exit();
    }

    // First, verify the house exists
    $check_house_query = "SELECT house_number FROM houses WHERE house_number = :house_number";
    $check_house_stmt = $db->prepare($check_house_query);
    $check_house_stmt->bindParam(':house_number', $house_number);
    $check_house_stmt->execute();

    if ($check_house_stmt->rowCount() === 0) {
        echo json_encode(['success' => false, 'message' => 'House does not exist']);
        exit();
    }

    $query = "INSERT INTO messages (house_number, message) VALUES (:house_number, :message)";
    
    $stmt = $db->prepare($query);
    $stmt->bindParam(':house_number', $house_number);
    $stmt->bindParam(':message', $message);

    if ($stmt->execute()) {
        echo json_encode(['success' => true, 'message' => 'Message sent successfully to house ' . $house_number]);
    } else {
        echo json_encode(['success' => false, 'message' => 'Failed to send message']);
    }
}
?>
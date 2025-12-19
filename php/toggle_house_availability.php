<?php
require_once 'config.php';
checkAdmin();

if ($_SERVER['REQUEST_METHOD'] == 'POST') {
    $input = json_decode(file_get_contents('php://input'), true);
    $house_number = $input['house_number'] ?? '';
    $is_available = $input['is_available'] ?? true;

    // Validate input
    if (empty($house_number)) {
        echo json_encode(['success' => false, 'message' => 'House number is required']);
        exit();
    }

    $database = new Database();
    $db = $database->getConnection();

    try {
        $query = "UPDATE houses SET is_available = :is_available WHERE house_number = :house_number";
        
        $stmt = $db->prepare($query);
        $stmt->bindParam(':is_available', $is_available, PDO::PARAM_BOOL);
        $stmt->bindParam(':house_number', $house_number);

        if ($stmt->execute()) {
            $status = $is_available ? 'available' : 'occupied';
            echo json_encode(['success' => true, 'message' => "House marked as {$status} successfully"]);
        } else {
            echo json_encode(['success' => false, 'message' => 'Failed to update house availability']);
        }
    } catch (PDOException $e) {
        echo json_encode(['success' => false, 'message' => 'Database error: ' . $e->getMessage()]);
    }
} else {
    echo json_encode(['success' => false, 'message' => 'Invalid request method']);
}
?>
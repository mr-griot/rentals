<?php
require_once 'config.php';
checkAdmin();

if ($_SERVER['REQUEST_METHOD'] == 'POST') {
    $input = json_decode(file_get_contents('php://input'), true);
    $request_id = $input['request_id'] ?? '';
    $action = $input['action'] ?? '';
    $house_number = $input['house_number'] ?? '';
    $user_id = $input['user_id'] ?? '';

    // Validate input
    if (empty($request_id) || empty($action)) {
        echo json_encode(['success' => false, 'message' => 'Request ID and action are required']);
        exit();
    }

    $allowed_actions = ['approve', 'reject'];
    if (!in_array($action, $allowed_actions)) {
        echo json_encode(['success' => false, 'message' => 'Invalid action']);
        exit();
    }

    $database = new Database();
    $db = $database->getConnection();

    try {
        if ($action === 'approve') {
            // Validate required fields for approval
            if (empty($house_number) || empty($user_id)) {
                echo json_encode(['success' => false, 'message' => 'House number and user ID are required for approval']);
                exit();
            }

            // Start transaction
            $db->beginTransaction();

            // Assign house to user
            $update_user = "UPDATE users SET house_number = :house_number WHERE id = :user_id";
            $stmt1 = $db->prepare($update_user);
            $stmt1->bindParam(':house_number', $house_number);
            $stmt1->bindParam(':user_id', $user_id);

            // Mark house as occupied
            $update_house = "UPDATE houses SET is_available = 0 WHERE house_number = :house_number";
            $stmt2 = $db->prepare($update_house);
            $stmt2->bindParam(':house_number', $house_number);

            // Update request status
            $update_request = "UPDATE booking_requests SET status = 'approved' WHERE id = :request_id";
            $stmt3 = $db->prepare($update_request);
            $stmt3->bindParam(':request_id', $request_id);

            // Execute all updates
            $success = $stmt1->execute() && $stmt2->execute() && $stmt3->execute();

            if ($success) {
                $db->commit();
                echo json_encode(['success' => true, 'message' => 'Request approved successfully']);
            } else {
                $db->rollBack();
                echo json_encode(['success' => false, 'message' => 'Failed to approve request']);
            }

        } else if ($action === 'reject') {
            $query = "UPDATE booking_requests SET status = 'rejected' WHERE id = :request_id";
            $stmt = $db->prepare($query);
            $stmt->bindParam(':request_id', $request_id);

            if ($stmt->execute()) {
                echo json_encode(['success' => true, 'message' => 'Request rejected successfully']);
            } else {
                echo json_encode(['success' => false, 'message' => 'Failed to reject request']);
            }
        }
    } catch (PDOException $e) {
        if ($action === 'approve') {
            $db->rollBack();
        }
        echo json_encode(['success' => false, 'message' => 'Database error: ' . $e->getMessage()]);
    }
} else {
    echo json_encode(['success' => false, 'message' => 'Invalid request method']);
}
?>
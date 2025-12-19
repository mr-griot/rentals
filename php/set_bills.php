<?php
require_once 'config.php';
checkAdmin();

if ($_SERVER['REQUEST_METHOD'] == 'POST') {
    $database = new Database();
    $db = $database->getConnection();

    $house_number = $_POST['house_number'] ?? '';
    $rent_amount = $_POST['rent_amount'] ?? 0;
    $wifi_amount = $_POST['wifi_amount'] ?? 0;
    $water_amount = $_POST['water_amount'] ?? 0;
    $garbage_amount = $_POST['garbage_amount'] ?? 0;
    $month_year = date('Y-m');

    if (empty($house_number)) {
        echo json_encode(['success' => false, 'message' => 'House number is required']);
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

    // Check if bill exists for this month
    $check_query = "SELECT id FROM bills WHERE house_number = :house_number AND month_year = :month_year";
    $check_stmt = $db->prepare($check_query);
    $check_stmt->bindParam(':house_number', $house_number);
    $check_stmt->bindParam(':month_year', $month_year);
    $check_stmt->execute();

    if ($check_stmt->rowCount() > 0) {
        // Update existing bill
        $query = "UPDATE bills SET rent_amount = :rent_amount, wifi_amount = :wifi_amount, 
                  water_amount = :water_amount, garbage_amount = :garbage_amount 
                  WHERE house_number = :house_number AND month_year = :month_year";
    } else {
        // Insert new bill
        $query = "INSERT INTO bills (house_number, rent_amount, wifi_amount, water_amount, garbage_amount, month_year) 
                  VALUES (:house_number, :rent_amount, :wifi_amount, :water_amount, :garbage_amount, :month_year)";
    }

    $stmt = $db->prepare($query);
    $stmt->bindParam(':house_number', $house_number);
    $stmt->bindParam(':rent_amount', $rent_amount);
    $stmt->bindParam(':wifi_amount', $wifi_amount);
    $stmt->bindParam(':water_amount', $water_amount);
    $stmt->bindParam(':garbage_amount', $garbage_amount);
    $stmt->bindParam(':month_year', $month_year);

    if ($stmt->execute()) {
        echo json_encode(['success' => true, 'message' => 'Bills set successfully for house ' . $house_number]);
    } else {
        echo json_encode(['success' => false, 'message' => 'Failed to set bills']);
    }
}
?>
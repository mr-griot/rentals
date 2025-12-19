<?php
require_once 'config.php';
checkAdmin();

if ($_SERVER['REQUEST_METHOD'] == 'POST') {
    $database = new Database();
    $db = $database->getConnection();

    $house_number = $_POST['house_number'] ?? '';
    $rent_paid = $_POST['rent_paid'] ?? 0;
    $wifi_paid = $_POST['wifi_paid'] ?? 0;
    $water_paid = $_POST['water_paid'] ?? 0;
    $garbage_paid = $_POST['garbage_paid'] ?? 0;
    $month_year = date('Y-m');

    if (empty($house_number)) {
        echo json_encode(['success' => false, 'message' => 'House number is required']);
        exit();
    }

    
    $check_house_query = "SELECT house_number FROM houses WHERE house_number = :house_number";
    $check_house_stmt = $db->prepare($check_house_query);
    $check_house_stmt->bindParam(':house_number', $house_number);
    $check_house_stmt->execute();

    if ($check_house_stmt->rowCount() === 0) {
        echo json_encode(['success' => false, 'message' => 'House does not exist']);
        exit();
    }

    
    $check_query = "SELECT id, rent_amount, wifi_amount, water_amount, garbage_amount 
                    FROM bills WHERE house_number = :house_number AND month_year = :month_year";
    $check_stmt = $db->prepare($check_query);
    $check_stmt->bindParam(':house_number', $house_number);
    $check_stmt->bindParam(':month_year', $month_year);
    $check_stmt->execute();

    if ($check_stmt->rowCount() > 0) {
        $bill_data = $check_stmt->fetch(PDO::FETCH_ASSOC);
        
        
        $query = "UPDATE bills SET 
                  rent_paid = rent_paid + :rent_paid, 
                  wifi_paid = wifi_paid + :wifi_paid, 
                  water_paid = water_paid + :water_paid, 
                  garbage_paid = garbage_paid + :garbage_paid 
                  WHERE house_number = :house_number AND month_year = :month_year";
                  
        $stmt = $db->prepare($query);
        $stmt->bindParam(':house_number', $house_number);
        $stmt->bindParam(':rent_paid', $rent_paid);
        $stmt->bindParam(':wifi_paid', $wifi_paid);
        $stmt->bindParam(':water_paid', $water_paid);
        $stmt->bindParam(':garbage_paid', $garbage_paid);
        $stmt->bindParam(':month_year', $month_year);

        if ($stmt->execute()) {
            echo json_encode(['success' => true, 'message' => 'Payment recorded successfully for house ' . $house_number]);
        } else {
            echo json_encode(['success' => false, 'message' => 'Failed to record payment']);
        }
    } else {
        echo json_encode(['success' => false, 'message' => 'No bills set for this house. Please set bills first.']);
    }
}
?>
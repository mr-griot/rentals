<?php
require_once 'config.php';
checkAuth();

$database = new Database();
$db = $database->getConnection();

$house_number = $_SESSION['house_number'];
$month_year = date('Y-m');

// Get tenant info
$tenant_query = "SELECT full_name, house_number FROM users WHERE id = :user_id";
$tenant_stmt = $db->prepare($tenant_query);
$tenant_stmt->bindParam(':user_id', $_SESSION['user_id']);
$tenant_stmt->execute();
$tenant = $tenant_stmt->fetch(PDO::FETCH_ASSOC);

// Get bill data
$bill_query = "SELECT * FROM bills WHERE house_number = :house_number AND month_year = :month_year";
$bill_stmt = $db->prepare($bill_query);
$bill_stmt->bindParam(':house_number', $house_number);
$bill_stmt->bindParam(':month_year', $month_year);
$bill_stmt->execute();

$bill_data = $bill_stmt->fetch(PDO::FETCH_ASSOC);

if (!$bill_data) {
    // Create empty bill data if none exists
    $bill_data = [
        'rent_amount' => 0,
        'wifi_amount' => 0,
        'water_amount' => 0,
        'garbage_amount' => 0,
        'rent_paid' => 0,
        'wifi_paid' => 0,
        'water_paid' => 0,
        'garbage_paid' => 0
    ];
}

// Calculate percentages
$rent_percentage = $bill_data['rent_amount'] > 0 ? ($bill_data['rent_paid'] / $bill_data['rent_amount']) * 100 : 0;
$wifi_percentage = $bill_data['wifi_amount'] > 0 ? ($bill_data['wifi_paid'] / $bill_data['wifi_amount']) * 100 : 0;
$water_percentage = $bill_data['water_amount'] > 0 ? ($bill_data['water_paid'] / $bill_data['water_amount']) * 100 : 0;
$garbage_percentage = $bill_data['garbage_amount'] > 0 ? ($bill_data['garbage_paid'] / $bill_data['garbage_amount']) * 100 : 0;

$response = [
    'tenant_name' => $tenant['full_name'],
    'house_number' => $tenant['house_number'],
    'rent_amount' => $bill_data['rent_amount'],
    'wifi_amount' => $bill_data['wifi_amount'],
    'water_amount' => $bill_data['water_amount'],
    'garbage_amount' => $bill_data['garbage_amount'],
    'rent_paid' => $bill_data['rent_paid'],
    'wifi_paid' => $bill_data['wifi_paid'],
    'water_paid' => $bill_data['water_paid'],
    'garbage_paid' => $bill_data['garbage_paid'],
    'rent_percentage' => round($rent_percentage),
    'wifi_percentage' => round($wifi_percentage),
    'water_percentage' => round($water_percentage),
    'garbage_percentage' => round($garbage_percentage)
];

header('Content-Type: application/json');
echo json_encode($response);
?>
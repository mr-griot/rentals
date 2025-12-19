<?php
require_once 'config.php';
checkAdmin();

$database = new Database();
$db = $database->getConnection();

$query = "SELECT u.*, 
                 COALESCE(SUM(b.rent_paid), 0) as total_rent_paid,
                 COALESCE(SUM(b.rent_amount), 0) as total_rent_due
          FROM users u 
          LEFT JOIN bills b ON u.house_number = b.house_number 
          WHERE u.role = 'tenant'
          GROUP BY u.id
          ORDER BY u.house_number";
$stmt = $db->prepare($query);
$stmt->execute();

$tenants = $stmt->fetchAll(PDO::FETCH_ASSOC);

// Add rent status
foreach ($tenants as &$tenant) {
    if ($tenant['total_rent_due'] > 0) {
        $payment_ratio = $tenant['total_rent_paid'] / $tenant['total_rent_due'];
        if ($payment_ratio >= 1) {
            $tenant['rent_status'] = 'paid';
        } elseif ($payment_ratio > 0) {
            $tenant['rent_status'] = 'partial';
        } else {
            $tenant['rent_status'] = 'pending';
        }
    } else {
        $tenant['rent_status'] = 'no bills';
    }
}

header('Content-Type: application/json');
echo json_encode($tenants);
?>
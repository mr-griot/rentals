<?php
require_once 'config.php';
checkAdmin();

$database = new Database();
$db = $database->getConnection();

$pending_requests = $db->query("SELECT COUNT(*) FROM booking_requests WHERE status = 'pending'")->fetchColumn();
$total_houses = $db->query("SELECT COUNT(*) FROM houses")->fetchColumn();
$active_tenants = $db->query("SELECT COUNT(*) FROM users WHERE house_number IS NOT NULL AND role = 'tenant'")->fetchColumn();
$pending_complaints = $db->query("SELECT COUNT(*) FROM complaints WHERE status = 'pending'")->fetchColumn();

$data = [
    'pending_requests' => $pending_requests,
    'total_houses' => $total_houses,
    'active_tenants' => $active_tenants,
    'pending_complaints' => $pending_complaints
];

header('Content-Type: application/json');
echo json_encode($data);
?>
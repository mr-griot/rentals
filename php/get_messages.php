<?php
require_once 'config.php';
checkAuth();

$database = new Database();
$db = $database->getConnection();

$house_number = $_SESSION['house_number'] ?? '';

if (empty($house_number)) {
    echo json_encode([]);
    exit();
}

$query = "SELECT * FROM messages WHERE house_number = :house_number ORDER BY created_at DESC";
$stmt = $db->prepare($query);
$stmt->bindParam(':house_number', $house_number);
$stmt->execute();

$messages = $stmt->fetchAll(PDO::FETCH_ASSOC);

header('Content-Type: application/json');
echo json_encode($messages);
?>
<?php
require_once 'config.php';
checkAdmin();

if ($_SERVER['REQUEST_METHOD'] == 'POST') {
    $database = new Database();
    $db = $database->getConnection();

    $house_number = $_POST['house_number'] ?? '';
    $title = $_POST['title'] ?? '';
    $description = $_POST['description'] ?? '';
    $bedrooms = $_POST['bedrooms'] ?? '';
    $rent = $_POST['rent'] ?? '';
    $floor = $_POST['floor'] ?? '';

    // Handle file upload
    $image_url = 'default-house.jpg';
    if (isset($_FILES['house_image']) && $_FILES['house_image']['error'] === UPLOAD_ERR_OK) {
        $upload_dir = '../uploads/';
        if (!is_dir($upload_dir)) {
            mkdir($upload_dir, 0755, true);
        }
        
        $file_extension = pathinfo($_FILES['house_image']['name'], PATHINFO_EXTENSION);
        $image_url = uniqid() . '.' . $file_extension;
        move_uploaded_file($_FILES['house_image']['tmp_name'], $upload_dir . $image_url);
    }

    $query = "INSERT INTO houses (house_number, title, description, bedrooms, rent, floor, image_url) 
              VALUES (:house_number, :title, :description, :bedrooms, :rent, :floor, :image_url)";
    
    $stmt = $db->prepare($query);
    $stmt->bindParam(':house_number', $house_number);
    $stmt->bindParam(':title', $title);
    $stmt->bindParam(':description', $description);
    $stmt->bindParam(':bedrooms', $bedrooms);
    $stmt->bindParam(':rent', $rent);
    $stmt->bindParam(':floor', $floor);
    $stmt->bindParam(':image_url', $image_url);

    if ($stmt->execute()) {
        echo json_encode(['success' => true, 'message' => 'House added successfully']);
    } else {
        echo json_encode(['success' => false, 'message' => 'Failed to add house']);
    }
}
?>
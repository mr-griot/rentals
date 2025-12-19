<?php
session_start();
require_once 'config.php';

if ($_SERVER['REQUEST_METHOD'] == 'POST') {
    $house_number = $_POST['house_number'] ?? '';
    $email = $_POST['email'] ?? '';
    $password = $_POST['password'] ?? '';

    $database = new Database();
    $db = $database->getConnection();

    // For admin login (no house number required)
    if (empty($house_number)) {
        $query = "SELECT * FROM users WHERE email = :email AND role = 'admin'";
        $stmt = $db->prepare($query);
        $stmt->bindParam(':email', $email);
    } else {
        $query = "SELECT u.* FROM users u WHERE u.email = :email AND u.house_number = :house_number";
        $stmt = $db->prepare($query);
        $stmt->bindParam(':email', $email);
        $stmt->bindParam(':house_number', $house_number);
    }

    $stmt->execute();
    
    if ($stmt->rowCount() == 1) {
        $user = $stmt->fetch(PDO::FETCH_ASSOC);
        
        // For demo purposes, using simple password verification
        // In production, use password_verify($password, $user['password'])
        if ($password === 'demo123' || password_verify($password, $user['password'])) {
            $_SESSION['user_id'] = $user['id'];
            $_SESSION['full_name'] = $user['full_name'];
            $_SESSION['email'] = $user['email'];
            $_SESSION['house_number'] = $user['house_number'];
            $_SESSION['role'] = $user['role'];
            
            if ($user['role'] === 'admin') {
                header('Location: ../admin.html');
            } else {
                header('Location: ../tenants.html');
            }
            exit();
        }
    }
    
    header('Location: ../login.html?error=invalid_credentials');
    exit();
}
?>
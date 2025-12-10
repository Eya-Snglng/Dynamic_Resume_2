<?php

/**
 * Setup Script for Resume CMS
 * Run this once to initialize the database and create default admin user
 */

require_once 'config/database.php';

// Check if database exists, if not create it
$conn = new mysqli(DB_HOST, DB_USER, DB_PASS);

if ($conn->connect_error) {
    die("Connection failed: " . $conn->connect_error);
}

// Create database if it doesn't exist
$sql = "CREATE DATABASE IF NOT EXISTS " . DB_NAME . " CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci";
if ($conn->query($sql) === TRUE) {
    echo "Database created or already exists.\n";
} else {
    echo "Error creating database: " . $conn->error . "\n";
}

$conn->close();

// Now connect to the database
$conn = getDBConnection();

// Read and execute SQL file
$sqlFile = file_get_contents('database.sql');
$sqlFile = preg_replace('/^CREATE DATABASE.*?;/m', '', $sqlFile);
$sqlFile = preg_replace('/^USE.*?;/m', '', $sqlFile);

// Split by semicolon and execute each statement
$statements = array_filter(array_map('trim', explode(';', $sqlFile)));

foreach ($statements as $statement) {
    if (!empty($statement)) {
        if ($conn->query($statement) === FALSE) {
            echo "Error: " . $conn->error . "\n";
        }
    }
}

// Update default admin password (admin123)
$defaultPassword = password_hash('admin123', PASSWORD_DEFAULT);
$stmt = $conn->prepare("UPDATE admin_users SET password = ? WHERE username = 'admin'");
$stmt->bind_param("s", $defaultPassword);
$stmt->execute();

if ($stmt->affected_rows > 0) {
    echo "Default admin password set successfully.\n";
} else {
    // Insert admin user if it doesn't exist
    $stmt = $conn->prepare("INSERT INTO admin_users (username, password) VALUES ('admin', ?)");
    $stmt->bind_param("s", $defaultPassword);
    $stmt->execute();
    echo "Admin user created successfully.\n";
}

$stmt->close();

// Create uploads directory if it doesn't exist
if (!file_exists('uploads')) {
    mkdir('uploads', 0777, true);
    echo "Uploads directory created.\n";
} else {
    echo "Uploads directory already exists.\n";
}

closeDBConnection($conn);

echo "\nSetup completed successfully!\n";
echo "Default admin credentials:\n";
echo "Username: admin\n";
echo "Password: admin123\n";
echo "\nPlease change the password after first login!\n";

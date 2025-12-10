<?php
require_once '../../config/database.php';
require_once '../../config/session.php';

header('Content-Type: application/json');
requireLogin();

if ($_SERVER['REQUEST_METHOD'] === 'POST' && isset($_FILES['file'])) {
    $uploadDir = '../../uploads/';

    // Create uploads directory if it doesn't exist
    if (!file_exists($uploadDir)) {
        mkdir($uploadDir, 0777, true);
    }

    $file = $_FILES['file'];
    $mediaType = $_POST['media_type'] ?? 'other';
    $relatedId = intval($_POST['related_id'] ?? 0);

    // Validate file
    $allowedTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
    $maxSize = 5 * 1024 * 1024; // 5MB

    if (!in_array($file['type'], $allowedTypes)) {
        echo json_encode(['success' => false, 'message' => 'Invalid file type. Only JPEG, PNG, GIF, and WebP are allowed.']);
        exit();
    }

    if ($file['size'] > $maxSize) {
        echo json_encode(['success' => false, 'message' => 'File size exceeds 5MB limit.']);
        exit();
    }

    // Generate unique filename
    $extension = pathinfo($file['name'], PATHINFO_EXTENSION);
    $fileName = uniqid() . '_' . time() . '.' . $extension;
    $filePath = $uploadDir . $fileName;

    if (move_uploaded_file($file['tmp_name'], $filePath)) {
        // Save to database
        $conn = getDBConnection();
        $relativePath = 'uploads/' . $fileName;
        $stmt = $conn->prepare("INSERT INTO media (file_name, file_path, file_type, file_size, media_type, related_id) VALUES (?, ?, ?, ?, ?, ?)");
        $stmt->bind_param("sssisi", $fileName, $relativePath, $file['type'], $file['size'], $mediaType, $relatedId);

        if ($stmt->execute()) {
            $mediaId = $conn->insert_id;
            echo json_encode([
                'success' => true,
                'message' => 'File uploaded successfully',
                'file_path' => $relativePath,
                'media_id' => $mediaId
            ]);
        } else {
            unlink($filePath); // Delete file if DB insert fails
            echo json_encode(['success' => false, 'message' => 'Error saving file information to database']);
        }
        $stmt->close();
        closeDBConnection($conn);
    } else {
        echo json_encode(['success' => false, 'message' => 'Error uploading file']);
    }
} else {
    echo json_encode(['success' => false, 'message' => 'No file uploaded']);
}

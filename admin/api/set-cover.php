<?php
require_once '../../config/database.php';
require_once '../../config/session.php';

header('Content-Type: application/json');
requireLogin();

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $mediaId = intval($_POST['media_id'] ?? 0);

    $conn = getDBConnection();

    // First, unset all other cover images
    $stmt = $conn->prepare("UPDATE media SET is_cover = FALSE WHERE is_cover = TRUE");
    $stmt->execute();
    $stmt->close();

    // If mediaId is 0, just remove cover (already done above)
    if ($mediaId <= 0) {
        echo json_encode([
            'success' => true,
            'message' => 'Cover image removed successfully'
        ]);
        closeDBConnection($conn);
        exit();
    }

    // Set the selected image as cover
    $stmt = $conn->prepare("UPDATE media SET is_cover = TRUE WHERE id = ?");
    $stmt->bind_param("i", $mediaId);

    if ($stmt->execute()) {
        // Get the file path
        $stmt2 = $conn->prepare("SELECT file_path FROM media WHERE id = ?");
        $stmt2->bind_param("i", $mediaId);
        $stmt2->execute();
        $result = $stmt2->get_result();
        $media = $result->fetch_assoc();
        $stmt2->close();

        echo json_encode([
            'success' => true,
            'message' => 'Cover image set successfully',
            'file_path' => $media['file_path']
        ]);
    } else {
        echo json_encode(['success' => false, 'message' => 'Error setting cover image']);
    }

    $stmt->close();
    closeDBConnection($conn);
} else {
    echo json_encode(['success' => false, 'message' => 'Invalid request method']);
}

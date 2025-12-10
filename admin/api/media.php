<?php
require_once '../../config/database.php';
require_once '../../config/session.php';

header('Content-Type: application/json');
requireLogin();

$conn = getDBConnection();
$method = $_SERVER['REQUEST_METHOD'];

switch ($method) {
    case 'GET':
        $stmt = $conn->prepare("SELECT * FROM media ORDER BY created_at DESC");
        $stmt->execute();
        $result = $stmt->get_result();
        $data = [];
        while ($row = $result->fetch_assoc()) {
            $data[] = $row;
        }
        echo json_encode(['success' => true, 'data' => $data]);
        $stmt->close();
        break;

    case 'PUT':
        parse_str(file_get_contents("php://input"), $put_data);
        $id = intval($put_data['id'] ?? 0);
        $related_id = intval($put_data['related_id'] ?? 0);
        $media_type = $put_data['media_type'] ?? 'other';

        $stmt = $conn->prepare("UPDATE media SET related_id = ?, media_type = ? WHERE id = ?");
        $stmt->bind_param("isi", $related_id, $media_type, $id);

        if ($stmt->execute()) {
            echo json_encode(['success' => true, 'message' => 'Media updated successfully']);
        } else {
            echo json_encode(['success' => false, 'message' => 'Error updating media']);
        }
        $stmt->close();
        break;

    case 'DELETE':
        parse_str(file_get_contents("php://input"), $delete_data);
        $id = intval($delete_data['id'] ?? 0);

        // Get file path before deleting
        $stmt = $conn->prepare("SELECT file_path FROM media WHERE id = ?");
        $stmt->bind_param("i", $id);
        $stmt->execute();
        $result = $stmt->get_result();
        $media = $result->fetch_assoc();

        if ($media) {
            // Delete file from filesystem
            $filePath = '../../' . $media['file_path'];
            if (file_exists($filePath)) {
                unlink($filePath);
            }

            // Delete from database
            $stmt->close();
            $stmt = $conn->prepare("DELETE FROM media WHERE id = ?");
            $stmt->bind_param("i", $id);

            if ($stmt->execute()) {
                echo json_encode(['success' => true, 'message' => 'Media deleted successfully']);
            } else {
                echo json_encode(['success' => false, 'message' => 'Error deleting media']);
            }
        } else {
            echo json_encode(['success' => false, 'message' => 'Media not found']);
        }
        $stmt->close();
        break;
}

closeDBConnection($conn);

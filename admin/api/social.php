<?php
require_once '../../config/database.php';
require_once '../../config/session.php';

header('Content-Type: application/json');
requireLogin();

$conn = getDBConnection();
$method = $_SERVER['REQUEST_METHOD'];

switch ($method) {
    case 'GET':
        $stmt = $conn->prepare("SELECT * FROM social_links ORDER BY display_order, id");
        $stmt->execute();
        $result = $stmt->get_result();
        $data = [];
        while ($row = $result->fetch_assoc()) {
            $data[] = $row;
        }
        echo json_encode(['success' => true, 'data' => $data]);
        $stmt->close();
        break;

    case 'POST':
        $platform = $_POST['platform'] ?? '';
        $url = $_POST['url'] ?? '';
        $icon_class = $_POST['icon_class'] ?? '';
        $display_order = intval($_POST['display_order'] ?? 0);

        $stmt = $conn->prepare("INSERT INTO social_links (platform, url, icon_class, display_order) VALUES (?, ?, ?, ?)");
        $stmt->bind_param("sssi", $platform, $url, $icon_class, $display_order);

        if ($stmt->execute()) {
            echo json_encode(['success' => true, 'message' => 'Social link added successfully']);
        } else {
            echo json_encode(['success' => false, 'message' => 'Error adding social link']);
        }
        $stmt->close();
        break;

    case 'PUT':
        parse_str(file_get_contents("php://input"), $put_data);
        $id = intval($put_data['id'] ?? 0);
        $platform = $put_data['platform'] ?? '';
        $url = $put_data['url'] ?? '';
        $icon_class = $put_data['icon_class'] ?? '';
        $display_order = intval($put_data['display_order'] ?? 0);

        $stmt = $conn->prepare("UPDATE social_links SET platform = ?, url = ?, icon_class = ?, display_order = ? WHERE id = ?");
        $stmt->bind_param("sssii", $platform, $url, $icon_class, $display_order, $id);

        if ($stmt->execute()) {
            echo json_encode(['success' => true, 'message' => 'Social link updated successfully']);
        } else {
            echo json_encode(['success' => false, 'message' => 'Error updating social link']);
        }
        $stmt->close();
        break;

    case 'DELETE':
        parse_str(file_get_contents("php://input"), $delete_data);
        $id = intval($delete_data['id'] ?? 0);

        $stmt = $conn->prepare("DELETE FROM social_links WHERE id = ?");
        $stmt->bind_param("i", $id);

        if ($stmt->execute()) {
            echo json_encode(['success' => true, 'message' => 'Social link deleted successfully']);
        } else {
            echo json_encode(['success' => false, 'message' => 'Error deleting social link']);
        }
        $stmt->close();
        break;
}

closeDBConnection($conn);

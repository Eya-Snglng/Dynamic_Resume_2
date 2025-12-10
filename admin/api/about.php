<?php
require_once '../../config/database.php';
require_once '../../config/session.php';

header('Content-Type: application/json');
requireLogin();

$conn = getDBConnection();
$method = $_SERVER['REQUEST_METHOD'];

switch ($method) {
    case 'GET':
        $stmt = $conn->prepare("SELECT * FROM about_section ORDER BY display_order, id");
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
        $section_type = $_POST['section_type'] ?? '';
        $content = $_POST['content'] ?? '';
        $display_order = intval($_POST['display_order'] ?? 0);

        $stmt = $conn->prepare("INSERT INTO about_section (section_type, content, display_order) VALUES (?, ?, ?)");
        $stmt->bind_param("ssi", $section_type, $content, $display_order);

        if ($stmt->execute()) {
            echo json_encode(['success' => true, 'message' => 'About section added successfully']);
        } else {
            echo json_encode(['success' => false, 'message' => 'Error adding about section']);
        }
        $stmt->close();
        break;

    case 'PUT':
        parse_str(file_get_contents("php://input"), $put_data);
        $id = intval($put_data['id'] ?? 0);
        $section_type = $put_data['section_type'] ?? '';
        $content = $put_data['content'] ?? '';
        $display_order = intval($put_data['display_order'] ?? 0);

        $stmt = $conn->prepare("UPDATE about_section SET section_type = ?, content = ?, display_order = ? WHERE id = ?");
        $stmt->bind_param("ssii", $section_type, $content, $display_order, $id);

        if ($stmt->execute()) {
            echo json_encode(['success' => true, 'message' => 'About section updated successfully']);
        } else {
            echo json_encode(['success' => false, 'message' => 'Error updating about section']);
        }
        $stmt->close();
        break;

    case 'DELETE':
        parse_str(file_get_contents("php://input"), $delete_data);
        $id = intval($delete_data['id'] ?? 0);

        $stmt = $conn->prepare("DELETE FROM about_section WHERE id = ?");
        $stmt->bind_param("i", $id);

        if ($stmt->execute()) {
            echo json_encode(['success' => true, 'message' => 'About section deleted successfully']);
        } else {
            echo json_encode(['success' => false, 'message' => 'Error deleting about section']);
        }
        $stmt->close();
        break;
}

closeDBConnection($conn);

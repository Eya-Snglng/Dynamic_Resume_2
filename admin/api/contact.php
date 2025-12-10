<?php
require_once '../../config/database.php';
require_once '../../config/session.php';

header('Content-Type: application/json');
requireLogin();

$conn = getDBConnection();
$method = $_SERVER['REQUEST_METHOD'];

switch ($method) {
    case 'GET':
        $stmt = $conn->prepare("SELECT * FROM contact_info ORDER BY display_order, id");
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
        $type = $_POST['type'] ?? '';
        $label = $_POST['label'] ?? '';
        $value = $_POST['value'] ?? '';
        $display_order = intval($_POST['display_order'] ?? 0);

        $stmt = $conn->prepare("INSERT INTO contact_info (type, label, value, display_order) VALUES (?, ?, ?, ?)");
        $stmt->bind_param("sssi", $type, $label, $value, $display_order);

        if ($stmt->execute()) {
            echo json_encode(['success' => true, 'message' => 'Contact info added successfully']);
        } else {
            echo json_encode(['success' => false, 'message' => 'Error adding contact info']);
        }
        $stmt->close();
        break;

    case 'PUT':
        parse_str(file_get_contents("php://input"), $put_data);
        $id = intval($put_data['id'] ?? 0);
        $type = $put_data['type'] ?? '';
        $label = $put_data['label'] ?? '';
        $value = $put_data['value'] ?? '';
        $display_order = intval($put_data['display_order'] ?? 0);

        $stmt = $conn->prepare("UPDATE contact_info SET type = ?, label = ?, value = ?, display_order = ? WHERE id = ?");
        $stmt->bind_param("sssii", $type, $label, $value, $display_order, $id);

        if ($stmt->execute()) {
            echo json_encode(['success' => true, 'message' => 'Contact info updated successfully']);
        } else {
            echo json_encode(['success' => false, 'message' => 'Error updating contact info']);
        }
        $stmt->close();
        break;

    case 'DELETE':
        parse_str(file_get_contents("php://input"), $delete_data);
        $id = intval($delete_data['id'] ?? 0);

        $stmt = $conn->prepare("DELETE FROM contact_info WHERE id = ?");
        $stmt->bind_param("i", $id);

        if ($stmt->execute()) {
            echo json_encode(['success' => true, 'message' => 'Contact info deleted successfully']);
        } else {
            echo json_encode(['success' => false, 'message' => 'Error deleting contact info']);
        }
        $stmt->close();
        break;
}

closeDBConnection($conn);

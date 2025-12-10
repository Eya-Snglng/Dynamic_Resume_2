<?php
require_once '../../config/database.php';
require_once '../../config/session.php';

header('Content-Type: application/json');
requireLogin();

$conn = getDBConnection();
$method = $_SERVER['REQUEST_METHOD'];

switch ($method) {
    case 'GET':
        $stmt = $conn->prepare("SELECT * FROM work_experience ORDER BY display_order, id");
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
        $title = $_POST['title'] ?? '';
        $description = $_POST['description'] ?? '';
        $duration = $_POST['duration'] ?? '';
        $location = $_POST['location'] ?? '';
        $display_order = intval($_POST['display_order'] ?? 0);

        $stmt = $conn->prepare("INSERT INTO work_experience (title, description, duration, location, display_order) VALUES (?, ?, ?, ?, ?)");
        $stmt->bind_param("ssssi", $title, $description, $duration, $location, $display_order);

        if ($stmt->execute()) {
            echo json_encode(['success' => true, 'message' => 'Work experience added successfully']);
        } else {
            echo json_encode(['success' => false, 'message' => 'Error adding work experience']);
        }
        $stmt->close();
        break;

    case 'PUT':
        parse_str(file_get_contents("php://input"), $put_data);
        $id = intval($put_data['id'] ?? 0);
        $title = $put_data['title'] ?? '';
        $description = $put_data['description'] ?? '';
        $duration = $put_data['duration'] ?? '';
        $location = $put_data['location'] ?? '';
        $display_order = intval($put_data['display_order'] ?? 0);

        $stmt = $conn->prepare("UPDATE work_experience SET title = ?, description = ?, duration = ?, location = ?, display_order = ? WHERE id = ?");
        $stmt->bind_param("ssssii", $title, $description, $duration, $location, $display_order, $id);

        if ($stmt->execute()) {
            echo json_encode(['success' => true, 'message' => 'Work experience updated successfully']);
        } else {
            echo json_encode(['success' => false, 'message' => 'Error updating work experience']);
        }
        $stmt->close();
        break;

    case 'DELETE':
        parse_str(file_get_contents("php://input"), $delete_data);
        $id = intval($delete_data['id'] ?? 0);

        $stmt = $conn->prepare("DELETE FROM work_experience WHERE id = ?");
        $stmt->bind_param("i", $id);

        if ($stmt->execute()) {
            echo json_encode(['success' => true, 'message' => 'Work experience deleted successfully']);
        } else {
            echo json_encode(['success' => false, 'message' => 'Error deleting work experience']);
        }
        $stmt->close();
        break;
}

closeDBConnection($conn);

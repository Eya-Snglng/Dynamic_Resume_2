<?php
require_once '../../config/database.php';
require_once '../../config/session.php';

header('Content-Type: application/json');
requireLogin();

$conn = getDBConnection();
$method = $_SERVER['REQUEST_METHOD'];

switch ($method) {
    case 'GET':
        $stmt = $conn->prepare("SELECT * FROM projects ORDER BY display_order, id");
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
        $project_name = $_POST['project_name'] ?? '';
        $description = $_POST['description'] ?? '';
        $technologies = $_POST['technologies'] ?? '';
        $duration = $_POST['duration'] ?? '';
        $project_link = $_POST['project_link'] ?? '';
        $display_order = intval($_POST['display_order'] ?? 0);

        $stmt = $conn->prepare("INSERT INTO projects (project_name, description, technologies, duration, project_link, display_order) VALUES (?, ?, ?, ?, ?, ?)");
        $stmt->bind_param("sssssi", $project_name, $description, $technologies, $duration, $project_link, $display_order);

        if ($stmt->execute()) {
            echo json_encode(['success' => true, 'message' => 'Career project added successfully']);
        } else {
            echo json_encode(['success' => false, 'message' => 'Error adding career project']);
        }
        $stmt->close();
        break;

    case 'PUT':
        parse_str(file_get_contents("php://input"), $put_data);
        $id = intval($put_data['id'] ?? 0);
        $project_name = $put_data['project_name'] ?? '';
        $description = $put_data['description'] ?? '';
        $technologies = $put_data['technologies'] ?? '';
        $duration = $put_data['duration'] ?? '';
        $project_link = $put_data['project_link'] ?? '';
        $display_order = intval($put_data['display_order'] ?? 0);

        $stmt = $conn->prepare("UPDATE projects SET project_name = ?, description = ?, technologies = ?, duration = ?, project_link = ?, display_order = ? WHERE id = ?");
        $stmt->bind_param("sssssii", $project_name, $description, $technologies, $duration, $project_link, $display_order, $id);

        if ($stmt->execute()) {
            echo json_encode(['success' => true, 'message' => 'Career project updated successfully']);
        } else {
            echo json_encode(['success' => false, 'message' => 'Error updating career project']);
        }
        $stmt->close();
        break;

    case 'DELETE':
        parse_str(file_get_contents("php://input"), $delete_data);
        $id = intval($delete_data['id'] ?? 0);

        $stmt = $conn->prepare("DELETE FROM projects WHERE id = ?");
        $stmt->bind_param("i", $id);

        if ($stmt->execute()) {
            echo json_encode(['success' => true, 'message' => 'Career project deleted successfully']);
        } else {
            echo json_encode(['success' => false, 'message' => 'Error deleting career project']);
        }
        $stmt->close();
        break;
}

closeDBConnection($conn);

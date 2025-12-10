<?php
require_once '../../config/database.php';
require_once '../../config/session.php';

header('Content-Type: application/json');
requireLogin();

$conn = getDBConnection();
$method = $_SERVER['REQUEST_METHOD'];

switch ($method) {
    case 'GET':
        $stmt = $conn->prepare("SELECT * FROM skills ORDER BY display_order, id");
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
        $skill_name = $_POST['skill_name'] ?? '';
        $proficiency = intval($_POST['proficiency'] ?? 0);
        $display_order = intval($_POST['display_order'] ?? 0);

        if ($proficiency < 0 || $proficiency > 100) {
            echo json_encode(['success' => false, 'message' => 'Proficiency must be between 0 and 100']);
            break;
        }

        $stmt = $conn->prepare("INSERT INTO skills (skill_name, proficiency, display_order) VALUES (?, ?, ?)");
        $stmt->bind_param("sii", $skill_name, $proficiency, $display_order);

        if ($stmt->execute()) {
            echo json_encode(['success' => true, 'message' => 'Skill added successfully']);
        } else {
            echo json_encode(['success' => false, 'message' => 'Error adding skill']);
        }
        $stmt->close();
        break;

    case 'PUT':
        parse_str(file_get_contents("php://input"), $put_data);
        $id = intval($put_data['id'] ?? 0);
        $skill_name = $put_data['skill_name'] ?? '';
        $proficiency = intval($put_data['proficiency'] ?? 0);
        $display_order = intval($put_data['display_order'] ?? 0);

        if ($proficiency < 0 || $proficiency > 100) {
            echo json_encode(['success' => false, 'message' => 'Proficiency must be between 0 and 100']);
            break;
        }

        $stmt = $conn->prepare("UPDATE skills SET skill_name = ?, proficiency = ?, display_order = ? WHERE id = ?");
        $stmt->bind_param("siii", $skill_name, $proficiency, $display_order, $id);

        if ($stmt->execute()) {
            echo json_encode(['success' => true, 'message' => 'Skill updated successfully']);
        } else {
            echo json_encode(['success' => false, 'message' => 'Error updating skill']);
        }
        $stmt->close();
        break;

    case 'DELETE':
        parse_str(file_get_contents("php://input"), $delete_data);
        $id = intval($delete_data['id'] ?? 0);

        $stmt = $conn->prepare("DELETE FROM skills WHERE id = ?");
        $stmt->bind_param("i", $id);

        if ($stmt->execute()) {
            echo json_encode(['success' => true, 'message' => 'Skill deleted successfully']);
        } else {
            echo json_encode(['success' => false, 'message' => 'Error deleting skill']);
        }
        $stmt->close();
        break;
}

closeDBConnection($conn);

<?php
require_once '../../config/database.php';
require_once '../../config/session.php';

header('Content-Type: application/json');
requireLogin();

$conn = getDBConnection();
$method = $_SERVER['REQUEST_METHOD'];

switch ($method) {
    case 'GET':
        $stmt = $conn->prepare("SELECT * FROM education_certifications ORDER BY display_order, id");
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
        $title = $_POST['title'] ?? '';
        $description = $_POST['description'] ?? '';
        $date_issued = $_POST['date_issued'] ?? '';
        $institution = $_POST['institution'] ?? '';
        $display_order = intval($_POST['display_order'] ?? 0);

        $stmt = $conn->prepare("INSERT INTO education_certifications (type, title, description, date_issued, institution, display_order) VALUES (?, ?, ?, ?, ?, ?)");
        $stmt->bind_param("sssssi", $type, $title, $description, $date_issued, $institution, $display_order);

        if ($stmt->execute()) {
            echo json_encode(['success' => true, 'message' => 'Education/Certification added successfully']);
        } else {
            echo json_encode(['success' => false, 'message' => 'Error adding education/certification']);
        }
        $stmt->close();
        break;

    case 'PUT':
        parse_str(file_get_contents("php://input"), $put_data);
        $id = intval($put_data['id'] ?? 0);
        $type = $put_data['type'] ?? '';
        $title = $put_data['title'] ?? '';
        $description = $put_data['description'] ?? '';
        $date_issued = $put_data['date_issued'] ?? '';
        $institution = $put_data['institution'] ?? '';
        $display_order = intval($put_data['display_order'] ?? 0);

        $stmt = $conn->prepare("UPDATE education_certifications SET type = ?, title = ?, description = ?, date_issued = ?, institution = ?, display_order = ? WHERE id = ?");
        $stmt->bind_param("sssssii", $type, $title, $description, $date_issued, $institution, $display_order, $id);

        if ($stmt->execute()) {
            echo json_encode(['success' => true, 'message' => 'Education/Certification updated successfully']);
        } else {
            echo json_encode(['success' => false, 'message' => 'Error updating education/certification']);
        }
        $stmt->close();
        break;

    case 'DELETE':
        parse_str(file_get_contents("php://input"), $delete_data);
        $id = intval($delete_data['id'] ?? 0);

        $stmt = $conn->prepare("DELETE FROM education_certifications WHERE id = ?");
        $stmt->bind_param("i", $id);

        if ($stmt->execute()) {
            echo json_encode(['success' => true, 'message' => 'Education/Certification deleted successfully']);
        } else {
            echo json_encode(['success' => false, 'message' => 'Error deleting education/certification']);
        }
        $stmt->close();
        break;
}

closeDBConnection($conn);

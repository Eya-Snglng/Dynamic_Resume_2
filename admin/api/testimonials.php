<?php
require_once '../../config/database.php';
require_once '../../config/session.php';

header('Content-Type: application/json');
requireLogin();

$conn = getDBConnection();
$method = $_SERVER['REQUEST_METHOD'];

switch ($method) {
    case 'GET':
        $stmt = $conn->prepare("SELECT * FROM testimonials ORDER BY display_order, id");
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
        $name = $_POST['name'] ?? '';
        $role = $_POST['role'] ?? '';
        $company = $_POST['company'] ?? '';
        $content = $_POST['content'] ?? '';
        $avatar_url = $_POST['avatar_url'] ?? '';
        $display_order = intval($_POST['display_order'] ?? 0);

        $stmt = $conn->prepare("INSERT INTO testimonials (name, role, company, content, avatar_url, display_order) VALUES (?, ?, ?, ?, ?, ?)");
        $stmt->bind_param("sssssi", $name, $role, $company, $content, $avatar_url, $display_order);

        if ($stmt->execute()) {
            echo json_encode(['success' => true, 'message' => 'Testimonial added successfully']);
        } else {
            echo json_encode(['success' => false, 'message' => 'Error adding testimonial']);
        }
        $stmt->close();
        break;

    case 'PUT':
        parse_str(file_get_contents("php://input"), $put_data);
        $id = intval($put_data['id'] ?? 0);
        $name = $put_data['name'] ?? '';
        $role = $put_data['role'] ?? '';
        $company = $put_data['company'] ?? '';
        $content = $put_data['content'] ?? '';
        $avatar_url = $put_data['avatar_url'] ?? '';
        $display_order = intval($put_data['display_order'] ?? 0);

        $stmt = $conn->prepare("UPDATE testimonials SET name = ?, role = ?, company = ?, content = ?, avatar_url = ?, display_order = ? WHERE id = ?");
        $stmt->bind_param("sssssii", $name, $role, $company, $content, $avatar_url, $display_order, $id);

        if ($stmt->execute()) {
            echo json_encode(['success' => true, 'message' => 'Testimonial updated successfully']);
        } else {
            echo json_encode(['success' => false, 'message' => 'Error updating testimonial']);
        }
        $stmt->close();
        break;

    case 'DELETE':
        parse_str(file_get_contents("php://input"), $delete_data);
        $id = intval($delete_data['id'] ?? 0);

        $stmt = $conn->prepare("DELETE FROM testimonials WHERE id = ?");
        $stmt->bind_param("i", $id);

        if ($stmt->execute()) {
            echo json_encode(['success' => true, 'message' => 'Testimonial deleted successfully']);
        } else {
            echo json_encode(['success' => false, 'message' => 'Error deleting testimonial']);
        }
        $stmt->close();
        break;
}

closeDBConnection($conn);

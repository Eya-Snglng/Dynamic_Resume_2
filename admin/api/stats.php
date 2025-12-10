<?php
require_once '../../config/database.php';
require_once '../../config/session.php';

header('Content-Type: application/json');
requireLogin();

$conn = getDBConnection();
$method = $_SERVER['REQUEST_METHOD'];

switch ($method) {
    case 'GET':
        $stmt = $conn->prepare("SELECT * FROM stats ORDER BY display_order, id");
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
        $stat_name = $_POST['stat_name'] ?? '';
        $stat_value = intval($_POST['stat_value'] ?? 0);
        $display_order = intval($_POST['display_order'] ?? 0);
        $is_highlighted = isset($_POST['is_highlighted']) ? 1 : 0;

        $stmt = $conn->prepare("INSERT INTO stats (stat_name, stat_value, display_order, is_highlighted) VALUES (?, ?, ?, ?)");
        $stmt->bind_param("siii", $stat_name, $stat_value, $display_order, $is_highlighted);

        if ($stmt->execute()) {
            echo json_encode(['success' => true, 'message' => 'Statistic added successfully']);
        } else {
            echo json_encode(['success' => false, 'message' => 'Error adding statistic']);
        }
        $stmt->close();
        break;

    case 'PUT':
        parse_str(file_get_contents("php://input"), $put_data);
        $id = intval($put_data['id'] ?? 0);
        $stat_name = $put_data['stat_name'] ?? '';
        $stat_value = intval($put_data['stat_value'] ?? 0);
        $display_order = intval($put_data['display_order'] ?? 0);
        $is_highlighted = isset($put_data['is_highlighted']) ? 1 : 0;

        $stmt = $conn->prepare("UPDATE stats SET stat_name = ?, stat_value = ?, display_order = ?, is_highlighted = ? WHERE id = ?");
        $stmt->bind_param("siiii", $stat_name, $stat_value, $display_order, $is_highlighted, $id);

        if ($stmt->execute()) {
            echo json_encode(['success' => true, 'message' => 'Statistic updated successfully']);
        } else {
            echo json_encode(['success' => false, 'message' => 'Error updating statistic']);
        }
        $stmt->close();
        break;

    case 'DELETE':
        parse_str(file_get_contents("php://input"), $delete_data);
        $id = intval($delete_data['id'] ?? 0);

        $stmt = $conn->prepare("DELETE FROM stats WHERE id = ?");
        $stmt->bind_param("i", $id);

        if ($stmt->execute()) {
            echo json_encode(['success' => true, 'message' => 'Statistic deleted successfully']);
        } else {
            echo json_encode(['success' => false, 'message' => 'Error deleting statistic']);
        }
        $stmt->close();
        break;
}

closeDBConnection($conn);

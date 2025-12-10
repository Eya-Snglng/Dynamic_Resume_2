<?php
require_once '../../config/database.php';

header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');

$conn = getDBConnection();
$stmt = $conn->prepare("SELECT * FROM education_certifications ORDER BY display_order, id");
$stmt->execute();
$result = $stmt->get_result();
$data = [];
while ($row = $result->fetch_assoc()) {
    $data[] = $row;
}
echo json_encode(['success' => true, 'data' => $data]);
$stmt->close();
closeDBConnection($conn);

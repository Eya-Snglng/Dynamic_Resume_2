<?php
require_once '../../config/database.php';

header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');

$conn = getDBConnection();
$stmt = $conn->prepare("SELECT file_path FROM media WHERE is_cover = TRUE LIMIT 1");
$stmt->execute();
$result = $stmt->get_result();
$data = null;
if ($row = $result->fetch_assoc()) {
    $data = $row;
}
echo json_encode(['success' => true, 'data' => $data]);
$stmt->close();
closeDBConnection($conn);

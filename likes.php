<?php
// likes.php

$likesFile = "likes.json";

// Récupère les données JSON
if (!file_exists($likesFile)) {
    file_put_contents($likesFile, json_encode([]));
}

$data = json_decode(file_get_contents($likesFile), true);

// Action GET : récupérer les likes
if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    echo json_encode($data);
    exit;
}

// Action POST : incrémenter un like
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $input = json_decode(file_get_contents('php://input'), true);
    $model = $input['model'] ?? null;

    if ($model) {
        if (!isset($data[$model])) {
            $data[$model] = 0;
        }
        $data[$model]++;
        file_put_contents($likesFile, json_encode($data));
        echo json_encode(['likes' => $data[$model]]);
    } else {
        http_response_code(400);
        echo json_encode(["error" => "Modèle non spécifié"]);
    }
    exit;
}
?>

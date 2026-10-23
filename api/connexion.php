<?php

header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");

$serveur = "localhost";
$base = "tardc";
$user = "root";
$password = "";

try {

    $connexion = new PDO(
        "mysql:host=$serveur;dbname=$base;charset=utf8mb4",
        $user,
        $password
    );

    $connexion->setAttribute(
        PDO::ATTR_ERRMODE,
        PDO::ERRMODE_EXCEPTION
    );

} catch(PDOException $e){

    echo json_encode([
        "success" => false,
        "erreur" => $e->getMessage()
    ]);

    exit;

}

?>
<?php

require_once "connexion.php";

header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");

$method = $_SERVER["REQUEST_METHOD"];


/*
====================================
   AFFICHER LES ACTUALITÉS
   GET
====================================
*/

if ($method === "GET") {

    $sql = "SELECT * FROM actualites ORDER BY date_publication DESC";

    $stmt = $connexion->prepare($sql);
    $stmt->execute();

    echo json_encode([
        "success" => true,
        "data" => $stmt->fetchAll(PDO::FETCH_ASSOC)
    ]);

    exit;
}


/*
====================================
   AJOUTER UNE ACTUALITÉ
   POST
====================================
*/

if ($method === "POST") {

    $data = json_decode(file_get_contents("php://input"), true);


    $sql = "INSERT INTO actualites 
    (titre, tag, date_publication, image, texte)
    VALUES
    (:titre, :tag, :date, :image, :texte)";


    $stmt = $connexion->prepare($sql);


    $stmt->execute([
        ":titre" => $data["titre"],
        ":tag" => $data["tag"],
        ":date" => $data["date_publication"],
        ":image" => $data["image"],
        ":texte" => $data["texte"]
    ]);


    echo json_encode([
        "success" => true,
        "message" => "Actualité ajoutée"
    ]);

    exit;
}



/*
====================================
   MODIFIER UNE ACTUALITÉ
   PUT
====================================
*/

if ($method === "PUT") {


    $data = json_decode(file_get_contents("php://input"), true);


    $sql = "UPDATE actualites SET
    titre=:titre,
    tag=:tag,
    date_publication=:date,
    image=:image,
    texte=:texte
    WHERE id=:id";


    $stmt = $connexion->prepare($sql);


    $stmt->execute([

        ":titre" => $data["titre"],
        ":tag" => $data["tag"],
        ":date" => $data["date_publication"],
        ":image" => $data["image"],
        ":texte" => $data["texte"],
        ":id" => $data["id"]

    ]);


    echo json_encode([
        "success"=>true,
        "message"=>"Actualité modifiée"
    ]);

    exit;
}




/*
====================================
   SUPPRIMER UNE ACTUALITÉ
   DELETE
====================================
*/

if ($method === "DELETE") {


    $id = $_GET["id"];


    $stmt = $connexion->prepare(
        "DELETE FROM actualites WHERE id=?"
    );


    $stmt->execute([$id]);


    echo json_encode([
        "success"=>true,
        "message"=>"Actualité supprimée"
    ]);

    exit;
}



echo json_encode([
    "success"=>false,
    "message"=>"Méthode non autorisée"
]);

?>
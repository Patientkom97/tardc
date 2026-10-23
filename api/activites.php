<?php

include "connexion.php";

header("Content-Type: application/json");

$method = $_SERVER['REQUEST_METHOD'];


// Afficher les activités
if($method == "GET"){

    $sql = "SELECT * FROM activites ORDER BY id DESC";

    $result = $conn->query($sql);

    $activites = [];

    while($row = $result->fetch_assoc()){
        $activites[] = $row;
    }

    echo json_encode($activites);
}



// Ajouter une activité
if($method == "POST"){

    $data = json_decode(file_get_contents("php://input"), true);


    $titre = $data["titre"];
    $categorie = $data["categorie"];
    $description = $data["description"];
    $image = $data["image"];


    $sql = "INSERT INTO activites
    (titre,categorie,description,image)

    VALUES
    ('$titre','$categorie','$description','$image')";


    if($conn->query($sql)){

        echo json_encode([
            "success"=>true,
            "message"=>"Activité créée"
        ]);

    }else{

        echo json_encode([
            "success"=>false
        ]);
    }

}


// Supprimer
if($method=="DELETE"){

    $id=$_GET["id"];

    $sql="DELETE FROM activites WHERE id=$id";

    $conn->query($sql);

    echo json_encode([
        "success"=>true
    ]);

}

?>
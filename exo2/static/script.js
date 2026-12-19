
let httpRequest;

function getData() {
    // Etape 1 : creer l'objet XMLHttpRequest
    httpRequest = new XMLHttpRequest();

    // Etape 2 : preparer la requete
    httpRequest.onreadystatechange = doAfficherData;
    httpRequest.open("GET", "/getData", true);

    // Etape 3 : envoyer la requete
    httpRequest.send();
}

function doAfficherData() {
    if (httpRequest.readyState === XMLHttpRequest.DONE) {
        if (httpRequest.status === 200) {

            // Recuperer et convertir la reponse JSON
            let response = httpRequest.responseText;
            let persons = JSON.parse(response);

            // Creer et remplir le tableau
            let table = createTable();

            for (let person of persons) {
                insertTow(person, table);
            }

            // Afficher le tableau
            let zone = document.getElementById("resultat");
            zone.innerHTML = "";
            zone.appendChild(table);

        } else {
            alert("Erreur lors de la requete !");
        }
    }
}

function createTable() {
    // Creer le tableau
    let table = document.createElement("table");
    table.setAttribute("border", 1);
    table.setAttribute("bordercolor", "black");

    // Creer la ligne d'entete
    let row = document.createElement("tr");

    let th_id = document.createElement("th");
    let th_nom = document.createElement("th");
    let th_prenom = document.createElement("th");
    let th_points = document.createElement("th");

    th_id.innerText = "No";
    th_nom.innerText = "Nom";
    th_prenom.innerText = "Prenom";
    th_points.innerText = "Points";

    row.append(th_id);
    row.append(th_nom);
    row.append(th_prenom);
    row.append(th_points);

    table.append(row);

    return table;
}

function insertTow(person, table) {
    let row = document.createElement("tr");

    let td_id = document.createElement("td");
    let td_nom = document.createElement("td");
    let td_prenom = document.createElement("td");
    let td_points = document.createElement("td");

    td_id.innerText = table.rows.length;
    td_nom.innerText = person.nom;
    td_prenom.innerText = person.prenom;
    td_points.innerText = person.points;

    row.append(td_id);
    row.append(td_nom);
    row.append(td_prenom);
    row.append(td_points);

    table.append(row);
}

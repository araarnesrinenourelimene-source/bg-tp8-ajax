// Variables utilisées dans le script
let httpRequest;        // Requête envoyée au serveur
let persons = [];       // Liste des personnes
let lignes = 0;         // Nombre de lignes affichées
let total_points = 0;   // Total des points

// Initialisation de la page
init();

function init() {
    // Charger les données au démarrage
    getPersons();
}

// Actualiser le tableau
function actualiser() {
    getPersons();
}

// Récupérer la liste des personnes
function getPersons() {
    httpRequest = new XMLHttpRequest();
    httpRequest.open('GET', '/api/persons');
    httpRequest.onreadystatechange = doAfficherPersons;
    httpRequest.send();
}

function doAfficherPersons() {
    // Vérifier que la requête est terminée
    if (httpRequest.readyState === XMLHttpRequest.DONE) {

        // Vérifier la réponse du serveur
        if (httpRequest.status === 200) {

            const table = document.getElementsByTagName("table")[0];
            const rows = table.getElementsByClassName("row");

            // Supprimer les anciennes lignes
            while (rows.length > 0) {
                rows[0].remove();
            }

            // Réinitialiser les compteurs
            lignes = 0;
            total_points = 0;

            // Lire les données reçues
            let reponse = httpRequest.responseText;

            // Convertir la réponse JSON en tableau
            persons = JSON.parse(reponse);

            // Afficher chaque personne
            for (let person of persons) {
                doInsert(person.id, person.nom, person.prenom, person.points);
            }
        } else {
            // Signaler un problème de récupération
            alert('Petit soucis!');
        }
    }
}

// Ajouter une personne au tableau
function doInsert(id, nom, prenom, points) {
    lignes++;

    // Calculer le total des points
    total_points = total_points + Number(points);

    doInsertRowTable(id, nom, prenom, points);
    update_summary();
}

function doInsertRowTable(id, nom, prenom, points) {
    const table = document.getElementsByTagName("table")[0];

    // Créer une nouvelle ligne
    const row = document.createElement("tr");
    row.className = "row";

    // Préparer les différentes cellules
    const td_id     = document.createElement("td");
    const td_nom    = document.createElement("td");
    const td_prenom = document.createElement("td");
    const td_points = document.createElement("td");
    const td_select = document.createElement("td");

    td_id.className     = "col_number";
    td_nom.className    = "col_text";
    td_prenom.className = "col_text";
    td_points.className = "col_number";
    td_select.className = "col_chkbox";

    // Remplir les cellules avec les informations
    td_id.textContent     = id;
    td_nom.textContent    = nom;
    td_prenom.textContent = prenom;
    td_points.textContent = points;

    // Créer la case à cocher
    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    td_select.append(checkbox);

    // Ajouter les cellules à la ligne
    row.append(td_id);
    row.append(td_nom);
    row.append(td_prenom);
    row.append(td_points);
    row.append(td_select);

    // Insérer la ligne dans le tableau
    table.append(row);
}

function update_summary() {
    // Mettre à jour le résumé du tableau
    document.getElementById("p1").textContent = lignes + " ligne(s)";
    document.getElementById("p3").textContent = "Total point(s)= " + total_points;
}

// Ajouter une personne avec une requête POST
function doNewData() {
    const elt_nom    = document.getElementById("form_nom");
    const elt_prenom = document.getElementById("form_prenom");
    const elt_points = document.getElementById("form_points");

    const nom    = elt_nom.value;
    const prenom = elt_prenom.value;
    const points = parseInt(elt_points.value);

    // Vérifier les champs du formulaire
    if (nom == "" || prenom == "" || Number.isNaN(points))
        alert("Formulaire incomplet !");
    else {

        httpRequest = new XMLHttpRequest();
        httpRequest.open("POST", "/api/persons");

        // Indiquer le type des données envoyées
        httpRequest.setRequestHeader("Content-Type", "application/x-www-form-urlencoded");

        // Traiter la réponse du serveur
        httpRequest.onreadystatechange = function () {
            if (httpRequest.readyState === 4 && httpRequest.status === 201) {
                const resp = JSON.parse(httpRequest.response);

                // Récupérer l'id de la nouvelle personne
                const id = resp[0]["id"];

                // Ajouter la personne directement au tableau
                doInsert(id, nom, prenom, points);
                persons.push({id, nom, prenom, points});
            }
        };

        // Préparer les données du formulaire
        const data = "valNom=" + encodeURIComponent(nom)
                   + "&valPrenom=" + encodeURIComponent(prenom)
                   + "&valPoints=" + points;

        httpRequest.send(data);

        // Vider le formulaire
        elt_nom.value = "";
        elt_prenom.value = "";
        elt_points.value = "";
    }
}
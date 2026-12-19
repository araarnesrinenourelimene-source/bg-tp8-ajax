// Variables utilisées dans le script
let httpRequest;
let persons = [];
let lignes = 0;
let total_points = 0;

// Lancer init() au chargement de la page
init();

function init() {
    // Charger les personnes dès l'ouverture de la page
    getPersons();
}

// Bouton Actualiser
function actualiser() {
    // Récupérer à nouveau les données du serveur
    getPersons();
}

// GET /api/persons
function getPersons() {
    // Envoyer une requête pour récupérer les personnes
    httpRequest = new XMLHttpRequest();
    httpRequest.open('GET', '/api/persons');
    httpRequest.onreadystatechange = doAfficherPersons;
    httpRequest.send();
}

function doAfficherPersons() {
    // Attendre la fin de la requête
    if (httpRequest.readyState === XMLHttpRequest.DONE) {

        // Vérifier si le serveur a répondu correctement
        if (httpRequest.status === 200) {

            // Supprimer les anciennes lignes du tableau
            const table = document.getElementsByTagName("table")[0];
            const rows = table.getElementsByClassName("row");

            // Supprimer les lignes une par une
            while (rows.length > 0) {
                rows[0].remove();
            }

            // Remettre les compteurs à zéro
            lignes = 0;
            total_points = 0;

            // Récupérer les données envoyées par le serveur
            let reponse = httpRequest.responseText;

            // Transformer le JSON en tableau JavaScript
            persons = JSON.parse(reponse);

            // Afficher chaque personne dans le tableau
            for (let person of persons) {
                doInsert(person.id, person.nom, person.prenom, person.points);
            }
        } else {
            // Afficher un message si la récupération échoue
            alert('Petit soucis!');
        }
    }
}

// Fonctions pour afficher les personnes
function doInsert(id, nom, prenom, points) {
    lignes++;

    total_points = total_points + Number(points);

    doInsertRowTable(id, nom, prenom, points);
    update_summary();
}

function doInsertRowTable(id, nom, prenom, points) {
    const table = document.getElementsByTagName("table")[0];

    // Créer une nouvelle ligne dans le tableau
    const row = document.createElement("tr");
    row.className = "row";

    // Créer les six cellules de la ligne
    const col1 = document.createElement("td");
    const col2 = document.createElement("td");
    const col3 = document.createElement("td");
    const col4 = document.createElement("td");
    const col5 = document.createElement("td");
    const col6 = document.createElement("td");

    col1.textContent = id;
    col2.textContent = nom;
    col3.textContent = prenom;
    col4.textContent = points;

    // Ajouter une case à cocher
    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    col5.append(checkbox);

    // Créer le bouton Edit
    const btnEdit = document.createElement("button");
    btnEdit.innerText = "Edit";
    btnEdit.onclick = function () {
        // Envoyer le bouton à editRow pour retrouver la ligne
        editRow(btnEdit);
    };
    col6.append(btnEdit);

    col1.setAttribute("class", "col_number");
    col2.setAttribute("class", "col_text");
    col3.setAttribute("class", "col_text");
    col4.setAttribute("class", "col_number");
    col5.setAttribute("class", "col_chkbox");
    col6.setAttribute("class", "col_edit");

    row.append(col1);
    row.append(col2);
    row.append(col3);
    row.append(col4);
    row.append(col5);
    row.append(col6);

    table.append(row);
}

function update_summary() {
    document.getElementById("p1").textContent = lignes + " ligne(s)";
    document.getElementById("p3").textContent = "Total point(s)= " + total_points;
}

// Bouton Ajouter : POST /api/persons
function doNewData() {
    const elt_nom    = document.getElementById("form_nom");
    const elt_prenom = document.getElementById("form_prenom");
    const elt_points = document.getElementById("form_points");

    const nom    = elt_nom.value;
    const prenom = elt_prenom.value;
    const points = parseInt(elt_points.value);

    // Vérifier que tous les champs sont remplis
    if (nom == "" || prenom == "" || Number.isNaN(points))
        alert("Formulaire incomplet !");
    else {

        httpRequest = new XMLHttpRequest();
        httpRequest.open("POST", "/api/persons");
        httpRequest.setRequestHeader("Content-Type", "application/x-www-form-urlencoded");

        httpRequest.onreadystatechange = function () {
            if (httpRequest.readyState === 4 && httpRequest.status === 201) {
                const resp = JSON.parse(httpRequest.response);

                // Récupérer l'identifiant envoyé par le serveur
                const id = resp[0]["id"];
                doInsert(id, nom, prenom, points);
                persons.push({id, nom, prenom, points});
            }
        };

        // Préparer les données à envoyer
        const data = "valNom=" + encodeURIComponent(nom)
                   + "&valPrenom=" + encodeURIComponent(prenom)
                   + "&valPoints=" + points;

        httpRequest.send(data);

        // Vider les champs après l'ajout
        elt_nom.value = "";
        elt_prenom.value = "";
        elt_points.value = "";
    }
}

// Afficher le contenu du tableau dans la console
function consoleTableau() {
    console.log(persons);
}

// Bouton Supprimer
function deleteRow() {
    if (confirm('Voulez-vous vraiment supprimer les lignes ?')) {
        const table = document.getElementsByTagName("table")[0];
        const rows = table.getElementsByClassName("row");
        let i = 0;

        while (i < rows.length) {
            // Vérifier si la case de la 5e colonne est cochée
            if (rows[i].childNodes[4].firstChild.checked) {
                total_points = total_points - parseInt(rows[i].childNodes[3].textContent);

                // Récupérer l'identifiant de la personne
                const id = parseInt(rows[i].firstChild.textContent);
                deletePerson(id);

                rows[i].remove();
                persons.splice(i, 1);
                i--;
                lignes--;
            }
            i++;
        }

        alert("Ligne(s) supprimée(s) avec succès !");
        update_summary();
    }
}

function deletePerson(id) {
    // Envoyer une requête DELETE pour supprimer la personne
    httpRequest = new XMLHttpRequest();
    httpRequest.open('DELETE', '/api/persons/' + id);
    httpRequest.send();
}

// Modifier une ligne
function editRow(btnEdit) {

    // Afficher le formulaire de modification
    document.getElementById("form_edit_container").hidden = false;

    // Masquer le formulaire d'ajout
    document.getElementById("form_container").hidden = true;

    // Retrouver la ligne à partir du bouton Edit
    const tr = btnEdit.parentNode.parentNode;

    // Récupérer les cellules de la ligne
    const td_id     = tr.childNodes[0];
    const td_nom    = tr.childNodes[1];
    const td_prenom = tr.childNodes[2];
    const td_points = tr.childNodes[3];

    // Récupérer les champs du formulaire de modification
    const elt_id     = document.getElementById("form_edit_id");
    const elt_nom    = document.getElementById("form_edit_nom");
    const elt_prenom = document.getElementById("form_edit_prenom");
    const elt_points = document.getElementById("form_edit_points");

    // Remplir le formulaire avec les anciennes valeurs
    elt_id.value     = td_id.textContent;
    elt_nom.value    = td_nom.textContent;
    elt_prenom.value = td_prenom.textContent;
    elt_points.value = td_points.textContent;
}

function annulerEdit() {
    document.getElementById("form_edit_container").hidden = true;
    document.getElementById("form_container").hidden = false;
}

function doEditData() {
    // Récupérer les champs du formulaire
    const elt_id     = document.getElementById("form_edit_id");
    const elt_nom    = document.getElementById("form_edit_nom");
    const elt_prenom = document.getElementById("form_edit_prenom");
    const elt_points = document.getElementById("form_edit_points");

    // Lire les valeurs saisies
    const id     = elt_id.value;
    const nom    = elt_nom.value;
    const prenom = elt_prenom.value;
    const points = parseInt(elt_points.value);

    // Vérifier les informations saisies
    if (nom == "" || prenom == "" || Number.isNaN(points))
        alert("Formulaire incomplet !");
    else {
        // Envoyer les nouvelles données avec PUT
        const req = new XMLHttpRequest();
        req.open("PUT", "/api/persons/" + id);
        req.setRequestHeader("Content-Type", "application/x-www-form-urlencoded");

        // Actualiser le tableau après la modification
        req.onreadystatechange = function () {
            if (req.readyState === 4 && req.status === 200) {
                actualiser();
            }
        };

        const data = "valNom=" + encodeURIComponent(nom)
                   + "&valPrenom=" + encodeURIComponent(prenom)
                   + "&valPoints=" + points;

        req.send(data);

        // Effacer les champs du formulaire
        elt_id.value = "";
        elt_nom.value = "";
        elt_prenom.value = "";
        elt_points.value = "";

        // Revenir au formulaire d'ajout
        document.getElementById("form_edit_container").hidden = true;
        document.getElementById("form_container").hidden = false;
    }
}
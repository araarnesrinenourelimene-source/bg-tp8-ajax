
from flask import Flask, request, jsonify, make_response, render_template
from flaskext.mysql import MySQL

app = Flask(__name__)

# Configuration de la base de données
mysql = MySQL()
app.config['MYSQL_DATABASE_HOST'] = 'localhost'
app.config['MYSQL_DATABASE_PORT'] = 3306
app.config['MYSQL_DATABASE_USER'] = 'root'
app.config['MYSQL_DATABASE_PASSWORD'] = 'pass_root'
app.config['MYSQL_DATABASE_DB'] = 'db_persons'
mysql.init_app(app)


# Afficher la page principale
@app.route('/')
def index():
    return render_template('index.html')


# Récupérer toutes les personnes
@app.route('/api/persons', methods=["GET"])
def selectPersons():
    # Ouvrir la connexion à MySQL
    conn = mysql.connect()
    cursor = conn.cursor()

    # Lire les informations de la table PERSON
    cursor.execute("SELECT id, nom, prenom, points from PERSON")

    # Récupérer les résultats et les noms des colonnes
    data = cursor.fetchall()
    row_headers = [x[0] for x in cursor.description]

    cursor.close()

    # Organiser les résultats sous forme de JSON
    json_data = []
    for result in data:
        json_data.append(dict(zip(row_headers, result)))

    # Retourner la liste des personnes
    return make_response(jsonify(json_data), 200)


# Ajouter une nouvelle personne
@app.route('/api/persons', methods=["POST"])
def insertPerson():
    # Lire les valeurs envoyées par le formulaire
    nom = request.form["valNom"]
    prenom = request.form["valPrenom"]
    points = request.form["valPoints"]

    # Ouvrir la connexion à MySQL
    conn = mysql.connect()
    cursor = conn.cursor()

    # Chercher le dernier identifiant utilisé
    cursor.execute("SELECT max(id) from PERSON")
    max_ID = cursor.fetchall()[0][0]
    new_ID = (max_ID or 0) + 1

    # Enregistrer la nouvelle personne
    cursor.execute(
        "INSERT INTO person (id, nom, prenom, points) VALUES (%s, %s, %s, %s)",
        (new_ID, nom, prenom, points)
    )

    # Valider l'ajout dans la base
    conn.commit()
    cursor.close()

    # Retourner l'identifiant créé
    json_data = [{'id': int(new_ID)}]

    return make_response(jsonify(json_data), 201)


# Modifier les informations d'une personne
@app.route('/api/persons/<string:id>', methods=["PUT"])
def updatePerson(id):
    # Lire les nouvelles valeurs du formulaire
    nom = request.form["valNom"]
    prenom = request.form["valPrenom"]
    points = request.form["valPoints"]

    # Ouvrir la connexion à MySQL
    conn = mysql.connect()
    cursor = conn.cursor()

    # Mettre à jour les informations de la personne
    cursor.execute(
        "UPDATE person set nom = %s, prenom = %s, points = %s where id = %s",
        (nom, prenom, points, id)
    )

    # Valider les modifications
    conn.commit()
    cursor.close()

    return make_response("Record updated", 200)


# Supprimer une personne
@app.route('/api/persons/<string:id>', methods=["DELETE"])
def deletePerson(id):
    # Ouvrir la connexion à MySQL
    conn = mysql.connect()
    cursor = conn.cursor()

    # Supprimer la personne choisie
    cursor.execute("DELETE FROM person where id = %s", (id,))
    conn.commit()
    cursor.close()

    return make_response("Record deleted", 204)


if __name__ == '__main__':
    app.run(port=5000)

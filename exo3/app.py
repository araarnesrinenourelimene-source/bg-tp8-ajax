
from flask import Flask, request, jsonify, make_response
from flaskext.mysql import MySQL

app = Flask(__name__)

# Connexion à MySQL
mysql = MySQL()
app.config['MYSQL_DATABASE_HOST'] = 'localhost'
app.config['MYSQL_DATABASE_PORT'] = 3306
app.config['MYSQL_DATABASE_USER'] = 'root'
app.config['MYSQL_DATABASE_PASSWORD'] = 'pass_root'
app.config['MYSQL_DATABASE_DB'] = 'db_persons'
mysql.init_app(app)


# Afficher toutes les personnes
@app.route('/api/persons', methods=['GET'])
def selectPersons():
    conn = mysql.connect()
    cursor = conn.cursor()

    cursor.execute("SELECT id, nom, prenom, points FROM PERSON")
    data = cursor.fetchall()
    headers = [column[0] for column in cursor.description]

    persons = []
    for row in data:
        persons.append(dict(zip(headers, row)))

    cursor.close()
    conn.close()

    return make_response(jsonify(persons), 200)


# Ajouter une personne
@app.route('/api/persons', methods=['POST'])
def insertPerson():
    nom = request.form['valNom']
    prenom = request.form['valPrenom']
    points = request.form['valPoints']

    conn = mysql.connect()
    cursor = conn.cursor()

    cursor.execute("SELECT MAX(id) FROM PERSON")
    max_id = cursor.fetchone()[0]
    new_id = (max_id or 0) + 1

    cursor.execute(
        "INSERT INTO PERSON (id, nom, prenom, points) VALUES (%s, %s, %s, %s)",
        (new_id, nom, prenom, points)
    )

    conn.commit()
    cursor.close()
    conn.close()

    return make_response(jsonify([{'id': new_id}]), 201)


# Modifier une personne
@app.route('/api/persons/<string:id>', methods=['PUT'])
def updatePerson(id):
    nom = request.form['valNom']
    prenom = request.form['valPrenom']
    points = request.form['valPoints']

    conn = mysql.connect()
    cursor = conn.cursor()

    cursor.execute(
        "UPDATE PERSON SET nom = %s, prenom = %s, points = %s WHERE id = %s",
        (nom, prenom, points, id)
    )

    conn.commit()
    cursor.close()
    conn.close()

    return make_response("Record updated", 200)


# Supprimer une personne
@app.route('/api/persons/<string:id>', methods=['DELETE'])
def deletePerson(id):
    conn = mysql.connect()
    cursor = conn.cursor()

    cursor.execute("DELETE FROM PERSON WHERE id = %s", (id,))
    conn.commit()

    cursor.close()
    conn.close()

    return make_response('', 204)


if __name__ == '__main__':
    app.run(port=5000, debug=True)

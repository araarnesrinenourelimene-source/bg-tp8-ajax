
from flask import Flask, render_template
import json
app = Flask(__name__)

# Liste des personnes
PERSONS = [
    {"nom": "JOHN", "prenom": "DOE", "points": 15},
    {"nom": "BOB", "prenom": "CARLTON", "points": 9},
    {"nom": "RAYANE", "prenom": "SMITH", "points": 13}
]

# Page principale
@app.route('/')
def index():
    return render_template("index.html")

# Retourner les personnes au format JSON
@app.route('/getData')
def getData():
    persons_JSON=json.dumps(PERSONS)
    return persons_JSON

if __name__ == '__main__':
    app.run(debug=True, port=5000)

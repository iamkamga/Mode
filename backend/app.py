from flask import Flask, request, jsonify, session
from flask_cors import CORS
from config import SQLALCHEMY_DATABASE_URI, SQLALCHEMY_TRACK_MODIFICATIONS, SECRET_KEY
from models import db, User
import bcrypt

app = Flask(__name__)
app.config['SQLALCHEMY_DATABASE_URI'] = SQLALCHEMY_DATABASE_URI
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = SQLALCHEMY_TRACK_MODIFICATIONS
app.secret_key = SECRET_KEY

db.init_app(app)
CORS(app, supports_credentials=True)

@app.route("/signup", methods=["POST"])
def signup():
    data = request.json
    required_fields = ['nom', 'prenom', 'adresse', 'telephone', 'email', 'mot_de_passe']
    if not all(field in data and data[field] for field in required_fields):
        return jsonify({"error": "Tous les champs sont obligatoires"}), 400

    if len(data['mot_de_passe']) < 8:
        return jsonify({"error": "Mot de passe trop court"}), 400

    if data['mot_de_passe'] != data.get('confirmation_mdp', ''):
        return jsonify({"error": "Les mots de passe ne correspondent pas."}), 400

    hashed_password = bcrypt.hashpw(
        data['mot_de_passe'].encode('utf-8'),
        bcrypt.gensalt()
    ).decode('utf-8')

    try:
        new_user = User(
            nom=data['nom'],
            prenom=data['prenom'],
            adresse=data['adresse'],
            telephone=data['telephone'],
            email=data['email'],
            mot_de_passe=hashed_password,
            accepte_emails=data.get('accepte_emails', False)
        )
        db.session.add(new_user)
        db.session.commit()

    except Exception as e:
        db.session.rollback()
        print(f"Erreur lors de l'inscription : {e}")
        return jsonify({"error": "Erreur lors de la création du compte."}), 500

    return jsonify({"message": "Compte créé avec succès"}), 201


@app.route("/")
def home():
    return "API VenteVetements fonctionne ✅"


@app.route("/login", methods=["POST"])
def login():
    data = request.json
    email = data.get("email")
    password = data.get("mot_de_passe")

    if not email or not password:
        return jsonify({"error": "Champs manquants"}), 400

    user = User.query.filter_by(email=email).first()
    if user:
        is_valid = bcrypt.checkpw(password.encode("utf-8"), user.mot_de_passe.encode("utf-8"))
        print("Mot de passe reçu :", password)
        print("Mot de passe hashé dans la base :", user.mot_de_passe)
        print("Résultat checkpw :", is_valid)
        
        if is_valid:
            session["user_id"] = user.id
            session["prenom"] = user.prenom
            return jsonify({"message": "Connexion réussie", "prenom": user.prenom}), 200
        else:
            return jsonify({"error": "Email ou mot de passe erroné."}), 401
    else:
        return jsonify({"error": "Email ou mot de passe erroné."}), 401


@app.route("/logout", methods=["POST"])
def logout():
    session.clear()
    return jsonify({"message": "Déconnexion réussie"}), 200

@app.route("/reset-password", methods=["POST"])
def reset_password():
    data = request.json
    email = data.get("email")
    new_password = data.get("new_password")

    if not email or not new_password:
        return jsonify({"error": "Champs manquants"}), 400

    user = User.query.filter_by(email=email).first()

    if not user:
        return jsonify({"error": "Utilisateur non trouvé."}), 404

    # Hash du nouveau mot de passe
    hashed_password = bcrypt.hashpw(new_password.encode('utf-8'), bcrypt.gensalt()).decode('utf-8')

    user.mot_de_passe = hashed_password
    db.session.commit()

    return jsonify({"message": "Mot de passe réinitialisé avec succès."}), 200



if __name__ == "__main__":
    with app.app_context():
        db.create_all()
    app.run(debug=True)

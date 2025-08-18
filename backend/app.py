# from flask import Flask, request, jsonify, session
# from flask_cors import CORS
# from config import SQLALCHEMY_DATABASE_URI, SQLALCHEMY_TRACK_MODIFICATIONS, SECRET_KEY
# from models import db, User
# import bcrypt

# app = Flask(__name__)
# app.config['SQLALCHEMY_DATABASE_URI'] = SQLALCHEMY_DATABASE_URI
# app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = SQLALCHEMY_TRACK_MODIFICATIONS
# app.secret_key = SECRET_KEY

# db.init_app(app)
# CORS(app, supports_credentials=True)

# @app.route("/signup", methods=["POST"])
# def signup():
#     data = request.json
#     required_fields = ['nom', 'prenom', 'adresse', 'telephone', 'email', 'mot_de_passe']
#     if not all(field in data and data[field] for field in required_fields):
#         return jsonify({"error": "Tous les champs sont obligatoires"}), 400

#     if len(data['mot_de_passe']) < 8:
#         return jsonify({"error": "Mot de passe trop court"}), 400

#     if data['mot_de_passe'] != data.get('confirmation_mdp', ''):
#         return jsonify({"error": "Les mots de passe ne correspondent pas."}), 400

#     hashed_password = bcrypt.hashpw(
#         data['mot_de_passe'].encode('utf-8'),
#         bcrypt.gensalt()
#     ).decode('utf-8')

#     try:
#         new_user = User(
#             nom=data['nom'],
#             prenom=data['prenom'],
#             adresse=data['adresse'],
#             telephone=data['telephone'],
#             email=data['email'],
#             mot_de_passe=hashed_password,
#             accepte_emails=data.get('accepte_emails', False)
#         )
#         db.session.add(new_user)
#         db.session.commit()

#     except Exception as e:
#         db.session.rollback()
#         print(f"Erreur lors de l'inscription : {e}")
#         return jsonify({"error": "Erreur lors de la création du compte."}), 500

#     return jsonify({"message": "Compte créé avec succès"}), 201


# @app.route("/")
# def home():
#     return "API VenteVetements fonctionne ✅"


# @app.route("/login", methods=["POST"])
# def login():
#     data = request.json
#     email = data.get("email")
#     password = data.get("mot_de_passe")

#     if not email or not password:
#         return jsonify({"error": "Champs manquants"}), 400

#     user = User.query.filter_by(email=email).first()
#     if user:
#         is_valid = bcrypt.checkpw(password.encode("utf-8"), user.mot_de_passe.encode("utf-8"))
#         print("Mot de passe reçu :", password)
#         print("Mot de passe hashé dans la base :", user.mot_de_passe)
#         print("Résultat checkpw :", is_valid)
        
#         if is_valid:
#             session["user_id"] = user.id
#             session["prenom"] = user.prenom
#             return jsonify({"message": "Connexion réussie", "prenom": user.prenom}), 200
#         else:
#             return jsonify({"error": "Email ou mot de passe erroné."}), 401
#     else:
#         return jsonify({"error": "Email ou mot de passe erroné."}), 401


# @app.route("/logout", methods=["POST"])
# def logout():
#     session.clear()
#     return jsonify({"message": "Déconnexion réussie"}), 200

# @app.route("/reset-password", methods=["POST"])
# def reset_password():
#     data = request.json
#     email = data.get("email")
#     new_password = data.get("new_password")

#     if not email or not new_password:
#         return jsonify({"error": "Champs manquants"}), 400

#     user = User.query.filter_by(email=email).first()

#     if not user:
#         return jsonify({"error": "Utilisateur non trouvé."}), 404

#     # Hash du nouveau mot de passe
#     hashed_password = bcrypt.hashpw(new_password.encode('utf-8'), bcrypt.gensalt()).decode('utf-8')

#     user.mot_de_passe = hashed_password
#     db.session.commit()

#     return jsonify({"message": "Mot de passe réinitialisé avec succès."}), 200



# if __name__ == "__main__":
#     with app.app_context():
#         db.create_all()
#     app.run(debug=True)
from flask import Flask, request, jsonify, session
from flask_cors import CORS
from config import (
    SQLALCHEMY_DATABASE_URI,
    SQLALCHEMY_TRACK_MODIFICATIONS,
    SECRET_KEY,
)
from models import db, User, ContactMessage  # ContactMessage doit être défini dans models.py
import bcrypt
import os
import smtplib
from email.message import EmailMessage

# --------------------------
# App & configuration
# --------------------------
app = Flask(__name__)
app.config["SQLALCHEMY_DATABASE_URI"] = SQLALCHEMY_DATABASE_URI
app.config["SQLALCHEMY_TRACK_MODIFICATIONS"] = SQLALCHEMY_TRACK_MODIFICATIONS
app.secret_key = SECRET_KEY

db.init_app(app)
CORS(app, supports_credentials=True)

ALLOWED_SUBJECTS = {"Information", "Réclamation", "Autre"}


# --------------------------
# Helpers
# --------------------------
def send_ack_email(to_email: str, nom: str, sujet: str):
    """
    Envoie un accusé de réception **si** SMTP est configuré via variables d'env :
      SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS, SMTP_FROM
    Sinon, on n'envoie rien (mais on ne bloque pas la requête).
    """
    host = os.getenv("SMTP_HOST")
    port = int(os.getenv("SMTP_PORT", "587"))
    user = os.getenv("SMTP_USER")
    pwd = os.getenv("SMTP_PASS")
    sender = os.getenv("SMTP_FROM", user)

    if not (host and user and pwd and sender):
        # SMTP non configuré → on ne tente pas l'envoi
        return

    msg = EmailMessage()
    msg["Subject"] = "Accusé de réception — CasaMode"
    msg["From"] = sender
    msg["To"] = to_email
    msg.set_content(
        f"""Bonjour {nom},

Nous avons bien reçu votre message (sujet : {sujet}).
Notre équipe vous répondra dans les plus brefs délais.

Merci,
CasaMode
"""
    )

    with smtplib.SMTP(host, port) as s:
        s.starttls()
        s.login(user, pwd)
        s.send_message(msg)


# --------------------------
# Routes existantes
# --------------------------
@app.route("/signup", methods=["POST"])
def signup():
    data = request.json or {}
    required_fields = [
        "nom",
        "prenom",
        "adresse",
        "telephone",
        "email",
        "mot_de_passe",
    ]
    if not all(field in data and data[field] for field in required_fields):
        return jsonify({"error": "Tous les champs sont obligatoires"}), 400

    if len(data["mot_de_passe"]) < 8:
        return jsonify({"error": "Mot de passe trop court"}), 400

    if data["mot_de_passe"] != data.get("confirmation_mdp", ""):
        return jsonify({"error": "Les mots de passe ne correspondent pas."}), 400

    hashed_password = bcrypt.hashpw(
        data["mot_de_passe"].encode("utf-8"), bcrypt.gensalt()
    ).decode("utf-8")

    try:
        new_user = User(
            nom=data["nom"],
            prenom=data["prenom"],
            adresse=data["adresse"],
            telephone=data["telephone"],
            email=data["email"],
            mot_de_passe=hashed_password,
            accepte_emails=data.get("accepte_emails", False),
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
    data = request.json or {}
    email = data.get("email")
    password = data.get("mot_de_passe")

    if not email or not password:
        return jsonify({"error": "Champs manquants"}), 400

    user = User.query.filter_by(email=email).first()
    if user:
        is_valid = bcrypt.checkpw(password.encode("utf-8"), user.mot_de_passe.encode("utf-8"))
        # logs debug (à retirer si besoin)
        print("Mot de passe reçu :", password)
        print("Mot de passe hashé dans la base :", user.mot_de_passe)
        print("Résultat checkpw :", is_valid)

        if is_valid:
            session["user_id"] = user.id
            session["prenom"] = user.prenom
            return jsonify({"message": "Connexion réussie", "prenom": user.prenom}), 200

    return jsonify({"error": "Email ou mot de passe erroné."}), 401


@app.route("/logout", methods=["POST"])
def logout():
    session.clear()
    return jsonify({"message": "Déconnexion réussie"}), 200


@app.route("/reset-password", methods=["POST"])
def reset_password():
    data = request.json or {}
    email = data.get("email")
    new_password = data.get("new_password")

    if not email or not new_password:
        return jsonify({"error": "Champs manquants"}), 400

    user = User.query.filter_by(email=email).first()
    if not user:
        return jsonify({"error": "Utilisateur non trouvé."}), 404

    hashed_password = bcrypt.hashpw(new_password.encode("utf-8"), bcrypt.gensalt()).decode("utf-8")
    user.mot_de_passe = hashed_password
    db.session.commit()
    return jsonify({"message": "Mot de passe réinitialisé avec succès."}), 200


# --------------------------
# Page Contact (Must Have)
# --------------------------
@app.post("/api/contact")
def post_contact():
    data = request.json or {}

    # Validation (tous obligatoires)
    for field in ("nom", "email", "sujet", "message"):
        if not data.get(field):
            return jsonify({"error": f"Le champ '{field}' est obligatoire."}), 400

    if data["sujet"] not in ALLOWED_SUBJECTS:
        return jsonify({"error": "Sujet invalide."}), 400

    try:
        cm = ContactMessage(
            nom=data["nom"].strip(),
            email=data["email"].strip().lower(),
            sujet=data["sujet"],
            message=data["message"].strip(),
        )
        db.session.add(cm)
        db.session.commit()

        # accusé de réception (non bloquant si SMTP non configuré)
        try:
            send_ack_email(to_email=cm.email, nom=cm.nom, sujet=cm.sujet)
        except Exception as e:
            print("ACK email erreur:", e)

        return jsonify({"ok": True, "message": "Votre message a été envoyé avec succès."}), 201

    except Exception as e:
        db.session.rollback()
        print("Erreur enregistrement contact:", e)
        return jsonify({"error": "Impossible d'enregistrer votre message pour le moment."}), 500


@app.get("/api/admin/contact-messages")
def list_contact_messages():
    # ⚠️ À protéger plus tard (auth/admin). Pour l’instant, utile pour vérifier rapidement.
    msgs = db.session.execute(db.select(ContactMessage).order_by(ContactMessage.created_at.desc())).scalars().all()
    return jsonify([m.to_dict() for m in msgs])


# --------------------------
# Entrée
# --------------------------
if __name__ == "__main__":
    with app.app_context():
        # Si vous créez les tables via SQL, create_all ne fera rien de plus.
        # Il est laissé pour convenance (ne casse pas si la table existe déjà).
        db.create_all()
    app.run(debug=True)

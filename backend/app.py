import os, smtplib  
from flask import Flask, request, jsonify, send_from_directory, session, send_from_directory, url_for
from flask_cors import CORS
from datetime import datetime
from decimal import Decimal
from sqlalchemy import text
from config import (
    SQLALCHEMY_DATABASE_URI, SQLALCHEMY_TRACK_MODIFICATIONS, SECRET_KEY,
    UPLOAD_FOLDER, ALLOWED_EXTENSIONS 
)
from models import db, User, Product, ContactMessage
import bcrypt
from werkzeug.utils import secure_filename
from email.message import EmailMessage
# --------------------------
# App & configuration
# --------------------------
app = Flask(__name__)
app.config['SQLALCHEMY_DATABASE_URI'] = SQLALCHEMY_DATABASE_URI
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = SQLALCHEMY_TRACK_MODIFICATIONS
app.secret_key = SECRET_KEY
app.config['UPLOAD_FOLDER'] = UPLOAD_FOLDER
db.init_app(app)
CORS(app, supports_credentials=True)
ALLOWED_SUBJECTS = {"Information", "Réclamation","Aide","Autre"}
VALID_STATUSES = {"nouveau", "lu", "traite"}
ADMIN_KEY = os.getenv("ADMIN_KEY", "dev-admin")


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
os.makedirs(app.config['UPLOAD_FOLDER'], exist_ok=True)

def allowed_file(filename: str) -> bool:
    return '.' in filename and filename.rsplit('.', 1)[1].lower() in ALLOWED_EXTENSIONS
# ------ AUTH ---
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


# Servir les images uploadées
@app.route("/uploads/<path:filename>")
def uploads(filename):
    return send_from_directory(app.config["UPLOAD_FOLDER"], filename)

# ------------- ROUTE: CRÉER UN PRODUIT -------------
@app.route("/admin/products", methods=["POST"])
def create_product():
    try:
        form = request.form

        # Champs requis (adapte si besoin)
        required = ["name", "price", "stock", "size", "category", "gender"]
        missing = [f for f in required if not form.get(f)]
        if missing:
            return jsonify({"error": f"Champs manquants: {', '.join(missing)}"}), 400

        # Conversions propres (price/cost -> Decimal, stock -> int, booleans)
        def to_decimal(val):
            return Decimal(str(val)) if val not in (None, "",) else None

        price = to_decimal(form.get("price"))
        cost  = to_decimal(form.get("cost"))
        stock = int(form.get("stock", 0))
        promo  = str(form.get("promo", "false")).lower() in ("true", "1", "on", "yes")
        active = str(form.get("active", "true")).lower() in ("true", "1", "on", "yes")

        image_url = None
        file = request.files.get("image")
        if file and allowed_file(file.filename):
            fname = datetime.utcnow().strftime("%Y%m%d%H%M%S_") + secure_filename(file.filename)
            file.save(os.path.join(app.config["UPLOAD_FOLDER"], fname))
            # URL absolue accessible dans le front
            image_url = url_for("uploads", filename=fname, _external=True)

        product = Product(
            name        = form.get("name"),
            description = form.get("description") or None,
            price       = price,
            cost        = cost,
            stock       = stock,
            size        = form.get("size"),
            color       = form.get("color") or None,
            category    = form.get("category"),
            gender      = form.get("gender"),
            promo       = promo,
            active      = active,
            image_url   = image_url
        )

        db.session.add(product)
        db.session.commit()

        return jsonify({"product": product.to_dict()}), 201

    except Exception as e:
        db.session.rollback()
        print("ERR create_product:", e)
        return jsonify({"error": "Erreur serveur"}), 500
    
# ------------- ROUTE: ENVOYER UN MESSAGE DE CONTACT -------------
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
# --------------------------
# @app.get("/api/admin/contact-messages")
# def list_contact_messages():
#     # À protéger plus tard (auth/admin). Pour l’instant, utile pour vérifier rapidement.
#     msgs = db.session.execute(db.select(ContactMessage).order_by(ContactMessage.created_at.desc())).scalars().all()
#     return jsonify([m.to_dict() for m in msgs])
# ------------- ROUTE: LISTER LES PRODUITS -------------
@app.route("/admin/products", methods=["GET"])
def list_products():
    products = Product.query.order_by(Product.created_at.desc()).all()
    return jsonify([p.to_dict() for p in products]), 200


# --------------------------Admine routes--------------------------
def _require_admin():
    key = request.headers.get("X-Admin-Key")
    if not ADMIN_KEY or key != ADMIN_KEY:
        return jsonify({"error": "Accès admin requis."}), 403

 


# Dossier uploads
os.makedirs(app.config['UPLOAD_FOLDER'], exist_ok=True)
# ---------------------------
@app.get("/api/admin/contact-messages")
def list_contact_messages():
    need = _require_admin()
    if need: return need
    msgs = db.session.execute(
        db.select(ContactMessage).order_by(ContactMessage.created_at.desc())
    ).scalars().all()
    return jsonify([m.to_dict() for m in msgs])

@app.patch("/api/admin/contact-messages/<int:msg_id>")
def update_contact_status(msg_id: int):
    need = _require_admin()
    if need: return need

    payload = request.json or {}
    new_status = str(payload.get("status", "")).lower()
    if new_status not in VALID_STATUSES:
        return jsonify({"error": "Statut invalide."}), 400

    msg = db.session.get(ContactMessage, msg_id)
    if not msg:
        return jsonify({"error": "Message introuvable."}), 404

    msg.status = new_status
    db.session.commit()
    return jsonify(msg.to_dict())

@app.post("/api/admin/contact-messages/<int:msg_id>/reply")
def reply_contact_message(msg_id: int):
    """
    MODE MAILTO : pas d'envoi côté serveur.
    On marque simplement le message "traite". L'envoi réel est fait
    par le client e-mail local via mailto: depuis le front.
    """
    need = _require_admin()
    if need:
        return need

    msg = db.session.get(ContactMessage, msg_id)
    if not msg:
        return jsonify({"error": "Message introuvable."}), 404

    msg.status = "traite"
    db.session.commit()

    return jsonify({
        "ok": True,
        "message": "Mode mailto : aucun envoi serveur. Utilisez votre client e-mail.",
        "item": msg.to_dict(),
    }), 200
    # Facultatif : marquer comme traité
    msg.status = "traite"
    db.session.commit()

    return jsonify({"ok": True, "message": "Email envoyé.", "item": msg.to_dict()}), 200

if __name__ == "__main__":
    with app.app_context():
        
        # Créer le schéma si nécessaire
        db.session.execute(text("CREATE SCHEMA IF NOT EXISTS ventevetements"))
        db.session.commit()
        # Créer les tables si elles n'existent pas
        db.create_all()
    app.run(debug=True)

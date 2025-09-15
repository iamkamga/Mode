import os, smtplib
import uuid  
from flask import Flask, current_app, request, jsonify, send_from_directory, session, send_from_directory, url_for
from flask_cors import CORS
from datetime import datetime
from decimal import Decimal
from sqlalchemy import text
from config import (
    SQLALCHEMY_DATABASE_URI, SQLALCHEMY_TRACK_MODIFICATIONS, SECRET_KEY,
    UPLOAD_FOLDER, ALLOWED_EXTENSIONS 
)
from models import ProductImage, db, User, Product, ContactMessage, Review
import bcrypt
from werkzeug.utils import secure_filename
from email.message import EmailMessage
from sqlalchemy import func
from datetime import timedelta
from functools import wraps

from dotenv import load_dotenv
load_dotenv()

ADMIN_EMAIL = (os.getenv("ADMIN_EMAIL") or "").lower()
ADMIN_PASSWORD = os.getenv("ADMIN_PASSWORD") or ""

# --------------------------
# App & configuration
# --------------------------
app = Flask(__name__)

CORS(
    app,
    supports_credentials=True,
    resources={r"/*": {"origins": ["http://localhost:3000"]}},
)

app.config["SESSION_COOKIE_SAMESITE"] = "Lax"  
app.config["SESSION_COOKIE_SECURE"] = False    # True en prod HTTPS
app.config['SQLALCHEMY_DATABASE_URI'] = SQLALCHEMY_DATABASE_URI
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = SQLALCHEMY_TRACK_MODIFICATIONS
app.secret_key = SECRET_KEY
app.config['UPLOAD_FOLDER'] = UPLOAD_FOLDER
db.init_app(app)
#CORS(app, supports_credentials=True)
ALLOWED_SUBJECTS = {"Information", "Réclamation","Aide","Autre"}
VALID_STATUSES = {"nouveau", "lu", "traite"}
# ADMIN_KEY = os.getenv("ADMIN_KEY", "dev-admin")

# Session (1h d'inactivité)
app.config["PERMANENT_SESSION_LIFETIME"] = timedelta(hours=1)

# Admins autorisés (si tu n'as pas encore de "role" dans la table users)
ADMIN_EMAILS = set(os.getenv("ADMIN_EMAILS", "").lower().split(",")) if os.getenv("ADMIN_EMAILS") else set()
# ex .env: ADMIN_EMAILS=admin@exemple.com,superadmin@exemple.com

# ----------Decorateur pour proteger la route admin----------------

def admin_required(fn):
    @wraps(fn)
    def wrapper(*args, **kwargs):
        if session.get("admin_role") == "admin":
            return fn(*args, **kwargs)
        return jsonify({"error": "Accès admin requis"}), 403
    return wrapper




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
#@app.route("/signup", methods=["POST"])
#def signup():
    #data = request.json
    #required_fields = ['nom', 'prenom', 'adresse', 'telephone', 'email', 'mot_de_passe']
    #if not all(field in data and data[field] for field in required_fields):
        #return jsonify({"error": "Tous les champs sont obligatoires"}), 400

    #if len(data['mot_de_passe']) < 8:
        #return jsonify({"error": "Mot de passe trop court"}), 400

    #if data['mot_de_passe'] != data.get('confirmation_mdp', ''):
        #return jsonify({"error": "Les mots de passe ne correspondent pas."}), 400

    #hashed_password = bcrypt.hashpw(
        #data['mot_de_passe'].encode('utf-8'),
        #bcrypt.gensalt()
    #).decode('utf-8')

    #try:
        #new_user = User(
            #nom=data['nom'],
            #prenom=data['prenom'],
            #adresse=data['adresse'],
            #telephone=data['telephone'],
            #email=data['email'],
            #mot_de_passe=hashed_password,
            #accepte_emails=data.get('accepte_emails', False)
        #)
        #db.session.add(new_user)
        #db.session.commit()

    #except Exception as e:
        #db.session.rollback()
        #print(f"Erreur lors de l'inscription : {e}")
        #return jsonify({"error": "Erreur lors de la création du compte."}), 500

    #return jsonify({"message": "Compte créé avec succès"}), 201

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

    email_lower = (data['email'] or "").strip().lower()  # <<< ICI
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
            email=email_lower,                     # <<< ICI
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
    data = request.json or {}
    email = (data.get("email") or "").lower().strip()
    password = data.get("mot_de_passe") or ""

    if not email or not password:
        return jsonify({"error": "Champs manquants"}), 400

    # --- Compte technique ADMIN via .env ---
    if ADMIN_EMAIL and email == ADMIN_EMAIL and password == ADMIN_PASSWORD:
        # IMPORTANT : pas de user_id ici
        session.permanent = True
        session["admin_id"] = "admin"
        session["admin_email"] = email
        session["admin_role"] = "admin"
        # on peut garder un prénom d’affichage, mais côté admin uniquement
        session["admin_prenom"] = "Admin"
        return jsonify({"message": "Connexion admin réussie", "role": "admin"}), 200

    # --- Utilisateur DB (client) ---
    user = User.query.filter_by(email=email).first()
    if not user:
        return jsonify({"error": "Email ou mot de passe erroné."}), 401

    is_valid = bcrypt.checkpw(password.encode("utf-8"), user.mot_de_passe.encode("utf-8"))
    if not is_valid:
        return jsonify({"error": "Email ou mot de passe erroné."}), 401

    # IMPORTANT : on remplit UNIQUEMENT les clés "user_*"
    session.permanent = True
    session["user_id"] = int(user.id)
    session["user_email"] = user.email
    session["user_prenom"] = user.prenom
    # si tu as un champ role dans la DB utilisateur
    role_in_db = getattr(user, "role", None)
    session["user_role"] = "admin" if role_in_db == "admin" else "user"

    return jsonify({
        "message": "Connexion réussie",
        "prenom": user.prenom,
        "role": session["user_role"],
    }), 200



#@app.route("/logout", methods=["POST"])
#def logout():
    #session.clear()
    #return jsonify({"message": "Déconnexion réussie"}), 200

#-----------------deconnection user-----------------
@app.post("/logout-user")
def logout_user():
    # on supprime seulement les clés "user_*"
    for k in ("user_id", "user_email", "user_prenom", "user_role"):
        session.pop(k, None)
    return jsonify({"message": "Déconnexion client ok"}), 200


#---------------------deconnection admin-------------------------

@app.post("/logout-admin")
def logout_admin():
    for k in ("admin_id", "admin_email", "admin_prenom", "admin_role"):
        session.pop(k, None)
    return jsonify({"message": "Déconnexion admin ok"}), 200


#@app.route("/reset-password", methods=["POST"])
#def reset_password():
    #data = request.json
    #email = data.get("email")
    #new_password = data.get("new_password")

    #if not email or not new_password:
        #return jsonify({"error": "Champs manquants"}), 400

    #user = User.query.filter_by(email=email).first()

    #if not user:
        #return jsonify({"error": "Utilisateur non trouvé."}), 404

    # Hash du nouveau mot de passe
    #hashed_password = bcrypt.hashpw(new_password.encode('utf-8'), bcrypt.gensalt()).decode('utf-8')

    #user.mot_de_passe = hashed_password
    #db.session.commit()

    #return jsonify({"message": "Mot de passe réinitialisé avec succès."}), 200

@app.route("/reset-password", methods=["POST"])
def reset_password():
    data = request.json or {}
    email = (data.get("email") or "").strip().lower()
    new_password = data.get("new_password") or ""

    if not email or not new_password:
        return jsonify({"error": "Champs manquants"}), 400

    # match insensible à la casse
    user = db.session.execute(
        db.select(User).filter(func.lower(User.email) == email)
    ).scalar_one_or_none()

    if not user:
        return jsonify({"error": "Utilisateur non trouvé."}), 404

    user.mot_de_passe = bcrypt.hashpw(
        new_password.encode("utf-8"), bcrypt.gensalt()
    ).decode("utf-8")
    db.session.commit()
    return jsonify({"message": "Mot de passe réinitialisé avec succès."}), 200


# Servir les images uploadées
@app.route("/uploads/<path:filename>")
def uploads(filename):
    return send_from_directory(app.config["UPLOAD_FOLDER"], filename)



def save_file(file_storage):
    if not file_storage or not file_storage.filename:
        return None
    # nom unique
    ext = os.path.splitext(file_storage.filename)[1].lower()
    filename = f"{uuid.uuid4().hex}{ext}"
    # dossier uploads
    upload_dir = os.path.join(current_app.root_path, "static", "uploads", "products")
    os.makedirs(upload_dir, exist_ok=True)
    path = os.path.join(upload_dir, secure_filename(filename))
    file_storage.save(path)
    # URL publique (ajuste si tu sers autrement que via /static)
    return f"/static/uploads/products/{filename}"

# ------------- ROUTE: CRÉER UN PRODUIT -------------
@app.route("/admin/products", methods=["POST"])
@admin_required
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
        #file = request.files.get("image")
        #if file and allowed_file(file.filename):
            #fname = datetime.utcnow().strftime("%Y%m%d%H%M%S_") + secure_filename(file.filename)
            #file.save(os.path.join(app.config["UPLOAD_FOLDER"], fname))
            # URL absolue accessible dans le front
            #image_url = url_for("uploads", filename=fname, _external=True)

        image_url = save_file(request.files.get("image"))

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
        #db.session.commit()
        db.session.flush()   # pour avoir product.id

        # --- images multiples (carrousel) ---
        #multi = request.files.getlist("images")  # <input name="images" multiple>
        #for idx, f in enumerate(multi):
            #if f and allowed_file(f.filename):
                #fname = datetime.utcnow().strftime("%Y%m%d%H%M%S_") + secure_filename(f.filename)
                #f.save(os.path.join(app.config["UPLOAD_FOLDER"], fname))
                #url = url_for("uploads", filename=fname, _external=True)
                #db.session.add(ProductImage(product_id=product.id, url=url, position=idx))

        multi = request.files.getlist("images")
        for idx, f in enumerate(multi):
            url = save_file(f)
            if url:
                db.session.add(ProductImage(product_id=product.id, url=url, position=idx))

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
@admin_required
def list_products():
    """
    Compatibilité :
    - SANS paramètres -> renvoie un TABLEAU simple.
    - AVEC search/category/gender/active/promo/page/limit -> renvoie un OBJET :
      { items, page, pages, total, limit }.
    """

    # --- lire les paramètres (vides par défaut) ---
    search   = (request.args.get("search") or "").strip()
    category = (request.args.get("category") or "").strip()
    gender   = (request.args.get("gender") or "").strip()
    active   = request.args.get("active")  # "true" | "false" | ""
    promo    = request.args.get("promo")   # "true" | "false" | ""
    page     = request.args.get("page")
    limit    = request.args.get("limit")

    # détecte si on est en "mode filtré/paginé"
    has_filters = any([
        search, category, gender,
        (active is not None and active != ""),
        (promo  is not None and promo  != ""),
        page, limit
    ])

    # Si aucun filtre/pagination -> COMPORTEMENT HISTORIQUE (tableau simple)
    if not has_filters:
        products = Product.query.order_by(Product.created_at.desc()).all()
        return jsonify([p.to_dict() for p in products]), 200

    # --- sinon, on applique filtres + pagination et on renvoie un objet ---
    def parse_bool(val):
        if val is None or val == "":
            return None
        return str(val).lower() in ("true", "1", "on", "yes")

    try:
        page  = int(page) if page is not None else 1
    except ValueError:
        page  = 1
    try:
        limit = int(limit) if limit is not None else 10
    except ValueError:
        limit = 10
    if page <= 0: page = 1
    if limit <= 0: limit = 10

    q = Product.query

    if search:
        like = f"%{search}%"
        q = q.filter(
            db.or_(
                Product.name.ilike(like),
                Product.category.ilike(like),
                Product.color.ilike(like),
                Product.description.ilike(like),
            )
        )
    if category:
        q = q.filter(Product.category == category)
    if gender:
        q = q.filter(Product.gender == gender)

    b_active = parse_bool(active)
    if b_active is not None:
        q = q.filter(Product.active == b_active)

    b_promo = parse_bool(promo)
    if b_promo is not None:
        q = q.filter(Product.promo == b_promo)

    q = q.order_by(Product.created_at.desc())

    total = q.count()
    items = q.offset((page - 1) * limit).limit(limit).all()
    pages = (total + limit - 1) // limit

    return jsonify({
        "items": [p.to_dict() for p in items],
        "page": page,
        "pages": pages,
        "total": total,
        "limit": limit,
    }), 200



# --------------------------Admine routes--------------------------
# def _require_admin():
#     key = request.headers.get("X-Admin-Key")
#     if not ADMIN_KEY or key != ADMIN_KEY:
#         return jsonify({"error": "Accès admin requis."}), 403

# def _require_admin():
#     # Ok si connecté en admin via la session
#     if session.get("admin_role") == "admin":
#         return None
#     # Ok si en-tête de dev présent
#     key = request.headers.get("X-Admin-Key")
#     if os.getenv("ADMIN_KEY") and key == os.getenv("ADMIN_KEY"):
#         return None
#     # Sinon refus
#     return jsonify({"error": "Accès admin requis."}), 403



# Dossier uploads
# os.makedirs(app.config['UPLOAD_FOLDER'], exist_ok=True)
# ---------------------------
# -------------------------- Contact (ADMIN) --------------------------
# ==================== Admin Contact Messages (session-only) ====================

# Liste des messages
@app.get("/api/admin/contact-messages")
@admin_required
def admin_contact_messages_list():
    msgs = db.session.execute(
        db.select(ContactMessage).order_by(ContactMessage.created_at.desc())
    ).scalars().all()
    return jsonify([m.to_dict() for m in msgs]), 200

# Changer le statut (nouveau | lu | traite)
@app.patch("/api/admin/contact-messages/<int:msg_id>")
@admin_required
def admin_contact_messages_set_status(msg_id: int):
    payload = request.json or {}
    new_status = str(payload.get("status", "")).lower()
    if new_status not in {"nouveau", "lu", "traite"}:
        return jsonify({"error": "Statut invalide."}), 400

    msg = db.session.get(ContactMessage, msg_id)
    if not msg:
        return jsonify({"error": "Message introuvable."}), 404

    msg.status = new_status
    db.session.commit()
    return jsonify(msg.to_dict()), 200

# "Répondre" (mode mailto côté front ; ici on marque juste traité)
@app.post("/api/admin/contact-messages/<int:msg_id>/reply")
@admin_required
def admin_contact_messages_reply(msg_id: int):
    msg = db.session.get(ContactMessage, msg_id)
    if not msg:
        return jsonify({"error": "Message introuvable."}), 404

    msg.status = "traite"
    db.session.commit()
    return jsonify({"ok": True, "item": msg.to_dict()}), 200

# --- "RÉPONDRE" (mode mailto + marquer traité) --------------------------
@app.post("/api/admin/contact-messages/<int:msg_id>/reply")
@admin_required
def reply_contact_message(msg_id: int):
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

# --- GET / PUT / DELETE d’un produit ---
@app.route("/admin/products/<int:pid>", methods=["GET", "PUT", "DELETE"])
@admin_required
def product_resource(pid):
    from decimal import Decimal

    # Récupération du produit
    p = Product.query.get(pid)
    if not p:
        return jsonify({"error": "Produit introuvable"}), 404

    # -------- GET : identique à ta version ----------
    if request.method == "GET":
        return jsonify(p.to_dict()), 200

    # -------- PUT : logique identique à ta version ----------
    if request.method == "PUT":
        try:
            form = request.form

            # helpers internes (inchangés)
            def to_decimal(v):
                return Decimal(str(v)) if v not in (None, "",) else None

            def to_bool(v, default=False):
                return str(v if v is not None else default).lower() in ("true", "1", "on", "yes")

            # champs texte/numériques
            p.name        = (form.get("name") or "").strip()
            p.description = form.get("description") or None
            p.price       = to_decimal(form.get("price"))
            p.cost        = to_decimal(form.get("cost"))
            p.stock       = int(form.get("stock") or 0)
            p.size        = form.get("size") or p.size
            p.color       = form.get("color") or None
            p.category    = form.get("category") or p.category
            p.gender      = form.get("gender") or p.gender
            p.promo       = to_bool(form.get("promo"),  default=p.promo)
            p.active      = to_bool(form.get("active"), default=p.active)

            # fichier image (optionnel)
            #file = request.files.get("image")
            #if file and allowed_file(file.filename):
                #fname = datetime.utcnow().strftime("%Y%m%d%H%M%S_") + secure_filename(file.filename)
                #file.save(os.path.join(app.config["UPLOAD_FOLDER"], fname))
                #p.image_url = url_for("uploads", filename=fname, _external=True)

            new_cover = save_file(request.files.get("image"))
            if new_cover:
                p.image_url = new_cover

            #multi = request.files.getlist("images")
            #start_pos = (p.images[-1].position + 1) if p.images else 0
            #for i, f in enumerate(multi):
                #if f and allowed_file(f.filename):
                    #fname = datetime.utcnow().strftime("%Y%m%d%H%M%S_") + secure_filename(f.filename)
                    #f.save(os.path.join(app.config["UPLOAD_FOLDER"], fname))
                    #url = url_for("uploads", filename=fname, _external=True)
                    #db.session.add(ProductImage(product_id=p.id, url=url, position=start_pos + i))

            multi = request.files.getlist("images")
            start_pos = (max((img.position for img in p.images), default=-1) + 1)
            for i, f in enumerate(multi):
                url = save_file(f)
                if url:
                    db.session.add(ProductImage(product_id=p.id, url=url, position=start_pos + i))

            db.session.commit()
            return jsonify({"product": p.to_dict()}), 200

        except Exception as e:
            db.session.rollback()
            print("ERR update_product:", e)
            return jsonify({"error": "Erreur serveur"}), 500

    # -------- DELETE : nouveau ----------
    if request.method == "DELETE":
        try:
            db.session.delete(p)
            db.session.commit()
            # 200 avec message (ou 204 sans contenu si tu préfères)
            return jsonify({"message": "deleted"}), 200
        except Exception as e:
            db.session.rollback()
            print("ERR delete_product:", e)
            return jsonify({"error": "Erreur serveur"}), 500
        

@app.route("/admin/stats", methods=["GET"])
@admin_required
def admin_stats():
    # nombre d'articles (lignes) avec stock > 0
    in_stock = db.session.query(func.count(Product.id))\
        .filter(Product.stock > 0).scalar()

    # nombre d'articles avec stock <= 5 (incluant 0)
    low_stock = db.session.query(func.count(Product.id))\
        .filter(Product.stock <= 5).scalar()

    # nombre d'articles actifs
    active_products = db.session.query(func.count(Product.id))\
        .filter(Product.active.is_(True)).scalar()

    # nombre d'articles en promotion
    promo_products = db.session.query(func.count(Product.id))\
        .filter(Product.promo.is_(True)).scalar()

    # optionnel : somme des unités en stock
    total_units = db.session.query(func.coalesce(func.sum(Product.stock), 0)).scalar()

    # optionnel : total d'articles (toutes lignes)
    total_products = db.session.query(func.count(Product.id)).scalar()

    return jsonify({
        "in_stock": in_stock,                 # cartes "Produits en stock"
        "low_stock": low_stock,               # "Ruptures (≤5)"
        "active_products": active_products,   # "Actifs"
        "promo_products": promo_products,     # "Promotions"
        "total_units": int(total_units),      # si tu veux l’afficher quelque part
        "total_products": total_products      # utile si besoin
    }), 200



#-----------------------Route d’auto-vérification de session pour user--------------------

@app.get("/auth/me")
def auth_me():
    if session.get("user_id"):
        return jsonify({
            "ok": True,
            "user_id": session["user_id"],
            "prenom": session.get("user_prenom"),
            "email": session.get("user_email"),
            "role": session.get("user_role", "user"),
        }), 200
    return jsonify({"ok": False}), 200

#-----------------------Route d’auto-vérification de session pour admin--------------------

@app.get("/admin/auth/me")
def admin_auth_me():
    if session.get("admin_role") == "admin":
        return jsonify({
            "ok": True,
            "admin_id": session.get("admin_id"),
            "email": session.get("admin_email"),
            "role": "admin",
            "prenom": session.get("admin_prenom", "Admin"),
        }), 200
    return jsonify({"ok": False}), 200

#-----------------------Route pour lister les articles--------------------

@app.get("/products")
def public_products():
    """
    Liste publique pour la vitrine.
    - Renvoie uniquement les produits actifs, triés du plus récent au plus ancien.
    - Image accessible via p.image_url (déjà gérée par /uploads/<filename>).
    """
    q = Product.query.filter(Product.active.is_(True))\
                     .order_by(Product.created_at.desc())
    return jsonify([p.to_dict() for p in q]), 200
# @app.get("/products")
# def public_products():
#     q = (Product.query
#          .filter(Product.active.is_(True))
#          .order_by(Product.created_at.desc()))
#     return jsonify([p.to_dict() for p in q]), 200

#-----------------------Route pour recuperer un avi sur un article--------------------

@app.get("/api/products/<int:pid>/reviews")
def get_product_reviews(pid: int):
    # vérifier que le produit existe (optionnel)
    if not db.session.get(Product, pid):
        return jsonify({"error": "Produit introuvable."}), 404

    q = Review.query.filter_by(product_id=pid).order_by(Review.created_at.desc())
    reviews = q.all()

    avg = db.session.query(func.avg(Review.rating)).filter(Review.product_id == pid).scalar() or 0
    count = db.session.query(func.count(Review.id)).filter(Review.product_id == pid).scalar() or 0

    return jsonify({
        "reviews": [r.to_dict() for r in reviews],
        "avg_rating": float(avg),
        "count": int(count),
    }), 200

#-----------------------Route pour donner un avi sur un article--------------------
@app.post("/api/products/<int:pid>/reviews")
def post_product_review(pid: int):
    # l’utilisateur doit être connecté (via session Flask)
    user_id = session.get("user_id")
    if not user_id:
        return jsonify({"error": "Authentification requise."}), 401
    
    #user_id = session.get("user_id")

    # pour éviter "admin" ou valeurs non entières
    try:
        user_id = int(user_id)
    except (TypeError, ValueError):
        return jsonify({"error": "Authentification requise."}), 401

    user = db.session.get(User, user_id)
    if not user:
        return jsonify({"error": "Authentification requise."}), 401

    product = db.session.get(Product, pid)
    if not product:
        return jsonify({"error": "Produit introuvable."}), 404

    data = request.get_json(silent=True) or {}
    try:
        rating = int(data.get("rating", 0))
    except Exception:
        rating = 0
    comment = (data.get("comment") or "").strip()

    if rating < 1 or rating > 5:
        return jsonify({"error": "La note doit être entre 1 et 5."}), 400
    if len(comment) < 10:
        return jsonify({"error": "Le commentaire doit contenir au moins 10 caractères."}), 400

    # un seul avis par user et par produit
    exists = Review.query.filter_by(product_id=pid, user_id=user_id).first()
    if exists:
        return jsonify({"error": "Avis déjà déposé pour ce produit."}), 409

    try:
        r = Review(product_id=pid, user_id=user_id, rating=rating, comment=comment)
        db.session.add(r)
        db.session.commit()
        return jsonify({"message": "Avis enregistré."}), 201
    except Exception as e:
        db.session.rollback()
        print("ERR post_product_review:", e)
        return jsonify({"error": "Erreur serveur."}), 500
# --------------------------AdminReviews routes--------------------------
# --------------------------AdminReviews routes--------------------------
#
@app.get("/api/admin/reviews")
@admin_required
def admin_list_reviews():
    # Filtres
    product_id = request.args.get("product_id", type=int)
    user_id = request.args.get("user_id", type=int)
    rating_min = request.args.get("rating_min", type=int)
    search = request.args.get("q", type=str)

    # Tri
    sort = request.args.get("sort", "date")      # "date" | "rating"
    direction = request.args.get("dir", "desc")  # "asc"  | "desc"

    # Pagination
    page = max(request.args.get("page", 1, type=int), 1)
    page_size = min(max(request.args.get("pageSize", 10, type=int), 1), 100)

    q = (Review.query
         .join(User, Review.user_id == User.id)
         .join(Product, Review.product_id == Product.id))

    if product_id:
        q = q.filter(Review.product_id == product_id)
    if user_id:
        q = q.filter(Review.user_id == user_id)
    if rating_min:
        q = q.filter(Review.rating >= rating_min)
    if search:
        like = f"%{search.lower()}%"
        q = q.filter(or_(
            func.lower(Review.comment).like(like),
            func.lower(User.prenom).like(like),
            func.lower(User.nom).like(like),
            func.lower(Product.name).like(like)
        ))

    order_col = Review.rating.desc() if sort == "rating" and direction == "desc" else \
                Review.rating.asc()  if sort == "rating" else \
                (Review.created_at.desc() if direction == "desc" else Review.created_at.asc())
    q = q.order_by(order_col)

    total = q.count()
    items = q.offset((page - 1) * page_size).limit(page_size).all()

    data = []
    for r in items:
        full_name = f"{(r.user.prenom or '')} {(r.user.nom or '')}".strip() if r.user else None
        data.append({
            "id": r.id,
            "rating": r.rating,
            "comment": r.comment,
            "created_at": r.created_at.isoformat() if r.created_at else None,
            "user": {"id": r.user.id if r.user else None, "name": full_name or "Anonyme",
                     "email": r.user.email if r.user else None},
            "product": {"id": r.product.id if r.product else None,
                        "name": r.product.name if r.product else None},
        })

    return jsonify({
        "items": data,
        "total": total,
        "page": page,
        "pageSize": page_size,
        "pages": (total + page_size - 1) // page_size
    }), 200
# DELETE /api/admin/reviews/<id>  — supprime un avis
@app.delete("/api/admin/reviews/<int:review_id>")
@admin_required
def admin_delete_review(review_id: int):
    r = db.session.get(Review, review_id)
    if not r:
        return jsonify({"error": "Review introuvable"}), 404

    try:
        db.session.delete(r)
        db.session.commit()
        # (facultatif) journaliser l’action
        app.logger.info(
            "ADMIN_DELETE_REVIEW admin=%s review_id=%s",
            session.get("admin_email") or session.get("admin_id"),
            review_id,
        )
        return jsonify({"message": "deleted"}), 200
    except Exception as e:
        db.session.rollback()
        app.logger.error("ERR delete review %s: %s", review_id, e)
        return jsonify({"error": "Erreur serveur"}), 500




# ---------------------------Lancer le serveur ---------------------------
if __name__ == "__main__":
    with app.app_context():
        
        # Créer le schéma si nécessaire
        db.session.execute(text("CREATE SCHEMA IF NOT EXISTS ventevetements"))
        db.session.commit()
        # Créer les tables si elles n'existent pas
        db.create_all()
    app.run(debug=True)
    

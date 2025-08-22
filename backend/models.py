
from flask_sqlalchemy import SQLAlchemy
from sqlalchemy import func

db = SQLAlchemy()
class User(db.Model):
    __tablename__ = 'users'
    __table_args__ = {'schema': 'ventevetements'}

    id = db.Column(db.Integer, primary_key=True)
    nom = db.Column(db.String(100), nullable=False)
    prenom = db.Column(db.String(100), nullable=False)
    adresse = db.Column(db.Text, nullable=False)
    telephone = db.Column(db.String(20), nullable=False)
    email = db.Column(db.String(255), unique=True, nullable=False)
    mot_de_passe = db.Column(db.Text, nullable=False)
    accepte_emails = db.Column(db.Boolean, nullable=False)

class Product(db.Model):
    __tablename__ = "products"
    # __table_args__ = {"schema": "ventevetements"}  # ← AJOUTE ÇA
    id          = db.Column(db.BigInteger, primary_key=True)
    name        = db.Column(db.Text, nullable=False)
    description = db.Column(db.Text)
    price       = db.Column(db.Numeric(10, 2), nullable=False)
    cost        = db.Column(db.Numeric(10, 2))
    stock       = db.Column(db.Integer, nullable=False, default=0)
    size        = db.Column(db.String(10), nullable=False)
    color       = db.Column(db.String(50))
    category    = db.Column(db.String(50), nullable=False)
    gender      = db.Column(db.String(10), nullable=False)
    promo       = db.Column(db.Boolean, nullable=False, default=False)
    active      = db.Column(db.Boolean, nullable=False, default=True)
    image_url   = db.Column(db.Text)
    created_at  = db.Column(db.DateTime(timezone=True), server_default=func.now())
    updated_at  = db.Column(db.DateTime(timezone=True), server_default=func.now(), onupdate=func.now())

    def to_dict(self):
        return {
            "id": self.id,
            "name": self.name,
            "description": self.description,
            "price": float(self.price) if self.price is not None else None,
            "cost": float(self.cost) if self.cost is not None else None,
            "stock": self.stock,
            "size": self.size,
            "color": self.color,
            "category": self.category,
            "gender": self.gender,
            "promo": self.promo,
            "active": self.active,
            "image_url": self.image_url,
            "created_at": self.created_at.isoformat() if self.created_at else None,
            "updated_at": self.updated_at.isoformat() if self.updated_at else None,
        }
# ---------- Contact messages ----------
class ContactMessage(db.Model):
    __tablename__ = "contact_messages"
    __table_args__ = {"schema": "ventevetements"}

    id = db.Column(db.BigInteger, primary_key=True)
    nom = db.Column(db.String(100), nullable=False)
    email = db.Column(db.String(255), nullable=False)
    sujet = db.Column(db.String(20), nullable=False)  # ex: information/claim/help/other
    message = db.Column(db.Text, nullable=False)
    created_at = db.Column(db.DateTime(timezone=True), server_default=db.func.now(), nullable=False)
    status = db.Column(db.String(20), nullable=False, server_default="nouveau")

    def to_dict(self):
        return {
            "id": self.id,
            "nom": self.nom,
            "email": self.email,
            "sujet": self.sujet,
            "message": self.message,
            "created_at": self.created_at.isoformat() if self.created_at else None,
            "status": self.status,
        }
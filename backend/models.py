
from flask import json
from flask_sqlalchemy import SQLAlchemy
from sqlalchemy import func, UniqueConstraint

db = SQLAlchemy()
SCHEMA = "ventevetements"

# ---------- User ----------
class User(db.Model):
    __tablename__ = "users"
    __table_args__ = {"schema": SCHEMA}

    id = db.Column(db.Integer, primary_key=True)          # <-- Integer
    nom = db.Column(db.String(100), nullable=False)
    prenom = db.Column(db.String(100), nullable=False)
    adresse = db.Column(db.Text, nullable=False)
    telephone = db.Column(db.String(20), nullable=False)
    email = db.Column(db.String(255), unique=True, nullable=False)
    mot_de_passe = db.Column(db.Text, nullable=False)
    accepte_emails = db.Column(db.Boolean, nullable=False)


# --- AJOUT: modèle pour les images multiples d’un produit ---
class ProductImage(db.Model):
    __tablename__ = "product_images"
    __table_args__ = {"schema": SCHEMA}

    id         = db.Column(db.BigInteger, primary_key=True)
    product_id = db.Column(
        db.BigInteger,
        db.ForeignKey(f"{SCHEMA}.products.id", ondelete="CASCADE"),
        nullable=False,
    )
    url       = db.Column(db.Text, nullable=False)
    position  = db.Column(db.Integer, nullable=False, default=0)
    created_at = db.Column(db.DateTime(timezone=True), server_default=func.now())


# ---------- Product ----------
class Product(db.Model):
    __tablename__ = "products"
    __table_args__ = {"schema": SCHEMA}                    # <-- schéma ajouté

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
    images_json = db.Column(db.Text)
    created_at  = db.Column(db.DateTime(timezone=True), server_default=func.now())
    updated_at  = db.Column(db.DateTime(timezone=True), server_default=func.now(), onupdate=func.now())
    # relation (ordre par position)

    images = db.relationship(
        "ProductImage",
        order_by="ProductImage.position",
        cascade="all, delete-orphan",
        backref="product"
    )

    #images = db.relationship(
        #"ProductImage",
        #order_by="ProductImage.position",
        #cascade="all, delete-orphan",
        #backref="product"
    #)

    images = db.relationship(
                "ProductImage",
                backref="product",
                cascade="all, delete-orphan",
                order_by="ProductImage.position.asc()",
                lazy="selectin",
            )


    def to_dict(self):
        imgs = [pi.url for pi in (self.images or [])]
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
            # tableau d’images pour le carrousel
            #"images": imgs,
            #"images": (json.loads(self.images_json) if self.images_json else []),
            "images": [img.url for img in self.images],
            "created_at": self.created_at.isoformat() if self.created_at else None,
            "updated_at": self.updated_at.isoformat() if self.updated_at else None,
        }

# ---------- ContactMessage ----------
class ContactMessage(db.Model):
    __tablename__ = "contact_messages"
    __table_args__ = {"schema": SCHEMA}

    id = db.Column(db.BigInteger, primary_key=True)
    nom = db.Column(db.String(100), nullable=False)
    email = db.Column(db.String(255), nullable=False)
    sujet = db.Column(db.String(20), nullable=False)
    message = db.Column(db.Text, nullable=False)
    created_at = db.Column(db.DateTime(timezone=True), server_default=func.now(), nullable=False)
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

# ---------- Review ----------
class Review(db.Model):
    __tablename__ = "reviews"
    __table_args__ = (
        UniqueConstraint("product_id", "user_id", name="uq_review_user_product"),
        {"schema": SCHEMA},                                  # <-- schéma ici
    )

    id         = db.Column(db.BigInteger, primary_key=True)
    product_id = db.Column(
        db.BigInteger,
        db.ForeignKey(f"{SCHEMA}.products.id", ondelete="CASCADE"),  # <-- FK qualifiée
        nullable=False,
    )
    user_id    = db.Column(
        db.Integer,                                          # <-- Integer pour matcher users.id
        db.ForeignKey(f"{SCHEMA}.users.id", ondelete="CASCADE"),     # <-- FK qualifiée
        nullable=False,
    )
    rating     = db.Column(db.Integer, nullable=False)       # 1..5
    comment    = db.Column(db.Text, nullable=False)
    created_at = db.Column(db.DateTime(timezone=True), server_default=func.now())

    product = db.relationship(
        "Product",
        backref=db.backref("reviews", cascade="all, delete-orphan")
    )
    user    = db.relationship("User")

    def to_dict(self):
        return {
            "id": self.id,
            "product_id": self.product_id,
            "user_id": self.user_id,
            "rating": self.rating,
            "comment": self.comment,
            "created_at": self.created_at.isoformat() if self.created_at else None,
            "auteur": {
                "id": self.user.id if self.user else None,
                "prenom": getattr(self.user, "prenom", None),
                "email": getattr(self.user, "email", None),
            },
        }

# ---------- Wishlist ----------

class Wishlist(db.Model):
    __tablename__ = "wishlist"
    __table_args__ = {"schema": SCHEMA}

    user_id = db.Column(db.BigInteger, db.ForeignKey(f"{SCHEMA}.users.id", ondelete="CASCADE"), primary_key=True)
    product_id = db.Column(db.BigInteger, db.ForeignKey(f"{SCHEMA}.products.id", ondelete="CASCADE"), primary_key=True)
    added_at = db.Column(db.DateTime(timezone=True), server_default=func.now())

    # Relations bidirectionnelles
    user = db.relationship("User", backref="wishlist_items")
    product = db.relationship("Product", backref=db.backref("wishlisted_by", passive_deletes=True))

    def to_dict(self):
        if not self.product:
            return { "id": self.product_id, "error": "Produit introuvable" }
        return {
            "id": self.product.id,
            "title": self.product.name,
            "img": self.product.image_url,
            "price": float(self.product.price),
            "tag": "Nouveauté" if self.product.promo else "Standard",
            "color": self.product.color,
            "description": self.product.description,
            "stock": self.product.stock,
            "promo": self.product.promo,
            "category": self.product.category,
            "gender": self.product.gender,
            "active": self.product.active,
            "sizes": self.product.size.split(",") if self.product.size else []
        }
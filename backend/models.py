
from flask_sqlalchemy import SQLAlchemy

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
    
    # aJOUTER d'autres champs si nécessaire
    def to_dict(self):
        return {
            "id": self.id, "nom": self.nom, "prenom": self.prenom,
            "adresse": self.adresse, "telephone": self.telephone,
            "email": self.email, "accepte_emails": self.accepte_emails
        }
# ajouter page Contact
class ContactMessage(db.Model):
    __tablename__ = "contact_messages"
    __table_args__ = {"schema": "ventevetements"}

    id = db.Column(db.BigInteger, primary_key=True)
    nom = db.Column(db.String(100), nullable=False)
    email = db.Column(db.String(255), nullable=False)
    sujet = db.Column(db.String(20), nullable=False)
    message = db.Column(db.Text, nullable=False)
    created_at = db.Column(db.DateTime(timezone=True), server_default=db.func.now(), nullable=False)
    status = db.Column(db.String(20), nullable=False, server_default="nouveau")

    def to_dict(self):
        return {
            "id": self.id, "nom": self.nom, "email": self.email,
            "sujet": self.sujet, "message": self.message,
            "created_at": self.created_at.isoformat() if self.created_at else None,
            "status": self.status,
        }
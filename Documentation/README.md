# 1) SQL — table pour stocker les messages

 - À exécuter dans la base ventevetements (psql ou pgAdmin).

Si ton search_path est déjà ventevetements, public, tu peux enlever le préfixe ventevetements..
``` sql
-- Schéma au cas où
CREATE SCHEMA IF NOT EXISTS ventevetements;

-- Table des messages de contact
CREATE TABLE IF NOT EXISTS ventevetements.contact_messages (
  id           BIGSERIAL PRIMARY KEY,
  nom          VARCHAR(100) NOT NULL,
  email        VARCHAR(255) NOT NULL,
  sujet        VARCHAR(20)  NOT NULL,
  message      TEXT         NOT NULL,
  created_at   TIMESTAMPTZ  NOT NULL DEFAULT now(),
  status       VARCHAR(20)  NOT NULL DEFAULT 'nouveau',
  CONSTRAINT sujet_valide CHECK (sujet IN ('Information','Réclamation','Autre'))
);

-- Un petit index pour l’admin (tri/recherches récents)
CREATE INDEX IF NOT EXISTS idx_contact_messages_created_at
  ON ventevetements.contact_messages (created_at DESC);

```

- Ça couvre “tous les champs obligatoires”, conservation du message, et accès admin plus tard.

# 2) Backend (Flask) — 2 endpoints
- 2.1 Modèle (dans backend/models.py)

(on garde votre style : SQLAlchemy + schéma ventevetements)
``` python
from flask_sqlalchemy import SQLAlchemy
db = SQLAlchemy()

# ... à ...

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

```

Si vous créez les tables à la main (SQL), pas besoin de create_all().

- 2.2 Routes (dans backend/app.py)

Ajoute ces imports en haut si besoin :
``` python 
from flask import Flask, request, jsonify
from sqlalchemy import text
import os, smtplib
from email.message import EmailMessage

from models import db, ContactMessage  # + votre User existant
```

Puis ajoute les deux routes :
``` python 
ALLOWED_SUBJECTS = {"Information", "Réclamation", "Autre"}

@app.post("/api/contact")
def post_contact():
    data = request.get_json(force=True)

    # Validation simple (tous obligatoires)
    for field in ("nom", "email", "sujet", "message"):
        if not data.get(field):
            return {"error": f"Le champ '{field}' est obligatoire."}, 400

    if data["sujet"] not in ALLOWED_SUBJECTS:
        return {"error": "Sujet invalide."}, 400

    # Enregistrer en base
    cm = ContactMessage(
        nom=data["nom"].strip(),
        email=data["email"].strip().lower(),
        sujet=data["sujet"],
        message=data["message"].strip(),
    )
    db.session.add(cm)
    db.session.commit()

    # Accusé de réception par email (optionnel, activé si SMTP configuré)
    try:
        send_ack_email(to_email=cm.email, nom=cm.nom, sujet=cm.sujet)
    except Exception as e:
        # On ne bloque pas l’utilisateur si l’email échoue
        print("ACK email erreur:", e)

    return {"ok": True, "message": "Votre message a été envoyé avec succès."}, 201


@app.get("/api/admin/contact-messages")
def list_contact_messages():
    # ⚠️ À PROTÉGER plus tard (auth admin). Pour l’instant, pratique pour vérifier.
    msgs = db.session.execute(db.select(ContactMessage).order_by(ContactMessage.created_at.desc())).scalars().all()
    return jsonify([m.to_dict() for m in msgs])


def send_ack_email(to_email: str, nom: str, sujet: str):
    """
    Envoie un email d'accusé de réception si les variables SMTP sont définies.
    Configure ces variables d'environnement avant de lancer l'app :
      SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS, SMTP_FROM
    """
    host = os.getenv("SMTP_HOST")
    port = int(os.getenv("SMTP_PORT", "587"))
    user = os.getenv("SMTP_USER")
    pwd  = os.getenv("SMTP_PASS")
    sender = os.getenv("SMTP_FROM", user)

    if not (host and user and pwd and sender):
        # SMTP non configuré → on ne fait rien
        return

    msg = EmailMessage()
    msg["Subject"] = "Accusé de réception — CasaMode"
    msg["From"] = sender
    msg["To"] = to_email
    msg.set_content(f"""Bonjour {nom},

Nous avons bien reçu votre message (sujet : {sujet}).
Notre équipe vous répondra dans les plus brefs délais.

Merci,
CasaMode
""")

    with smtplib.SMTP(host, port) as s:
        s.starttls()
        s.login(user, pwd)
        s.send_message(msg)
```

- Config SMTP (si tu veux l’accusé par email)

Sous PowerShell (ex. Outlook/M365 ; adapte à ton fournisseur) :
``` powershell

setx SMTP_HOST "smtp.office365.com"
setx SMTP_PORT "587"
setx SMTP_USER "ton.email@domaine.com"
setx SMTP_PASS "ton_mot_de_passe_app"
setx SMTP_FROM "CasaMode <ton.email@domaine.com>"
```


***Puis redémarre le terminal et python app.py.***

Si tu ne configures pas SMTP tout de suite : pas grave. L’utilisateur verra quand même “Votre message a été envoyé avec succès.” et l’admin pourra lire les messages. Tu activeras l’email plus tard.

# 3) Frontend (React) — page Contact
- 3.1 Composant src/pages/Contact.jsx

```jsx

import { useState } from "react";
import axios from "axios";

export default function Contact() {
  const [form, setForm] = useState({
    nom: "",
    email: "",
    sujet: "Information",
    message: "",
  });
  const [sending, setSending] = useState(false);
  const [done, setDone] = useState(null); // string message

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    // validation côté client
    if (!form.nom || !form.email || !form.sujet || !form.message) {
      setDone("Tous les champs sont obligatoires.");
      return;
    }
    setSending(true);
    setDone(null);
    try {
      const res = await axios.post("http://127.0.0.1:5000/api/contact", form, {
        headers: { "Content-Type": "application/json" },
      });
      setDone(res.data?.message || "Votre message a été envoyé avec succès.");
      setForm({ nom: "", email: "", sujet: "Information", message: "" });
    } catch (err) {
      const msg = err?.response?.data?.error || "Une erreur est survenue.";
      setDone(msg);
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="container" style={{ maxWidth: 720, margin: "40px auto" }}>
      <h1>Contact</h1>
      <form onSubmit={handleSubmit}>
        <div className="form-group" style={{ marginBottom: 12 }}>
          <label>Nom</label>
          <input
            type="text"
            name="nom"
            className="form-control"
            value={form.nom}
            onChange={handleChange}
            required
          />
        </div>

        <div className="form-group" style={{ marginBottom: 12 }}>
          <label>Adresse e-mail</label>
          <input
            type="email"
            name="email"
            className="form-control"
            value={form.email}
            onChange={handleChange}
            required
          />
        </div>

        <div className="form-group" style={{ marginBottom: 12 }}>
          <label>Objet du message</label>
          <select
            name="sujet"
            className="form-control"
            value={form.sujet}
            onChange={handleChange}
            required
          >
            <option>Information</option>
            <option>Réclamation</option>
            <option>Autre</option>
          </select>
        </div>

        <div className="form-group" style={{ marginBottom: 12 }}>
          <label>Message</label>
          <textarea
            name="message"
            className="form-control"
            rows={6}
            value={form.message}
            onChange={handleChange}
            required
          />
        </div>

        <button className="btn btn-primary" disabled={sending}>
          {sending ? "Envoi..." : "Envoyer"}
        </button>
      </form>

      {done && (
        <div style={{ marginTop: 16 }}>
          <strong>{done}</strong>
        </div>
      )}
    </div>
  );
}
```

- 3.2 Routing + lien dans le menu

Ajoute la route dans ton App.js (ou équivalent) :
```jsx
import Contact from "./pages/Contact";
// ...
<Route path="/contact" element={<Contact />} />

```
- Ajoute un lien “Contact” dans ta navbar et/ou footer :
```jsx

<Link to="/contact">Contact</Link>
```
# 4) Vérification (checklist acceptation)

 Accès : lien “Contact” dans menu ou pied de page → page /contact.

 Formulaire : Nom, e-mail, Objet (3 choix), Message. Tous required.

 Après envoi :

 - message “Votre message a été envoyé avec succès.” affiché au front,

 - enregistrement en BD (ventevetements.contact_messages),

 - admin : liste accessible via GET /api/admin/contact-messages (temporairement sans auth),

 - accusé de réception email si SMTP configuré (sinon tu l’activeras plus tard).


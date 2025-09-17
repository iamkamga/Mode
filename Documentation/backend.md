
```bash
#instal psycopg2
# pip install psycopg2-binary
# pip install "psycopg[binary]"

cd backend
# créer un environnement virtuel (ex: Python 3.13)
python -m venv venv_py313
# activer l’environnement (Windows)
venv_py313/Scripts/activate
# installer les dépendances
pip install flask flask_sqlalchemy flask_cors bcrypt psycopg2
# dotenv
pip install python-dotenv
# démarrer l’API
python app.py
```

## Le serveur démarre sur <http://127.0.0.1:5000> (port 5000)

### Points de terminaison utiles

- POST /signup – création de compte (hash bcrypt)
- POST /login – vérification email/mot de passe, création de session + renvoi du prénom
- POST /logout – vider la session
- POST /reset-password – réinitialisation du mot de passe (sans email, version locale)
  CORS est activé avec supports_credentials=True pour permettre l'utilisation des cookies/session côté navigateur.

## Contexte
Mise en place d’une page **Contact** professionnelle et responsive, avec enregistrement des messages en base, et accusé de réception optionnel par e-mail.

## Changements principaux
### Frontend
- Nouvelle page **Contact** (UI moderne, responsive, accessible).
- Formulaire avec champs obligatoires : nom, e-mail, sujet (Information / Réclamation / Aide / Autre), message.
- CTA secondaires : **Appeler maintenant** (tel:) et **Écrire un e-mail** (mailto:).
- Affichage du badge utilisateur (prénom) et bouton **Déconnexion** (mêmes comportements que Home).
- Feuilles de style dédiées (mise en page “split” + polices + contrastes).
- Messages d’état et validations côté client.

### Backend (Flask)
- Endpoint `POST /api/contact` : validation, **enregistrement** en DB (`ventevetements.contact_messages`) et **retour JSON**.
- Accusé de réception **optionnel** par e-mail si SMTP est configuré via variables d’environnement (`SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM`).
- Endpoint d’inspection **admin** `GET /api/admin/contact-messages` (liste des derniers messages).
- Ajout du modèle `ContactMessage` + `to_dict()`.
- Ajout de la gestion d’**upload** et constantes (`UPLOAD_FOLDER`, `ALLOWED_EXTENSIONS`) + route `/uploads/<filename>` (utilisée par la création de produits).
- Documentation de lancement mise à jour (backend.md / frontend.md).
- Nettoyage du dépôt : `.gitignore` (node_modules, __pycache__, uploads, .env, builds).

## Schéma / DB
Table créée (si non existante) :
```sql
CREATE TABLE IF NOT EXISTS ventevetements.contact_messages (
  id BIGSERIAL PRIMARY KEY,
  nom VARCHAR(100) NOT NULL,
  email VARCHAR(255) NOT NULL,
  sujet VARCHAR(20) NOT NULL,
  message TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  status VARCHAR(20) NOT NULL DEFAULT 'nouveau',
  CONSTRAINT sujet_valide CHECK (sujet IN ('Information','Réclamation','Aide','Autre'))
);

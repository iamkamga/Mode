
```bash

cd backend

# créer un environnement virtuel (ex: Python 3.13)
python -m venv venv_py313

# activer l’environnement (Windows)
venv_py313/Scripts/activate
#instal psycopg2
pip install psycopg2-binary
pip install "psycopg[binary]"
# installer les dépendances
pip install flask flask_sqlalchemy flask_cors bcrypt psycopg2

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


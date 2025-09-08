

import os
from dotenv import load_dotenv

 
# Charger le fichier .env
load_dotenv()
 
# Récupérer les variables
DB_USER = os.getenv("DB_USER", "postgres")
DB_PASSWORD = os.getenv("DB_PASSWORD")
DB_HOST = os.getenv("DB_HOST", "localhost")
DB_PORT = os.getenv("DB_PORT", "5432")
DB_NAME = os.getenv("DB_NAME", "ventevetements")
SECRET_KEY = os.getenv("SECRET_KEY", "dev-secret")
 
# Construire l’URI pour SQLAlchemy
SQLALCHEMY_DATABASE_URI = (
    f"postgresql://{DB_USER}:{DB_PASSWORD}@{DB_HOST}:{DB_PORT}/{DB_NAME}"
)
 
SQLALCHEMY_TRACK_MODIFICATIONS = False
 
# Uploads
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
UPLOAD_FOLDER = os.path.join(BASE_DIR, "uploads")
ALLOWED_EXTENSIONS = {"png", "jpg", "jpeg", "webp", "avif", "gif"}



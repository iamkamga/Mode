

import os
 
SQLALCHEMY_DATABASE_URI = "postgresql://postgres:root@localhost:5432/ventevetements"
SQLALCHEMY_TRACK_MODIFICATIONS = False
SECRET_KEY = "secret-key-very-secret"

# Uploads
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
UPLOAD_FOLDER = os.path.join(BASE_DIR, "uploads")
ALLOWED_EXTENSIONS = {"png", "jpg", "jpeg", "webp", "avif", "gif"}


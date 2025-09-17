BEGIN;

-- Supprime le schéma s'il existe (y compris ses tables)
DROP SCHEMA IF EXISTS ventevetements CASCADE;

-- Crée un schéma neuf
CREATE SCHEMA ventevetements;

-- Définir ce schéma comme schéma courant
SET search_path TO ventevetements;

-- Crée la table users dans ce schéma
CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    nom VARCHAR(100) NOT NULL,
    prenom VARCHAR(100) NOT NULL,
    adresse TEXT NOT NULL,
    telephone VARCHAR(20) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    mot_de_passe TEXT NOT NULL,
    accepte_emails BOOLEAN NOT NULL
);
-- Table des messages de contact
CREATE TABLE IF NOT EXISTS ventevetements.contact_messages (
  id           BIGSERIAL PRIMARY KEY,
  nom          VARCHAR(100) NOT NULL,
  email        VARCHAR(255) NOT NULL,
  sujet        VARCHAR(20)  NOT NULL,
  message      TEXT         NOT NULL,
  created_at   TIMESTAMPTZ  NOT NULL DEFAULT now(),
  status       VARCHAR(20)  NOT NULL DEFAULT 'nouveau',
  CONSTRAINT sujet_valide CHECK (sujet IN ('Information','Réclamation','Aide','Autre'))
);
-- Un petit index pour l’admin (tri/recherches récents)
CREATE INDEX IF NOT EXISTS idx_contact_messages_created_at
  ON ventevetements.contact_messages (created_at DESC);

  -- Create table products
  CREATE TABLE product (
    id BIGSERIAL PRIMARY KEY,
    name TEXT NOT NULL,
    description TEXT,
    price NUMERIC(10,2) NOT NULL,
    cost NUMERIC(10,2),
    stock INTEGER NOT NULL DEFAULT 0,
    size VARCHAR(10) NOT NULL,
    color VARCHAR(50),
    category VARCHAR(50) NOT NULL,
    gender VARCHAR(10) NOT NULL,
    promo BOOLEAN NOT NULL DEFAULT FALSE,
    active BOOLEAN NOT NULL DEFAULT TRUE,
    image_url TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS ventevetements.wishlist (
  user_id BIGINT NOT NULL,
  product_id BIGINT NOT NULL,
  added_at TIMESTAMPTZ DEFAULT NOW(),

  PRIMARY KEY (user_id, product_id),
  FOREIGN KEY (user_id) REFERENCES ventevetements.users(id) ON DELETE CASCADE,
  FOREIGN KEY (product_id) REFERENCES ventevetements.product(id) ON DELETE CASCADE
);

COMMIT;
select * from users;
SELECT * FROM ventevetements.users;

-- Schéma au cas où
-- CREATE SCHEMA IF NOT EXISTS ventevetements;

SELECT * 
FROM ventevetements.contact_messages
ORDER BY id DESC
LIMIT 10;

-- Select table product
select * from product;
--- Schéma public au cas où
-- CREATE SCHEMA IF NOT EXISTS public;
SELECT * FROM public.users;
--- Compte le nombre d'utilisateurs
SELECT count(*) FROM ventevetements.users;
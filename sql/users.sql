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

COMMIT;
select * from users;
SELECT * FROM ventevetements.users;


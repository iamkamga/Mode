# Lancer le frontend (React)
Ouvrez le dossier frontend dans une deuxième fenêtre VS Code (ou un autre terminal).
``` bash
cd frontend

# installer les packages
npm install

# lancer l’app en dev
npm start
```
#### Le frontend démarre sur http://localhost:3000 . Pages actuelles :

- Accueil (carrousel + sections)

- Connexion / Inscription / Mot de passe oublié (connexion réelle via API)

- Produits (grille statique, barre de recherche visuelle, pagination par flèches)

    - La recherche/filtrage est visuel (non branché base/filtre serveur dans cette version).
- Lorsque l'utilisateur est connecté, le logo utilisateur orange affiche son prénom (stocké dans localStorage après connexion). Sinon, il n'apparaît pas.
import React from 'react';

function Home() {
  const prenom = localStorage.getItem("prenom");

  return (
    <div className="container mt-5">
      <h1>Je suis accueil</h1>
      {prenom && <p>Bienvenue, {prenom} !</p>}
    </div>
  );
}

export default Home;

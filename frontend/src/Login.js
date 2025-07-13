import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

function Login() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [motDePasse, setMotDePasse] = useState('');
  const [message, setMessage] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const response = await axios.post(
        'http://127.0.0.1:5000/login',
        { email, mot_de_passe: motDePasse },
        { withCredentials: true }
      );

      if (response.status === 200 && response.data.message) {
        localStorage.setItem("prenom", response.data.prenom);
        navigate('/home');
      }
    } catch (error) {
      console.error(error);
      setMessage(error.response?.data?.error || "Email ou mot de passe incorrect.");
    }
  };

  return (
    <div style={{
      minHeight: '100vh',
      backgroundColor: '#333',
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      padding: '20px'
    }}>
      <div className="card p-4" style={{
        maxWidth: '400px',
        width: '100%',
        backgroundColor: '#fff',
        borderRadius: '8px',
        boxShadow: '0 0 20px rgba(0,0,0,0.5)'
      }}>
        <h2 className="text-center mb-4">Connexion</h2>

        {message && <div className="alert alert-danger">{message}</div>}

        <form onSubmit={handleSubmit}>
          <div className="mb-3">
            <label>Email</label>
            <input
              type="email"
              className="form-control"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="mb-3">
            <label>Mot de passe</label>
            <input
              type="password"
              className="form-control"
              value={motDePasse}
              onChange={(e) => setMotDePasse(e.target.value)}
              required
            />
          </div>

          <button
            type="submit"
            className="btn btn-warning w-100"
            style={{
              backgroundColor: '#ff7f00',
              borderColor: '#ff7f00',
              color: '#fff'
            }}
          >
            Se connecter
          </button>
        </form>

        <div className="mt-3 text-center">
          <a href="/forgot-password" onClick={() => {
              localStorage.setItem("resetEmail", email);
              }}>
              Mot de passe oublié ?
          </a>
        </div>
      </div>
    </div>
  );
}

export default Login;

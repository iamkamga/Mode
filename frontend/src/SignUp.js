
import React, { useState } from 'react';
import axios from 'axios';

function SignUp() {
    const [formData, setFormData] = useState({
        nom: '',
        prenom: '',
        adresse: '',
        telephone: '',
        email: '',
        mot_de_passe: '',
        confirmation_mdp: '',
        accepte_emails: false
    });

    const [message, setMessage] = useState('');
    const [messageType, setMessageType] = useState('info');

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;
        setFormData({
            ...formData,
            [name]: type === 'checkbox' ? checked : value
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        // Vérifier confirmation mot de passe
        if (formData.mot_de_passe !== formData.confirmation_mdp) {
            setMessageType('danger');
            setMessage('Les mots de passe ne correspondent pas.');
            return;
        }

        if (formData.mot_de_passe.length < 8) {
            setMessageType('danger');
            setMessage('Le mot de passe doit contenir au moins 8 caractères.');
            return;
        }

        try {
            const res = await axios.post('http://localhost:5000/signup', formData);
            setMessageType('success');
            setMessage(res.data.message);
        } catch (error) {
            setMessageType('danger');
            setMessage(error.response?.data?.error || 'Erreur lors de la création du compte.');
        }
    };

return (
    <div
        className="d-flex justify-content-center align-items-center vh-100"
        style={{ backgroundColor: "#f8f8f8" }}
    >
        <div
            className="card p-5"
            style={{
                width: "420px",
                border: "1px solid #e0e0e0",
                borderRadius: "12px",
                boxShadow: "none",
                backgroundColor: "#ffffff"
            }}
        >
            <h2
                className="mb-4 text-center"
                style={{ fontWeight: "600", color: "#333" }}
            >
                Créer mon compte
            </h2>

            {message && (
                <div
                    className={`alert alert-${messageType}`}
                    role="alert"
                >
                    {message}
                </div>
            )}

            <form onSubmit={handleSubmit}>
                <div className="mb-3">
                    <label>Nom</label>
                    <input
                        type="text"
                        className="form-control form-control-lg"
                        name="nom"
                        value={formData.nom}
                        onChange={handleChange}
                        required
                    />
                </div>
                <div className="mb-3">
                    <label>Prénom</label>
                    <input
                        type="text"
                        className="form-control form-control-lg"
                        name="prenom"
                        value={formData.prenom}
                        onChange={handleChange}
                        required
                    />
                </div>
                <div className="mb-3">
                    <label>Adresse</label>
                    <input
                        type="text"
                        className="form-control form-control-lg"
                        name="adresse"
                        value={formData.adresse}
                        onChange={handleChange}
                        required
                    />
                </div>
                <div className="mb-3">
                    <label>Téléphone</label>
                    <input
                        type="tel"
                        className="form-control form-control-lg"
                        name="telephone"
                        value={formData.telephone}
                        onChange={handleChange}
                        required
                        pattern="^\+?\d{10,15}$"
                    />
                    <div className="form-text">
                        Ex. +33612345678 ou 0612345678
                    </div>
                </div>
                <div className="mb-3">
                    <label>Email</label>
                    <input
                        type="email"
                        className="form-control form-control-lg"
                        name="email"
                        value={formData.email}
                        onChange={handleChange}
                        required
                    />
                </div>
                <div className="mb-3">
                    <label>Mot de passe</label>
                    <input
                        type="password"
                        className="form-control form-control-lg"
                        name="mot_de_passe"
                        value={formData.mot_de_passe}
                        onChange={handleChange}
                        required
                        minLength="8"
                    />
                </div>
                <div className="mb-3">
                    <label>Confirmation du mot de passe</label>
                    <input
                        type="password"
                        className="form-control form-control-lg"
                        name="confirmation_mdp"
                        value={formData.confirmation_mdp}
                        onChange={handleChange}
                        required
                    />
                </div>
                <div className="form-check mb-3">
                    <input
                        type="checkbox"
                        className="form-check-input"
                        name="accepte_emails"
                        checked={formData.accepte_emails}
                        onChange={handleChange}
                    />
                    <label className="form-check-label">
                        J’accepte de recevoir la newsletter
                    </label>
                </div>
                <button
                    type="submit"
                    className="btn w-100"
                    style={{
                        backgroundColor: "#ff6600",
                        color: "#fff",
                        fontWeight: "bold",
                        border: "none",
                        fontSize: "16px"
                    }}
                >
                    Créer mon compte
                </button>
            </form>
        </div>
    </div>
);


}

export default SignUp;

import React, { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [message, setMessage] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    const savedEmail = localStorage.getItem("resetEmail");
    if (savedEmail) {
      setEmail(savedEmail);
    }
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (newPassword !== confirmPassword) {
      setMessage("Les mots de passe ne correspondent pas.");
      return;
    }

    try {
      const res = await axios.post("http://127.0.0.1:5000/reset-password", {
        email,
        new_password: newPassword,
      });
      setMessage(res.data.message);

      // facultatif : redirection après 3 secondes
      setTimeout(() => {
        navigate("/");
      }, 3000);
    } catch (error) {
      setMessage(
        error.response?.data?.error || "Erreur lors de la réinitialisation."
      );
    }
  };

  return (
    <div
      className="d-flex justify-content-center align-items-center vh-100"
      style={{ backgroundColor: "#333" }}
    >
      <div className="p-5 bg-white rounded" style={{ width: "400px" }}>
        <h2 className="text-center mb-4">Réinitialiser le mot de passe</h2>

        {message && <div className="alert alert-info">{message}</div>}

        <form onSubmit={handleSubmit}>
          <div className="mb-3">
            <label>Email</label>
            <input
              type="text"
              className="form-control"
              value={email}
              readOnly
              style={{
                backgroundColor: "#f8f9fa",
                color: "#333",
                fontWeight: "bold",
                cursor: "not-allowed",
              }}
            />
          </div>

          <div className="mb-3">
            <label>Nouveau mot de passe</label>
            <input
              type="password"
              className="form-control"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              required
            />
          </div>

          <div className="mb-3">
            <label>Confirmer le mot de passe</label>
            <input
              type="password"
              className="form-control"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
            />
          </div>

          <button
            type="submit"
            className="btn btn-warning w-100"
            style={{
              backgroundColor: "#ff7f00",
              borderColor: "#ff7f00",
              color: "#fff",
            }}
          >
            Réinitialiser
          </button>
        </form>
      </div>
    </div>
  );
}

export default ForgotPassword;

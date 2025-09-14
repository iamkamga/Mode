import React, { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [message, setMessage] = useState("");
  const [unlock, setUnlock] = useState(false); // <-- manquait
  const navigate = useNavigate();

  // on s'assure que rien ne préremplit ton email
  useEffect(() => {
    localStorage.removeItem("resetEmail");
    setEmail("");
    const t = setTimeout(() => setEmail(""), 120);
    return () => clearTimeout(t);
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (newPassword !== confirmPassword) {
      setMessage("Les mots de passe ne correspondent pas.");
      return;
    }

    try {
      const res = await axios.post("/reset-password", {
        email,
        new_password: newPassword,
      });
      setMessage(res.data.message);

      setTimeout(() => {
        navigate("/login"); // ou "/"
      }, 1500);
    } catch (error) {
      setMessage(
        error.response?.data?.error || "Erreur lors de la réinitialisation."
      );
    }
  };

  return (
    <div
      className="d-flex justify-content-center align-items-center vh-100"
      style={{ backgroundColor: "#2c2c2c" }}
    >
      <div className="p-5 bg-white rounded shadow" style={{ width: "400px" }}>
        <h2 className="text-center mb-4">Réinitialiser le mot de passe</h2>

        {message && <div className="alert alert-info">{message}</div>}

        <form onSubmit={handleSubmit} autoComplete="off" noValidate>
          {/* appâts pour absorber l’autofill */}
          <input
            type="text"
            name="fakeuser"
            autoComplete="username"
            style={{ display: "none" }}
          />
          <input
            type="password"
            name="fakepass"
            autoComplete="new-password"
            style={{ display: "none" }}
          />

          <div className="mb-3">
            <label className="form-label">Email</label>
            <input
              type="text"
              inputMode="email"
              className="form-control"
              placeholder="votre@email.com"
              autoComplete="off"
              autoCorrect="off"
              autoCapitalize="none"
              name="contact_email_6f8c"
              id="contact_email_6f8c"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              readOnly={!unlock} // verrouillé au montage…
              onFocus={() => setUnlock(true)} // …déverrouillé au premier focus
              required
            />
          </div>

          <div className="mb-3">
            <label className="form-label">Nouveau mot de passe</label>
            <input
              type="password"
              className="form-control"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              autoComplete="new-password"
              required
            />
          </div>

          <div className="mb-4">
            <label className="form-label">Confirmer le mot de passe</label>
            <input
              type="password"
              className="form-control"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              autoComplete="new-password"
              required
            />
          </div>

          <button
            type="submit"
            className="btn w-100"
            style={{
              backgroundColor: "#ff7f00",
              borderColor: "#ff7f00",
              color: "#fff",
              fontWeight: "bold",
              borderRadius: 9999,
              padding: "10px 16px",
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

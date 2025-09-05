import React, { useEffect, useRef, useState } from "react";
import axios from "axios";
import { Link } from "react-router-dom";
import "./css/contact-split.css"; // <-- nouveau CSS
// import "../css/contact.css"; // <-- ancien CSS, à supprimer si non utilisé
import Header from "./Layouts/Header.js";
import Footer from "./Layouts/Footer.js";

export default function Contact() {
  // --- formulaire
  const [form, setForm] = useState({ nom: "", email: "", message: "" });
  const [sending, setSending] = useState(false);
  const [alert, setAlert] = useState(null);
  const alertRef = useRef(null);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.nom || !form.email || !form.message) {
      setAlert({ type: "danger", text: "Tous les champs sont obligatoires." });
      alertRef.current?.focus();
      return;
    }
    setSending(true);
    setAlert(null);
    try {
      // await axios.post(
      //   "http://127.0.0.1:5000/api/contact",
      //   { ...form, sujet: "Information" },
      //   {
      //     headers: { "Content-Type": "application/json" },
      //     withCredentials: true,
      await axios.post("http://127.0.0.1:5000/api/contact", form, {
        headers: { "Content-Type": "application/json" },
        withCredentials: true,
      });
      setAlert({
        type: "success",
        text: "Votre message a été envoyé avec succès.",
      });
      setForm({ nom: "", email: "", message: "" });
      alertRef.current?.focus();
    } catch (err) {
      const msg = err?.response?.data?.error || "Une erreur est survenue.";
      setAlert({ type: "danger", text: msg });
      alertRef.current?.focus();
    } finally {
      setSending(false);
    }
  };
  // coordonnées (à personnaliser pour appeler et email)
  const COMPANY = {
    phone: "+1 438-5535-0101",
    email: "casamode@casamode.com",
  };

  return (
    <>
      {/* HEADER  container-fluid header*/}
      <Header />

      {/* Section contact “split” */}
      <section className="contact-split">
        {/* Colonne gauche : formulaire (fond sombre) */}
        <aside className="split-left">
          <div className="left-inner">
            <h2 className="left-title">Entrer en contact</h2>
            <p className="left-sub">
              Vous avez une demande ou un feedback pour nous&nbsp;? Remplissez
              le formulaire ci-dessous pour contacter notre équipe.
            </p>

            {alert && (
              <div
                ref={alertRef}
                tabIndex={-1}
                className={`alert ${
                  alert.type === "success" ? "alert-success" : "alert-danger"
                } mt-2`}
                role="status"
                aria-live="polite"
              >
                {alert.text}
              </div>
            )}

            <form className="contact-form" onSubmit={handleSubmit} noValidate>
              <label htmlFor="nom" className="form-label">
                Name
              </label>
              <input
                id="nom"
                name="nom"
                type="text"
                className="form-input"
                placeholder="Enter your Name"
                value={form.nom}
                onChange={handleChange}
                required
              />

              <label htmlFor="email" className="form-label">
                Email
              </label>
              <input
                id="email"
                name="email"
                type="email"
                className="form-input"
                placeholder="Enter a valid email address"
                value={form.email}
                onChange={handleChange}
                required
              />
              {/* Objet */}

              <label htmlFor="sujet" className="form-label">
                Objet du message
              </label>
              <select
                id="sujet"
                name="sujet"
                className="form-input"
                value={form.sujet}
                onChange={handleChange}
                required
              >
                <option className="info">Information</option>
                <option>Réclamation</option>
                <option>Aide</option>
                <option>Autre</option>
              </select>

              {/* Message */}
              <label htmlFor="message" className="form-label">
                Comment pouvons-nous vous aider?
              </label>
              <textarea
                id="message"
                name="message"
                className="form-textarea"
                rows={6}
                placeholder="Votre message…"
                value={form.message}
                onChange={handleChange}
                required
              />

              <button className="btn-submit" disabled={sending}>
                {sending ? "Envoi…" : "SOUMETTRE"}
              </button>
              <hr></hr>
              <br></br>

              {/* <small className="credit">Image de Freepik</small> */}
              {/* CTA secondaires accessibles */}
              <div className="d-grid gap-2">
                <a
                  href={`tel:${COMPANY.phone}`}
                  className="btn btn-success"
                  aria-label="Appeler maintenant le service client"
                >
                  Appeler maintenant
                </a>
                <a
                  href={`mailto:${COMPANY.email}?subject=Contact%20CasaMode`}
                  className="btn btn-outline-secondary"
                  aria-label="Écrire un e-mail au service client"
                >
                  Écrire un e-mail
                </a>
              </div>
            </form>
          </div>
        </aside>

        {/* Colonne droite : titre, image, adresses */}
        <section className="split-right" aria-labelledby="titleContact">
          <div className="right-inner">
            <h1 id="titleContact" className="right-title">
              Nous contacter
            </h1>
            <p className="right-sub">
              Des questions ou des remarques&nbsp;? Écrivez-nous simplement un
              message&nbsp;!
            </p>

            <div className="hero-image">
              {/* Remplace l’image par la tienne si besoin */}
              <img src="/images/baniere_Homme.webp" alt="Accueil client" />
            </div>

            <div className="locations">
              <div className="loc">
                <h6>Montréal</h6>
                <p>
                  45 chemin Pirrama,
                  <br />
                  Pyrmont Nouvelle-Galles du Sud 2022
                </p>
              </div>
              <div className="loc">
                <h6>Saint-Zotique</h6>
                <p>
                  163,Collins,
                  <br />
                  Rue principal VIC 3000
                </p>
              </div>
              <div className="loc">
                <h6>Los Angeles</h6>
                <p>
                  340 Main St, Venise CA
                  <br />
                  90291, États-Unis
                </p>
              </div>
              <div className="loc">
                <h6>Otawa</h6>
                <p>
                  730 Set St, Brichi CA
                  <br />
                  98986, Canada
                </p>
              </div>
              <div className="loc">
                <h6>Toronto</h6>
                <p>
                  244 Main St, St-luis CA
                  <br />
                  549854, Canada
                </p>
              </div>
              <div className="loc">
                <h6>NewYork</h6>
                <p>
                  700 Main St, Dali PA
                  <br />
                  56165, États-Unis
                </p>
              </div>
            </div>
          </div>
          {/* Section */}
        </section>
      </section>

      {/* FOOTER */}
      <Footer />
    </>
  );
}

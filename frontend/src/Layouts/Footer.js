import { Link } from "react-router-dom";

export default function Footer() {
  {
    /* FOOTER */
  }
  return (
    <footer className="text-lg-start mt-5 py-4 border-top footer">
      <div className="container">
        <div className="d-flex justify-content-between">
          <div className="d-flex flex-column">
            <p style={{ fontSize: "18px" }}>
              <Link to="/home" className="text-dark text-decoration-none">
                CasaMode
              </Link>
            </p>
            <p>Copyright © 2025 CasaMode. Tous droits réservés.</p>
          </div>

          <div className="d-flex flex-column text-end">
            <p className="mb-1">
              <a href="#" className="text-dark text-decoration-none">
                Mentions légales
              </a>
            </p>
            <p className="mb-1">
              <a href="contact" className="text-dark text-decoration-none">
                Contact
              </a>
            </p>
          </div>
        </div>

        <div className="d-flex justify-content-center gap-4 my-3">
          <a href="#" className="text-dark">
            <i className="bi bi-facebook fs-4"></i> CasaMode
          </a>
          <a href="#" className="text-dark">
            <i className="bi bi-twitter fs-4"></i> CasaMode
          </a>
          <a href="#" className="text-dark">
            <i className="bi bi-instagram fs-4"></i> CasaMode_officiel
          </a>
          <a href="#" className="text-dark">
            <i className="bi bi-tiktok fs-4"></i> CasaMode_officiel
          </a>
        </div>
      </div>
    </footer>
  );
}

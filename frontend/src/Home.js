import "bootstrap/dist/css/bootstrap.min.css";
import "bootstrap-icons/font/bootstrap-icons.css";
import "./css/style.css";
import Header from "./Layouts/Header.js";
import Footer from "./Layouts/Footer.js";

function Home() {
  return (
    <div>
      {/* HEADER */}
      <Header />

      {/* HERO BANNER */}
      <div
        id="carouselAccueil"
        className="carousel slide position-relative"
        data-bs-ride="carousel"
      >
        <div
          className="position-absolute start-50 top-50 translate-middle text-center"
          style={{ zIndex: 10 }}
        >
          <h2
            style={{
              fontSize: "60px",
              color: "white",
              textShadow: "0 2px 4px rgba(0,0,0,0.6)",
              marginBottom: "20px",
            }}
          >
            Nouvelle collection été 2025
          </h2>

          <a
            href="products"
            className="btn text-light"
            style={{
              padding: "12px 25px",
              fontSize: "25px",
              borderRadius: "30px",
              border: "2px solid white",
              backgroundColor: "transparent",
            }}
          >
            Découvrir la collection
          </a>
        </div>

        <div className="carousel-inner rounded shadow">
          <div className="carousel-item active">
            <img
              src="/images/banniere_Femme.jpg"
              className="d-block w-100"
              alt="Bannière Femme"
            />
          </div>
          <div className="carousel-item">
            <img
              src="/images/baniere_Homme.webp"
              className="d-block w-100"
              alt="Bannière Homme"
            />
          </div>
          <div className="carousel-item">
            <img
              src="/images/baniere_Mixte.webp"
              className="d-block w-100"
              alt="Bannière Mixte"
            />
          </div>
        </div>

        <button
          className="carousel-control-prev"
          type="button"
          data-bs-target="#carouselAccueil"
          data-bs-slide="prev"
        >
          <span className="carousel-control-prev-icon"></span>
        </button>
        <button
          className="carousel-control-next"
          type="button"
          data-bs-target="#carouselAccueil"
          data-bs-slide="next"
        >
          <span className="carousel-control-next-icon"></span>
        </button>
      </div>

      {/* SECTIONS */}

      <div className="mt-5 text-center section-titre">
        <h2>Magasiner par genre</h2>
      </div>

      <section className="genre mt-5 mb-5">
        <div className="card shadow-sm" style={{ width: "18rem" }}>
          <img src="/images/Femme.webp" className="card-img-top" alt="Femme" />
          <div className="card-body">
            <h5 className="card-title">Femme</h5>
            <p className="card-text">Découvrez toute la collection Femme.</p>
            <a href="#" className="btn">
              Magasiner
            </a>
          </div>
        </div>

        <div className="card shadow-sm" style={{ width: "18rem" }}>
          <img src="/images/Homme.webp" className="card-img-top" alt="Homme" />
          <div className="card-body">
            <h5 className="card-title">Homme</h5>
            <p className="card-text">Découvrez toute la collection Homme.</p>
            <a href="#" className="btn">
              Magasiner
            </a>
          </div>
        </div>
      </section>

      <div className="mt-5 text-center section-titre">
        <h2>Nos tendances</h2>
      </div>

      <section className="tendance mt-5 mb-5 container">
        <div className="card shadow-sm" style={{ width: "18rem" }}>
          <img
            src="/images/swim.webp"
            className="card-img-top"
            alt="À l'eau!"
          />
          <div className="card-body">
            <h5 className="card-title">À l'eau!</h5>
            <p className="card-text">
              Découvrez toutes les tendances de cette collection.
            </p>
            <a href="#" className="btn">
              Découvrir
            </a>
          </div>
        </div>

        <div className="card shadow-sm" style={{ width: "18rem" }}>
          <img
            src="/images/casual.webp"
            className="card-img-top"
            alt="Casual"
          />
          <div className="card-body">
            <h5 className="card-title">Décontracté avec style</h5>
            <p className="card-text">
              Découvrez toutes les tendances de cette collection.
            </p>
            <a href="#" className="btn">
              Découvrir
            </a>
          </div>
        </div>

        <div className="card shadow-sm" style={{ width: "18rem" }}>
          <img
            src="/images/chicMadame.webp"
            className="card-img-top"
            alt="Chic Madame"
          />
          <div className="card-body">
            <h5 className="card-title">Chic Madame</h5>
            <p className="card-text">
              Découvrez toutes les tendances de cette collection.
            </p>
            <a href="#" className="btn">
              Découvrir
            </a>
          </div>
        </div>

        <div className="card shadow-sm" style={{ width: "18rem" }}>
          <img
            src="/images/chicMonsieur.webp"
            className="card-img-top"
            alt="Chic Monsieur"
          />
          <div className="card-body">
            <h5 className="card-title">Chic Monsieur</h5>
            <p className="card-text">
              Découvrez toutes les tendances de cette collection.
            </p>
            <a href="#" className="btn">
              Découvrir
            </a>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <Footer />
    </div>
  );
}

export default Home;

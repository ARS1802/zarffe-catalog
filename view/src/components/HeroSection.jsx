import Marca from "./Marca.jsx";
import bolsa from "../assets/Bolsa.jpeg";

export default function HeroSection() {
  return (
    <section className="hero container" aria-labelledby="hero-titulo">
      <div className="row align-items-center g-4 g-lg-5">
        <div className="col-lg-7 hero-texto">
          <Marca compacta />
          <p className="sobretitulo mt-4">
            Da nossa fábrica, para a sua história
          </p>
          <h1 id="hero-titulo">
            Feito para estar
            <br />
            com <em>você.</em>
          </h1>
          <p className="hero-descricao">
            Zarffe fabrica seus produtos com materiais selecionados a mão e
            ferramentas de alta precisão. Os modelos são arquitetados por Carlos
            Barbosa, um especialista com mais de 20 anos de experiência no
            mercado. Zarffe é fornecedora de várias grandes lojas do Ceará e se
            encontra como pioneira no mercado de Fortaleza - capital do estado e
            aonde a fabrica reside.
          </p>
          <div className="d-flex flex-wrap align-items-center gap-4 mt-4">
            <a className="btn btn-primary" href="#/contato">
              Entre em contato <span aria-hidden="true">↗</span>
            </a>
            <button
              className="link-editorial"
              onClick={() =>
                document
                  .getElementById("colecoes")
                  ?.scrollIntoView({ behavior: "smooth" })
              }
            >
              Explore o catálogo <span aria-hidden="true">↓</span>
            </button>
          </div>
        </div>
        <div className="col-lg-5">
          <figure className="hero-foto mb-0">
            <img
              src={bolsa}
              alt="Bolsa Zarffe bege com alças e ferragens douradas"
              fetchPriority="high"
            />
            <figcaption>
              <span>O cuidado está nos detalhes.</span>
              <span className="small">Design Zarffe · Fortaleza, CE</span>
            </figcaption>
            <span className="hero-selo">
              Z<span>DESIGN AUTORAL</span>
            </span>
          </figure>
        </div>
      </div>
      <div className="hero-valores row g-4">
        <div className="col-12 col-sm-4">
          <span className="valor-destaque">20+ anos</span>
          <span>de experiência em cada criação</span>
        </div>
        <div className="col-12 col-sm-4">
          <span className="valor-destaque">Escolhidos a mão</span>
          <span>materiais que fazem a diferença</span>
        </div>
        <div className="col-12 col-sm-4">
          <span className="valor-destaque">Feito no Ceará</span>
          <span>da nossa fábrica em Fortaleza</span>
        </div>
      </div>
    </section>
  );
}

import HeroSection from "../components/HeroSection.jsx";
import Carousel from "../components/Carousel.jsx";
import { categorias } from "../catalogo.js";

export default function Home({ notificar, onSelecionar }) {
  return (
    <>
      <HeroSection />
      <div className="colecoes container" id="colecoes">
        <div className="colecoes-intro">
          <span className="sobretitulo">NOSSO CATÁLOGO</span>
          <p>Encontre o seu próximo essencial.</p>
        </div>
        {categorias.map((categoria, indice) => (
          <Carousel
            key={categoria.id}
            categoria={categoria}
            indice={indice}
            notificar={notificar}
            onSelecionar={onSelecionar}
          />
        ))}
      </div>
      <section className="convite container">
        <span className="sobretitulo">VAMOS CONVERSAR?</span>
        <h2>
          O próximo detalhe da sua história
          <br />
          pode começar aqui.
        </h2>
        <a className="btn btn-primary" href="#/contato">
          Entre em contato <span aria-hidden="true">↗</span>
        </a>
      </section>
    </>
  );
}

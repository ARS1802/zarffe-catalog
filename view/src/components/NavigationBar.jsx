import Marca from "./Marca.jsx";

export default function NavigationBar({ emContato, emHome }) {
  return (
    <header className="cabecalho">
      <div className="faixa-origem">
        Design autoral. Materiais selecionados. <span>Feito no Ceará.</span>
      </div>
      <nav className="navbar container" aria-label="Navegação principal">
        <a className="navbar-brand m-0" href="#/" aria-label="Zarffe — Home">
          <Marca />
        </a>
        <div className="nav align-items-center gap-2 gap-sm-4">
          <a
            className={`nav-link ${emHome ? "active" : ""}`}
            href="#/"
            aria-current={emHome ? "page" : undefined}
          >
            Home
          </a>
          <a
            className={`nav-link ${emContato ? "active" : ""}`}
            href="#/contato"
            aria-current={emContato ? "page" : undefined}
          >
            Contato <span aria-hidden="true">↗</span>
          </a>
        </div>
      </nav>
    </header>
  );
}

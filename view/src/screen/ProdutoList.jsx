import { useState } from "react";
import ProdutoCard from "../components/ProdutoCard.jsx";
import { categorias } from "../catalogo.js";
import useProdutos from "../hooks/useProdutos.js";

export default function ProdutoList({ categoria, notificar, onSelecionar }) {
  const [limite, setLimite] = useState(24);
  const { produtos, carregando, erro, temMais, tentarNovamente } = useProdutos(
    categoria,
    limite,
    notificar,
  );

  return (
    <div className="container pagina-catalogo">
      <nav aria-label="Localização">
        <ol className="breadcrumb">
          <li className="breadcrumb-item">
            <a href="#/">Home</a>
          </li>
          <li className="breadcrumb-item active" aria-current="page">
            {categoria.titulo}
          </li>
        </ol>
      </nav>
      <header className="pagina-titulo">
        <span className="sobretitulo">COLEÇÃO ZARFFE</span>
        <h1>{categoria.titulo}</h1>
        <p>{categoria.descricao}</p>
      </header>
      <div className="catalogo-filtros">
        <nav className="d-flex flex-wrap gap-2" aria-label="Coleções">
          {categorias.map((item) => (
            <a
              key={item.id}
              className={`btn btn-sm ${item.id === categoria.id ? "btn-primary" : "btn-outline-primary"}`}
              href={`#/produtos/${item.id}`}
              aria-current={item.id === categoria.id ? "page" : undefined}
            >
              {item.titulo}
            </a>
          ))}
        </nav>
        <span className="small" aria-live="polite">
          {produtos.length} modelos em exibição
        </span>
      </div>
      <div
        className="row row-cols-1 row-cols-sm-2 row-cols-lg-4 g-4 grade-produtos"
        aria-busy={carregando}
      >
        {produtos.map((produto) => (
          <div className="col" key={produto.id}>
            <ProdutoCard
              produto={produto}
              categoria={categoria}
              onSelecionar={onSelecionar}
            />
          </div>
        ))}
      </div>
      {erro && (
        <div className="estado-catalogo mt-4">
          <p>{erro}</p>
          <button
            className="btn btn-outline-primary"
            disabled={carregando}
            onClick={tentarNovamente}
          >
            Tentar novamente
          </button>
        </div>
      )}
      {!carregando && !erro && produtos.length === 0 && (
        <div className="estado-catalogo">
          <h2>Novos modelos estão a caminho.</h2>
          <p className="mb-0">Nenhum produto cadastrado nesta coleção ainda.</p>
        </div>
      )}
      <div className="catalogo-paginacao">
        {carregando ? (
          <p role="status">
            <span
              className="spinner-border spinner-border-sm me-2"
              aria-hidden="true"
            />
            Carregando modelos…
          </p>
        ) : !erro && temMais ? (
          <button
            className="btn btn-outline-primary"
            onClick={() => setLimite((atual) => atual + 16)}
          >
            Mostrar mais <span aria-hidden="true">↓</span>
          </button>
        ) : !erro && produtos.length > 0 ? (
          <p>Você já viu todos os modelos desta coleção.</p>
        ) : null}
        {produtos.length > 0 && (
          <p className="nota-imagens">
            Imagens ilustrativas. Consulte os detalhes de cada modelo.
          </p>
        )}
      </div>
    </div>
  );
}

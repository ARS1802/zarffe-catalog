import { useRef } from "react";
import ProdutoCard from "./ProdutoCard.jsx";
import useProdutos from "../hooks/useProdutos.js";

export default function Carousel({
  categoria,
  notificar,
  onSelecionar,
  indice,
}) {
  const faixa = useRef(null);
  const { produtos, carregando, erro, tentarNovamente } = useProdutos(
    categoria,
    15,
    notificar,
  );

  function deslizar(direcao) {
    const reduzirMovimento = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    faixa.current?.scrollBy({
      left: direcao * faixa.current.clientWidth,
      behavior: reduzirMovimento ? "instant" : "smooth",
    });
  }

  return (
    <section
      className="colecao"
      aria-labelledby={`titulo-${categoria.id}`}
      aria-busy={carregando}
    >
      <div className="colecao-cabecalho">
        <div>
          <span className="sobretitulo colecao-indice">
            {String(indice + 1).padStart(2, "0")} / COLEÇÃO ZARFFE
          </span>
          <h2 id={`titulo-${categoria.id}`}>
            <a href={`#/produtos/${categoria.id}`}>
              {categoria.titulo} <span aria-hidden="true">↗</span>
            </a>
          </h2>
          <p>{categoria.descricao}</p>
        </div>
        <div className="colecao-acoes">
          <a className="link-editorial" href={`#/produtos/${categoria.id}`}>
            Ver coleção <span aria-hidden="true">↗</span>
          </a>
          <div className="d-flex gap-2">
            <button
              className="btn-seta"
              onClick={() => deslizar(-1)}
              disabled={!produtos.length}
              aria-label={`Voltar no carrossel de ${categoria.titulo.toLowerCase()}`}
              aria-controls={`faixa-${categoria.id}`}
            >
              ←
            </button>
            <button
              className="btn-seta"
              onClick={() => deslizar(1)}
              disabled={!produtos.length}
              aria-label={`Avançar no carrossel de ${categoria.titulo.toLowerCase()}`}
              aria-controls={`faixa-${categoria.id}`}
            >
              →
            </button>
          </div>
        </div>
      </div>
      {carregando ? (
        <div className="estado-catalogo" role="status">
          <span
            className="spinner-border spinner-border-sm"
            aria-hidden="true"
          />{" "}
          Carregando {categoria.titulo.toLowerCase()}…
        </div>
      ) : erro ? (
        <div className="estado-catalogo">
          <p>{erro}</p>
          <button className="btn btn-outline-primary" onClick={tentarNovamente}>
            Tentar novamente
          </button>
        </div>
      ) : produtos.length === 0 ? (
        <div className="estado-catalogo">
          <p className="mb-1">Novos modelos estão a caminho.</p>
          <span>Nenhum produto cadastrado nesta coleção ainda.</span>
        </div>
      ) : (
        <div
          id={`faixa-${categoria.id}`}
          className="carrossel-faixa"
          ref={faixa}
          tabIndex={0}
          aria-label={`Modelos de ${categoria.titulo.toLowerCase()}`}
        >
          {produtos.slice(0, 15).map((produto) => (
            <ProdutoCard
              key={produto.id}
              produto={produto}
              categoria={categoria}
              onSelecionar={onSelecionar}
            />
          ))}
        </div>
      )}
    </section>
  );
}

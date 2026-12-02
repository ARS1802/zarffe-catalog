import { nomeGenero } from "../catalogo.js";

export default function ProdutoCard({ produto, categoria, onSelecionar }) {
  return (
    <button
      type="button"
      className="produto-card"
      onClick={() => onSelecionar(produto, categoria)}
      aria-label={`Ver detalhes de ${produto.nome}`}
    >
      <span className={`produto-foto foto-${categoria.id}`}>
        <img
          src={categoria.imagem}
          alt={`${produto.nome} — imagem ilustrativa de ${categoria.titulo.toLowerCase()}`}
          loading="lazy"
        />
        <span className="produto-abrir" aria-hidden="true">
          ↗
        </span>
      </span>
      <span className="produto-info">
        <span className="produto-genero">{nomeGenero(produto.genero)}</span>
        <span className="produto-nome">{produto.nome}</span>
        <span className="produto-detalhes">
          Conheça os detalhes <span aria-hidden="true">↗</span>
        </span>
      </span>
    </button>
  );
}

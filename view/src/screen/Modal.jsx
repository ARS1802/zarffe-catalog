import { useEffect, useState } from "react";
import BootstrapModal from "react-bootstrap/Modal";
import Acordions from "../components/Acordions.jsx";
import { nomeGenero } from "../catalogo.js";
import { getMaterialPorId } from "../../../controller/fetchers/material/getById.js";
import { getAlcaPorId } from "../../../controller/fetchers/alca/getById.js";
import { getFerragemPorId } from "../../../controller/fetchers/ferragem/getById.js";
import { getZiperPorId } from "../../../controller/fetchers/ziper/getById.js";

const componentes = [
  { campo: "material_id", titulo: "Material", buscar: getMaterialPorId },
  { campo: "alca_id", titulo: "Alça", buscar: getAlcaPorId },
  { campo: "ferragem_id", titulo: "Ferragem", buscar: getFerragemPorId },
  { campo: "ziper_id", titulo: "Zíper", buscar: getZiperPorId },
];

export default function Modal({
  produto,
  categoria,
  onFechar,
  notificar,
  children,
}) {
  const [estados, setEstados] = useState({});
  const [tentativa, setTentativa] = useState(0);
  const aspectos = componentes.filter(
    (componente) => produto[componente.campo] != null,
  );

  useEffect(() => {
    let ativo = true;

    async function carregar(componente) {
      const campo = componente.campo;
      setEstados((atuais) => ({ ...atuais, [campo]: { carregando: true } }));
      try {
        const dados = await componente.buscar(produto[campo]);
        if (!dados || typeof dados !== "object" || Array.isArray(dados))
          throw new Error("Não foi possível ler os detalhes deste componente.");
        if (!ativo) return;
        setEstados((atuais) => ({
          ...atuais,
          [campo]: { dados, carregando: false },
        }));
        notificar({
          tipo: "sucesso",
          titulo: componente.titulo,
          mensagem: `Detalhes de ${produto.nome} carregados.`,
        });
      } catch (falha) {
        if (!ativo) return;
        const mensagem =
          falha instanceof TypeError
            ? "Não foi possível carregar este componente. Tente novamente."
            : falha.message;
        setEstados((atuais) => ({
          ...atuais,
          [campo]: { erro: mensagem, carregando: false },
        }));
        notificar({ tipo: "erro", titulo: componente.titulo, mensagem });
      }
    }

    for (const componente of componentes) {
      if (produto[componente.campo] != null) carregar(componente);
    }
    return () => {
      ativo = false;
    };
  }, [produto, notificar, tentativa]);

  return (
    <BootstrapModal
      show
      onHide={onFechar}
      centered
      size="xl"
      backdrop="static"
      aria-labelledby="produto-titulo"
      className="produto-modal"
    >
      <BootstrapModal.Header
        closeButton
        closeLabel="Fechar detalhes do produto"
      >
        <span className="sobretitulo">
          ZARFFE / {categoria.titulo.toUpperCase()}
        </span>
      </BootstrapModal.Header>
      <BootstrapModal.Body>
        <div className="row g-0">
          <div className="col-md-6 produto-modal-detalhes">
            <span className="produto-genero">{nomeGenero(produto.genero)}</span>
            <h2 id="produto-titulo">{produto.nome}</h2>
            <p className="produto-referencia">
              Referência {String(produto.id).padStart(3, "0")}
            </p>
            <dl className="produto-medidas">
              {produto.tamanho && (
                <div>
                  <dt>Tamanho</dt>
                  <dd>{produto.tamanho}</dd>
                </div>
              )}
              {produto.dimensoes && (
                <div>
                  <dt>Dimensões</dt>
                  <dd>{produto.dimensoes}</dd>
                </div>
              )}
              {produto.notebookSleeve != null && (
                <div>
                  <dt>Compartimento para notebook</dt>
                  <dd>{produto.notebookSleeve ? "Sim" : "Não"}</dd>
                </div>
              )}
            </dl>
            <p className="sobretitulo mt-4">CONHEÇA CADA DETALHE</p>
            <Acordions
              aspectos={aspectos}
              estados={estados}
              onTentarNovamente={() => setTentativa((atual) => atual + 1)}
            />
            {aspectos.length === 0 && (
              <p>Este modelo ainda não possui componentes informados.</p>
            )}
            <div className="produto-modal-contato">
              <p>Gostou deste modelo? Vamos conversar.</p>
              <a
                className="btn btn-primary"
                href="#/contato"
                onClick={onFechar}
              >
                Entre em contato <span aria-hidden="true">↗</span>
              </a>
            </div>
          </div>
          <figure className="col-md-6 produto-modal-foto mb-0">
            <img
              src={categoria.imagem}
              alt={`${produto.nome} — imagem ilustrativa`}
            />
            <figcaption>
              Imagem ilustrativa da coleção {categoria.titulo.toLowerCase()}.
            </figcaption>
          </figure>
        </div>
      </BootstrapModal.Body>
      {children}
    </BootstrapModal>
  );
}

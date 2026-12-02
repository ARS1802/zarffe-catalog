import { useCallback, useEffect, useRef, useState } from "react";
import NavigationBar from "./components/NavigationBar.jsx";
import Toast from "./components/Toast.jsx";
import Home from "./screen/Home.jsx";
import ProdutoList from "./screen/ProdutoList.jsx";
import Modal from "./screen/Modal.jsx";
import Contato from "./screen/Contato.jsx";
import { categorias } from "./catalogo.js";
import "bootstrap/dist/css/bootstrap.min.css";
import "./App.css";

export default function App() {
  const [rota, setRota] = useState(window.location.hash || "#/");
  const [selecionado, setSelecionado] = useState(null);
  const [avisos, setAvisos] = useState([]);
  const proximoAviso = useRef(1);
  const conteudo = useRef(null);
  const categoria = categorias.find((item) => rota === `#/produtos/${item.id}`);
  const emContato = rota === "#/contato";

  useEffect(() => {
    function mudarRota() {
      setRota(window.location.hash || "#/");
      setSelecionado(null);
      window.scrollTo({ top: 0, behavior: "instant" });
      conteudo.current?.focus();
    }
    window.addEventListener("hashchange", mudarRota);
    return () => window.removeEventListener("hashchange", mudarRota);
  }, []);

  useEffect(() => {
    const titulo = emContato ? "Contato" : categoria?.titulo || "Catálogo";
    document.title = `${titulo} | Zarffe`;
  }, [categoria, emContato]);

  const notificar = useCallback((aviso) => {
    const id = proximoAviso.current++;
    setAvisos((atuais) => [...atuais, { ...aviso, id }]);
  }, []);

  function abrirProduto(produto, categoriaDoProduto) {
    setSelecionado({ produto, categoria: categoriaDoProduto });
  }

  const notificacoes = (
    <Toast
      avisos={avisos}
      onFechar={(id) =>
        setAvisos((atuais) => atuais.filter((aviso) => aviso.id !== id))
      }
    />
  );

  return (
    <>
      <a
        className="pular-conteudo"
        href="#conteudo"
        onClick={(evento) => {
          evento.preventDefault();
          conteudo.current?.focus();
          conteudo.current?.scrollIntoView();
        }}
      >
        Pular para o conteúdo
      </a>
      <NavigationBar emContato={emContato} emHome={!emContato && !categoria} />
      <main id="conteudo" ref={conteudo} tabIndex={-1}>
        {emContato ? (
          <Contato />
        ) : categoria ? (
          <ProdutoList
            key={categoria.id}
            categoria={categoria}
            notificar={notificar}
            onSelecionar={abrirProduto}
          />
        ) : (
          <Home notificar={notificar} onSelecionar={abrirProduto} />
        )}
      </main>
      <footer className="rodape">
        <div className="container d-flex flex-wrap align-items-center justify-content-between gap-3">
          <span className="marca-texto">
            ZARFFE
            <span className="rodape-assinatura">
              Feito para acompanhar você.
            </span>
          </span>
          <span className="small">
            De Fortaleza, Ceará. Para a sua história.
          </span>
          <a href="#/contato">
            Fale com a Zarffe <span aria-hidden="true">↗</span>
          </a>
        </div>
      </footer>
      {selecionado ? (
        <Modal
          key={`${selecionado.categoria.id}-${selecionado.produto.id}`}
          {...selecionado}
          onFechar={() => setSelecionado(null)}
          notificar={notificar}
        >
          {notificacoes}
        </Modal>
      ) : (
        notificacoes
      )}
    </>
  );
}

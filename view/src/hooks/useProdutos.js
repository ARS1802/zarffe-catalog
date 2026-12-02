import { useEffect, useState } from "react";

export default function useProdutos(categoria, limite, notificar) {
  const [consulta, setConsulta] = useState({
    produtos: [],
    erro: "",
    limite: 0,
    tentativa: -1,
  });
  const [tentativa, setTentativa] = useState(0);
  const carregando =
    consulta.limite !== limite || consulta.tentativa !== tentativa;

  useEffect(() => {
    let ativo = true;

    async function carregar() {
      try {
        const resultado = await categoria.buscar(limite);
        if (!Array.isArray(resultado))
          throw new Error("A consulta retornou uma lista inválida.");
        if (!ativo) return;
        // shortcut: a API só aceita limit; trocar por páginas quando ela oferecer offset ou cursor.
        setConsulta({ produtos: resultado, erro: "", limite, tentativa });
        const mensagem =
          resultado.length === 1
            ? "1 modelo carregado."
            : `${resultado.length} modelos carregados.`;
        notificar({ tipo: "sucesso", titulo: categoria.titulo, mensagem });
      } catch (falha) {
        if (!ativo) return;
        const mensagem =
          falha instanceof TypeError
            ? "Não foi possível acessar o catálogo. Tente novamente."
            : falha.message;
        setConsulta((anterior) => ({
          ...anterior,
          erro: mensagem,
          limite,
          tentativa,
        }));
        notificar({
          tipo: "erro",
          titulo: `Consulta de ${categoria.titulo.toLowerCase()}`,
          mensagem,
        });
      }
    }

    carregar();
    return () => {
      ativo = false;
    };
  }, [categoria, limite, notificar, tentativa]);

  return {
    produtos: consulta.produtos,
    carregando,
    erro: carregando ? "" : consulta.erro,
    temMais: consulta.produtos.length === limite,
    tentarNovamente: () => setTentativa((atual) => atual + 1),
  };
}

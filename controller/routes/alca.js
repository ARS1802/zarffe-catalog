import banco from "../MySQL.js";
import Alca from "../../model/entity/Alca.js";
import criarRotas from "./operacoes.js";

export default criarRotas(Alca, {
  ler: (limite) => banco.lerAlcas(undefined, limite),
  criar: (dados) => banco.criarAlca(dados),
  atualizar: (id, dados) => banco.atualizarAlca(id, dados),
  deletar: (id) => banco.deletarAlca(id),
});

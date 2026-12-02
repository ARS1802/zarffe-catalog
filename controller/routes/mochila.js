import banco from "../MySQL.js";
import Mochila from "../../model/entity/Mochila.js";
import criarRotas from "./operacoes.js";

export default criarRotas(Mochila, {
  ler: (limite) => banco.lerMochilas(undefined, limite),
  lerPorId: (id) => banco.lerMochilaPorId(id),
  criar: (dados) => banco.criarMochila(dados),
  atualizar: (id, dados) => banco.atualizarMochila(id, dados),
  deletar: (id) => banco.deletarMochila(id),
});

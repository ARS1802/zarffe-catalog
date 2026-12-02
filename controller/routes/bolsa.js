import banco from "../MySQL.js";
import Bolsa from "../../model/entity/Bolsa.js";
import criarRotas from "./operacoes.js";

export default criarRotas(Bolsa, {
  ler: (limite) => banco.lerBolsas(undefined, limite),
  lerPorId: (id) => banco.lerBolsaPorId(id),
  criar: (dados) => banco.criarBolsa(dados),
  atualizar: (id, dados) => banco.atualizarBolsa(id, dados),
  deletar: (id) => banco.deletarBolsa(id),
});

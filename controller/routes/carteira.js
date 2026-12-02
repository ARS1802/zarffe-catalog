import banco from "../MySQL.js";
import Carteira from "../../model/entity/Carteira.js";
import criarRotas from "./operacoes.js";

export default criarRotas(Carteira, {
  ler: (limite) => banco.lerCarteiras(undefined, limite),
  lerPorId: (id) => banco.lerCarteiraPorId(id),
  criar: (dados) => banco.criarCarteira(dados),
  atualizar: (id, dados) => banco.atualizarCarteira(id, dados),
  deletar: (id) => banco.deletarCarteira(id),
});

import banco from "../MySQL.js";
import Ziper from "../../model/entity/Ziper.js";
import criarRotas from "./operacoes.js";

export default criarRotas(Ziper, {
  ler: (limite) => banco.lerZiperes(undefined, limite),
  lerPorId: (id) => banco.lerZiperPorId(id),
  criar: (dados) => banco.criarZiper(dados),
  atualizar: (id, dados) => banco.atualizarZiper(id, dados),
  deletar: (id) => banco.deletarZiper(id),
});

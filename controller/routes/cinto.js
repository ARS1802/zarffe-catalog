import banco from "../MySQL.js";
import Cinto from "../../model/entity/Cinto.js";
import criarRotas from "./operacoes.js";

export default criarRotas(Cinto, {
  ler: (limite) => banco.lerCintos(undefined, limite),
  lerPorId: (id) => banco.lerCintoPorId(id),
  criar: (dados) => banco.criarCinto(dados),
  atualizar: (id, dados) => banco.atualizarCinto(id, dados),
  deletar: (id) => banco.deletarCinto(id),
});

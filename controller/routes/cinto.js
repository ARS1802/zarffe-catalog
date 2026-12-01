import banco from "../MySQL.js";
import Cinto from "../../model/entity/Cinto.js";
import criarRotas from "./operacoes.js";

export default criarRotas(Cinto, {
  ler: (limite) => banco.lerCintos(undefined, limite),
  criar: (dados) => banco.criarCinto(dados),
  atualizar: (id, dados) => banco.atualizarCinto(id, dados),
  deletar: (id) => banco.deletarCinto(id),
});

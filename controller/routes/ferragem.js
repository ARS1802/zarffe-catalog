import banco from "../MySQL.js";
import Ferragem from "../../model/entity/Ferragem.js";
import criarRotas from "./operacoes.js";

export default criarRotas(Ferragem, {
  ler: (limite) => banco.lerFerragens(undefined, limite),
  lerPorId: (id) => banco.lerFerragemPorId(id),
  criar: (dados) => banco.criarFerragem(dados),
  atualizar: (id, dados) => banco.atualizarFerragem(id, dados),
  deletar: (id) => banco.deletarFerragem(id),
});

import banco from "../MySQL.js";
import Material from "../../model/entity/Material.js";
import criarRotas from "./operacoes.js";

export default criarRotas(Material, {
  ler: (limite) => banco.lerMateriais(undefined, limite),
  lerPorId: (id) => banco.lerMaterialPorId(id),
  criar: (dados) => banco.criarMaterial(dados),
  atualizar: (id, dados) => banco.atualizarMaterial(id, dados),
  deletar: (id) => banco.deletarMaterial(id),
});

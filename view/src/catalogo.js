import { getBolsa } from "../../controller/fetchers/bolsa/get.js";
import { getMochila } from "../../controller/fetchers/mochila/get.js";
import { getCinto } from "../../controller/fetchers/cinto/get.js";
import { getCarteira } from "../../controller/fetchers/carteira/get.js";
import bolsa from "./assets/Bolsa.jpeg";
import mochila from "./assets/Mochila.jpeg";
import cinto from "./assets/Cinto.jpeg";
import carteira from "./assets/Carteira.jpeg";

export const categorias = [
  {
    id: "bolsa",
    titulo: "Bolsas",
    imagem: bolsa,
    buscar: getBolsa,
    descricao: "Presença em cada detalhe. Companhia para todos os dias.",
  },
  {
    id: "mochila",
    titulo: "Mochilas",
    imagem: mochila,
    buscar: getMochila,
    descricao: "Leve com você o que importa. Vá além do dia a dia.",
  },
  {
    id: "cinto",
    titulo: "Cintos",
    imagem: cinto,
    buscar: getCinto,
    descricao: "O detalhe que completa. Acabamento que faz a diferença.",
  },
  {
    id: "carteira",
    titulo: "Carteiras",
    imagem: carteira,
    buscar: getCarteira,
    descricao:
      "Seus essenciais, sempre por perto. Simplicidade com personalidade.",
  },
];

export function nomeGenero(genero) {
  const nomes = {
    feminino: "Feminino",
    masculino: "Masculino",
    unissex: "Unissex",
  };
  return nomes[genero] || genero || "Gênero não informado";
}

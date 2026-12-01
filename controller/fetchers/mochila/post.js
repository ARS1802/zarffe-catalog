import { requisitar } from "../Fetcher.js";

export function postMochila(dados) {
  return requisitar("/mochila", "POST", dados);
}

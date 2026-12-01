import { requisitar } from "../Fetcher.js";

export function postFerragem(dados) {
  return requisitar("/ferragem", "POST", dados);
}

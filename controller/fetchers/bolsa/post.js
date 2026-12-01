import { requisitar } from "../Fetcher.js";

export function postBolsa(dados) {
  return requisitar("/bolsa", "POST", dados);
}

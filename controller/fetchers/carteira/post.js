import { requisitar } from "../Fetcher.js";

export function postCarteira(dados) {
  return requisitar("/carteira", "POST", dados);
}

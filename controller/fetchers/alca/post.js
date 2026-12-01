import { requisitar } from "../Fetcher.js";

export function postAlca(dados) {
  return requisitar("/alca", "POST", dados);
}

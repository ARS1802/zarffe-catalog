import { requisitar } from "../Fetcher.js";

export function postZiper(dados) {
  return requisitar("/ziper", "POST", dados);
}

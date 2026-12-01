import { requisitar } from "../Fetcher.js";

export function postMaterial(dados) {
  return requisitar("/material", "POST", dados);
}

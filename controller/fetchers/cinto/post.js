import { requisitar } from "../Fetcher.js";

export function postCinto(dados) {
  return requisitar("/cinto", "POST", dados);
}

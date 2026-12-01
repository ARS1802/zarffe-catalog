import { requisitar } from "../Fetcher.js";

export function putFerragem(id, dados) {
  return requisitar(`/ferragem/${encodeURIComponent(id)}`, "PUT", dados);
}

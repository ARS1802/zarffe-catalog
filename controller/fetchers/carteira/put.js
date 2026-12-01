import { requisitar } from "../Fetcher.js";

export function putCarteira(id, dados) {
  return requisitar(`/carteira/${encodeURIComponent(id)}`, "PUT", dados);
}

import { requisitar } from "../Fetcher.js";

export function putMochila(id, dados) {
  return requisitar(`/mochila/${encodeURIComponent(id)}`, "PUT", dados);
}

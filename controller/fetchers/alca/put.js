import { requisitar } from "../Fetcher.js";

export function putAlca(id, dados) {
  return requisitar(`/alca/${encodeURIComponent(id)}`, "PUT", dados);
}

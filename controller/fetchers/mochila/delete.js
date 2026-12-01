import { requisitar } from "../Fetcher.js";

export function deleteMochila(id) {
  return requisitar(`/mochila/${encodeURIComponent(id)}`, "DELETE");
}

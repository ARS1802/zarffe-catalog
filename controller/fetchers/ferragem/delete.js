import { requisitar } from "../Fetcher.js";

export function deleteFerragem(id) {
  return requisitar(`/ferragem/${encodeURIComponent(id)}`, "DELETE");
}

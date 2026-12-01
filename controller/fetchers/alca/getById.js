import { requisitar } from "../Fetcher.js";

export function getAlcaPorId(id) {
  return requisitar(`/alca/${encodeURIComponent(id)}`);
}

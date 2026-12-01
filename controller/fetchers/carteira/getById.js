import { requisitar } from "../Fetcher.js";

export function getCarteiraPorId(id) {
  return requisitar(`/carteira/${encodeURIComponent(id)}`);
}

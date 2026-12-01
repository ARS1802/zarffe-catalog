import { requisitar } from "../Fetcher.js";

export function getCarteira(limit = 50) {
  return requisitar(`/carteira?limit=${encodeURIComponent(limit)}`);
}

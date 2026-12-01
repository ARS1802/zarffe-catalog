import { requisitar } from "../Fetcher.js";

export function getFerragem(limit = 50) {
  return requisitar(`/ferragem?limit=${encodeURIComponent(limit)}`);
}

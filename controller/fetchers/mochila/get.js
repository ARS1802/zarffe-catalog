import { requisitar } from "../Fetcher.js";

export function getMochila(limit = 50) {
  return requisitar(`/mochila?limit=${encodeURIComponent(limit)}`);
}

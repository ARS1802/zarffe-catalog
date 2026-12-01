import { requisitar } from "../Fetcher.js";

export function getAlca(limit = 50) {
  return requisitar(`/alca?limit=${encodeURIComponent(limit)}`);
}

import { requisitar } from "../Fetcher.js";

export function getBolsa(limit = 50) {
  return requisitar(`/bolsa?limit=${encodeURIComponent(limit)}`);
}

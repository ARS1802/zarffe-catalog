import { requisitar } from "../Fetcher.js";

export function getBolsaPorId(id) {
  return requisitar(`/bolsa/${encodeURIComponent(id)}`);
}

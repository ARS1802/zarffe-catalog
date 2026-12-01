import { requisitar } from "../Fetcher.js";

export function putBolsa(id, dados) {
  return requisitar(`/bolsa/${encodeURIComponent(id)}`, "PUT", dados);
}

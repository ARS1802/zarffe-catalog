import { requisitar } from "../Fetcher.js";

export function deleteBolsa(id) {
  return requisitar(`/bolsa/${encodeURIComponent(id)}`, "DELETE");
}

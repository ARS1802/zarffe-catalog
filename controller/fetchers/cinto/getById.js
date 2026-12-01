import { requisitar } from "../Fetcher.js";

export function getCintoPorId(id) {
  return requisitar(`/cinto/${encodeURIComponent(id)}`);
}

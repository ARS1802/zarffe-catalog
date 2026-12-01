import { requisitar } from "../Fetcher.js";

export function getMaterialPorId(id) {
  return requisitar(`/material/${encodeURIComponent(id)}`);
}

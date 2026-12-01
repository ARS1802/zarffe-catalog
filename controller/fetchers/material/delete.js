import { requisitar } from "../Fetcher.js";

export function deleteMaterial(id) {
  return requisitar(`/material/${encodeURIComponent(id)}`, "DELETE");
}

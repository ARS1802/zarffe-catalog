import { requisitar } from "../Fetcher.js";

export function putMaterial(id, dados) {
  return requisitar(`/material/${encodeURIComponent(id)}`, "PUT", dados);
}

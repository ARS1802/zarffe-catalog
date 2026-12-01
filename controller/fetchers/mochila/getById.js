import { requisitar } from "../Fetcher.js";

export function getMochilaPorId(id) {
  return requisitar(`/mochila/${encodeURIComponent(id)}`);
}

import { requisitar } from "../Fetcher.js";

export function getZiperPorId(id) {
  return requisitar(`/ziper/${encodeURIComponent(id)}`);
}

import { requisitar } from "../Fetcher.js";

export function getZiper(limit = 50) {
  return requisitar(`/ziper?limit=${encodeURIComponent(limit)}`);
}

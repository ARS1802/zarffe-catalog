import { requisitar } from "../Fetcher.js";

export function getMaterial(limit = 50) {
  return requisitar(`/material?limit=${encodeURIComponent(limit)}`);
}

import { requisitar } from "../Fetcher.js";

export function getCinto(limit = 50) {
  return requisitar(`/cinto?limit=${encodeURIComponent(limit)}`);
}

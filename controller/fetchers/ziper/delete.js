import { requisitar } from "../Fetcher.js";

export function deleteZiper(id) {
  return requisitar(`/ziper/${encodeURIComponent(id)}`, "DELETE");
}

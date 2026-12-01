import { requisitar } from "../Fetcher.js";

export function deleteAlca(id) {
  return requisitar(`/alca/${encodeURIComponent(id)}`, "DELETE");
}

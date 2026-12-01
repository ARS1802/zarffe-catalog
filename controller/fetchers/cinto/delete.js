import { requisitar } from "../Fetcher.js";

export function deleteCinto(id) {
  return requisitar(`/cinto/${encodeURIComponent(id)}`, "DELETE");
}

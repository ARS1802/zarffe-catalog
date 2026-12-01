import { requisitar } from "../Fetcher.js";

export function putCinto(id, dados) {
  return requisitar(`/cinto/${encodeURIComponent(id)}`, "PUT", dados);
}

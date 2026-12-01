import { requisitar } from "../Fetcher.js";

export function putZiper(id, dados) {
  return requisitar(`/ziper/${encodeURIComponent(id)}`, "PUT", dados);
}

import { requisitar } from "../Fetcher.js";

export function deleteCarteira(id) {
  return requisitar(`/carteira/${encodeURIComponent(id)}`, "DELETE");
}

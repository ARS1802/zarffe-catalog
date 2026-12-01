import { requisitar } from "../Fetcher.js";

export function getFerragemPorId(id) {
  return requisitar(`/ferragem/${encodeURIComponent(id)}`);
}

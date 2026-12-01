import cors from "cors";
import { chaveAPI, portaView } from "../config.js";

const origens = [
  `http://localhost:${portaView}`,
  `http://127.0.0.1:${portaView}`,
];

export function verificarOrigem(req, res, next) {
  if (!origens.includes(req.get("Origin"))) {
    return res.status(403).json({ erro: "Origem não autorizada." });
  }
  next();
}

export const permitirCors = cors({
  origin: origens,
  methods: ["GET", "POST", "PUT", "DELETE"],
  allowedHeaders: ["Content-Type", "X-API-Key"],
});

export function verificarChave(req, res, next) {
  if (req.get("X-API-Key") !== chaveAPI) {
    return res.status(401).json({ erro: "API_KEY ausente ou inválida." });
  }
  next();
}

import { fileURLToPath } from "node:url";
import dotenv from "dotenv";

dotenv.config({
  path: fileURLToPath(new URL("../.env", import.meta.url)),
  quiet: true,
});

function lerPorta(nome, padrao) {
  const porta = Number(process.env[nome] ?? padrao);
  if (!Number.isInteger(porta) || porta < 1 || porta > 65535) {
    throw new Error(`Informe ${nome} no .env como um inteiro entre 1 e 65535.`);
  }
  return porta;
}

export const portaAPI = lerPorta("API_PORT");
export const portaView = lerPorta("VITE_PORT", 5173);
export const chaveAPI = process.env.API_KEY;

if (!chaveAPI || !chaveAPI.trim()) {
  throw new Error("Informe API_KEY no .env.");
}
if (portaAPI === portaView) {
  throw new Error("API_PORT e VITE_PORT precisam ser diferentes.");
}


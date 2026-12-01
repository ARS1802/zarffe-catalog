import { readFile } from "node:fs/promises";
export { portaAPI, portaView, chaveAPI } from "./config.js";

const { default: banco } = await import("./MySQL.js");

const arquivos = [
  "banco.sql",
  "material.sql",
  "ferragem.sql",
  "alca.sql",
  "ziper.sql",
  "bolsa.sql",
  "carteira.sql",
  "cinto.sql",
  "mochila.sql",
  "bolsa_alca.sql",
  "bolsa_ferragem.sql",
  "bolsa_ziper.sql",
  "carteira_ziper.sql",
  "mochila_ferragem.sql",
  "mochila_ziper.sql",
];

async function lerArquivo(nome) {
  const caminho = new URL(`../model/schemes/${nome}`, import.meta.url);
  return readFile(caminho, "utf8");
}

function separarComandos(sql) {
  // shortcut: atende os schemas atuais; use um parser se surgirem delimitadores ou ponto e vírgula em textos SQL.
  const semComentarios = sql.replace(/--[^\n]*/g, "");
  return semComentarios.split(";").map(comando => comando.trim()).filter(Boolean);
}

async function lerSchemas() {
  const scripts = [];
  for (const nome of arquivos) {
    const sql = await lerArquivo(nome);
    scripts.push(separarComandos(sql));
  }
  return scripts;
}

export async function setupDatabaseSchema() {
  // Lê todos os arquivos antes de alterar o banco para detectar arquivos ausentes primeiro.
  const scripts = await lerSchemas();
  for (const comandos of scripts) {
    for (const comando of comandos) {
      await banco.query(comando);
    }
  }
}

try {
  await setupDatabaseSchema();
} catch (erro) {
  await banco.encerrarConexao();
  throw erro;
}

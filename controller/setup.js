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

async function inserirRegistros(tabela, registros) {
  const colunas = Object.keys(registros[0]);
  const valores = registros.map(registro => colunas.map(coluna => registro[coluna]));
  const [resultado] = await banco.query('INSERT INTO ?? (??) VALUES ?', [tabela, colunas, valores]);
  return resultado;
}

export async function inserirDadosMock(quantidadePorTabela = 10_000_000) {
  if (!Number.isSafeInteger(quantidadePorTabela) || quantidadePorTabela < 1) {
    throw new Error('A quantidade de produtos por tabela deve ser um inteiro positivo.');
  }
  const { carregarFontes, comporComponentes, comporLoteProdutos, tabelasProdutos } = await import('../mock/compose.js');
  // Valida todos os textos antes de alterar tabelas ou inserir dados.
  const fontes = await carregarFontes();
  const [colunas] = await banco.query(
    `SELECT TABLE_NAME AS tabela, CHARACTER_MAXIMUM_LENGTH AS limite
     FROM information_schema.COLUMNS
     WHERE TABLE_SCHEMA = DATABASE() AND COLUMN_NAME = 'nome' AND TABLE_NAME IN (?)`,
    [tabelasProdutos],
  );
  for (const coluna of colunas) {
    if (coluna.limite < 200) {
      await banco.query('ALTER TABLE ?? MODIFY COLUMN nome VARCHAR(200) NOT NULL', [coluna.tabela]);
    }
  }

  const [[{ incremento }]] = await banco.query('SELECT @@SESSION.auto_increment_increment AS incremento');
  const ids = {};
  const tamanhoLote = 1_000;
  try {
    await banco.query('START TRANSACTION');
    for (const tabela of ['material', 'ferragem', 'ziper', 'alca']) {
      const registros = comporComponentes(tabela, fontes, ids);
      ids[tabela] = [];
      for (let inicio = 0; inicio < registros.length; inicio += tamanhoLote) {
        const lote = registros.slice(inicio, inicio + tamanhoLote);
        const resultado = await inserirRegistros(tabela, lote);
        for (let indice = 0; indice < lote.length; indice++) {
          ids[tabela].push(resultado.insertId + indice * incremento);
        }
      }
    }
    await banco.query('COMMIT');

    for (const tabela of tabelasProdutos) {
      console.log(`Mock: iniciando ${quantidadePorTabela} registros em ${tabela}.`);
      for (let inseridos = 0; inseridos < quantidadePorTabela;) {
        const quantidade = Math.min(tamanhoLote, quantidadePorTabela - inseridos);
        const { registros, vinculos } = comporLoteProdutos(tabela, fontes, ids, quantidade);
        await banco.query('START TRANSACTION');
        const resultado = await inserirRegistros(tabela, registros);
        // INSERT simples reserva os IDs do lote; o incremento da sessão pode ser maior que 1.
        for (const [componente, componentes] of Object.entries(vinculos)) {
          const relacoes = componentes.map((id, indice) => ({
            [`${tabela}_id`]: resultado.insertId + indice * incremento,
            [`${componente}_id`]: id,
          }));
          await inserirRegistros(`${tabela}_${componente}`, relacoes);
        }
        await banco.query('COMMIT');
        inseridos += quantidade;
        if (inseridos % 1_000_000 === 0 || inseridos === quantidadePorTabela) {
          console.log(`Mock: ${tabela} ${inseridos}/${quantidadePorTabela}.`);
        }
      }
    }
  } catch (erro) {
    await banco.query('ROLLBACK');
    throw erro;
  }
}

try {
  await setupDatabaseSchema();
  if (process.env.MYSQL_MOCK_DATA === '1') {
    await inserirDadosMock();
  }
} catch (erro) {
  await banco.encerrarConexao();
  throw erro;
}

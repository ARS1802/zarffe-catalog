import { Router } from "express";
import { erroHTTP } from "../middlewares/erros.js";

async function aguardarBanco(operacao) {
  let temporizador;
  const prazo = new Promise((resolve, reject) => {
    temporizador = setTimeout(() => {
      reject(erroHTTP(503, "MySQL não respondeu em 3 minutos."));
    }, 180_000);
  });
  try {
    // O prazo limita a resposta HTTP; não cancela uma gravação já enviada ao MySQL.
    return await Promise.race([operacao(), prazo]);
  } finally {
    clearTimeout(temporizador);
  }
}

function lerInteiro(valor, campo, minimo) {
  if (typeof valor !== "string" || !/^\d+$/.test(valor)) {
    throw erroHTTP(422, `${campo} deve ser um inteiro.`);
  }
  const numero = Number(valor);
  if (!Number.isInteger(numero) || numero < minimo || numero > 2147483647) {
    throw erroHTTP(422, `${campo} deve estar entre ${minimo} e 2147483647.`);
  }
  return numero;
}

function lerDados(req, Entidade) {
  const dados = req.body;
  if (!dados || typeof dados !== "object" || Array.isArray(dados)) {
    throw erroHTTP(422, "Informe os campos da entidade em um objeto JSON.");
  }
  for (const campo of Object.keys(dados)) {
    if (campo === "id" || !Entidade.colunas.includes(campo)) {
      throw erroHTTP(422, `Campo inválido: ${campo}.`);
    }
  }
  const entidade = Entidade.fromRegistro(dados);
  Entidade.validarTipos(entidade);
  const registro = entidade.toJSON();
  delete registro.id;
  return registro;
}

export default function criarRotas(Entidade, operacoes) {
  const rota = Router();

  rota.get("/", async (req, res) => {
    const limite = lerInteiro(req.query.limit ?? "50", "limit", 0);
    const registros = await aguardarBanco(() => operacoes.ler(limite));
    const resposta = [];
    for (const registro of registros) {
      resposta.push(Entidade.fromRegistro(registro).toJSON());
    }
    res.json(resposta);
  });

  rota.get("/:id", async (req, res) => {
    const id = lerInteiro(req.params.id, "id", 1);
    // O CRUD atual só lê listas; usar uma consulta por ID quando Model oferecer esse método.
    const registros = await aguardarBanco(() => operacoes.ler(null));
    for (const registro of registros) {
      if (registro.id === id) {
        return res.json(Entidade.fromRegistro(registro).toJSON());
      }
    }
    res.status(404).json({ erro: "Not Found" });
  });

  rota.post("/", async (req, res) => {
    const dados = lerDados(req, Entidade);
    const entidade = await aguardarBanco(() => operacoes.criar(dados));
    res.status(201).json(entidade.toJSON());
  });

  rota.put("/:id", async (req, res) => {
    const id = lerInteiro(req.params.id, "id", 1);
    const dados = lerDados(req, Entidade);
    const resultado = await aguardarBanco(() => operacoes.atualizar(id, dados));
    if (resultado === null) {
      return res.status(404).json({ erro: "Not Found" });
    }
    // CRUD.update devolve conflitos como objeto, em vez de lançar o erro.
    if (resultado.codigo) {
      return res.status(409).json({ erro: "Conflito com os dados do banco.", codigo: resultado.codigo });
    }
    const entidade = Entidade.fromRegistro({ ...dados, id });
    res.status(201).json(entidade.toJSON());
  });

  rota.delete("/:id", async (req, res) => {
    const id = lerInteiro(req.params.id, "id", 1);
    const resultado = await aguardarBanco(() => operacoes.deletar(id));
    if (resultado.affectedRows === 0) {
      return res.status(404).json({ erro: "Not Found" });
    }
    res.json({ id, excluido: true });
  });

  return rota;
}

const conflitos = [
  "ER_DUP_ENTRY", "ER_ROW_IS_REFERENCED_2", "ER_NO_REFERENCED_ROW_2",
  "ER_CHECK_CONSTRAINT_VIOLATED", "REFERENCIA_INEXISTENTE",
];
const indisponibilidade = [
  "ECONNREFUSED", "ECONNRESET", "ETIMEDOUT", "EPIPE",
  "PROTOCOL_CONNECTION_LOST", "PROTOCOL_ENQUEUE_AFTER_FATAL_ERROR",
  "ER_SERVER_SHUTDOWN", "ER_CON_COUNT_ERROR",
  "MYSQL_SEM_CONEXAO",
];

export function erroHTTP(status, mensagem) {
  const erro = new Error(mensagem);
  erro.status = status;
  return erro;
}

export function tratarErro(erro, req, res, next) {
  if (res.headersSent) return next(erro);
  if (conflitos.includes(erro.code)) {
    return res.status(409).json({ erro: "Conflito com os dados do banco.", codigo: erro.code });
  }
  if (indisponibilidade.includes(erro.code)) {
    return res.status(503).json({ erro: "MySQL indisponível." });
  }
  if (erro.type === "entity.parse.failed") {
    return res.status(400).json({ erro: "JSON inválido." });
  }
  if (erro instanceof TypeError) {
    return res.status(422).json({ erro: erro.message });
  }
  if (erro.status >= 400 && erro.status < 500) {
    return res.status(erro.status).json({ erro: erro.message });
  }
  if (erro.status === 503) {
    return res.status(503).json({ erro: erro.message });
  }
  console.log(erro);
  res.status(500).json({ erro: "Erro interno ao processar a requisição." });
}

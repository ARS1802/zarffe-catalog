import express from "express";
import { portaAPI } from "./setup.js";
import rotas from "./routes/index.js";
import { tratarErro } from "./middlewares/erros.js";
import banco from "./MySQL.js";

const app = express();
app.disable("x-powered-by");
app.use(rotas);
app.use((req, res) => res.status(404).json({ erro: "Not Found" }));
app.use(tratarErro);

const servidor = app.listen(portaAPI, "127.0.0.1", () => {
  console.log(`API disponível em http://127.0.0.1:${portaAPI}`);
});
servidor.on("error", async (erro) => {
  console.log(erro);
  await banco.encerrarConexao();
  process.exitCode = 1;
});

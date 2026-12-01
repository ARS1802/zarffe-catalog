import { Router, json } from "express";
import { verificarOrigem, permitirCors, verificarChave } from "../middlewares/acesso.js";
import material from "./material.js";
import alca from "./alca.js";
import ferragem from "./ferragem.js";
import ziper from "./ziper.js";
import carteira from "./carteira.js";
import bolsa from "./bolsa.js";
import mochila from "./mochila.js";
import cinto from "./cinto.js";

const rotas = Router();
rotas.use(verificarOrigem, permitirCors, verificarChave);
rotas.use(json({ strict: false }));
rotas.use("/material", material);
rotas.use("/alca", alca);
rotas.use("/ferragem", ferragem);
rotas.use("/ziper", ziper);
rotas.use("/carteira", carteira);
rotas.use("/bolsa", bolsa);
rotas.use("/mochila", mochila);
rotas.use("/cinto", cinto);

export default rotas;

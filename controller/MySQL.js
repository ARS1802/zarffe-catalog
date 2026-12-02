import mysql from "mysql2/promise";
import "./config.js";
import CRUD from "../model/CRUD.js";
import Material from "../model/entity/Material.js";
import Ferragem from "../model/entity/Ferragem.js";
import Alca from "../model/entity/Alca.js";
import Ziper from "../model/entity/Ziper.js";
import Bolsa from "../model/entity/Bolsa.js";
import Carteira from "../model/entity/Carteira.js";
import Cinto from "../model/entity/Cinto.js";
import Mochila from "../model/entity/Mochila.js";

class MySQL {
  #conexao = null;
  #fila = Promise.resolve();

  constructor() {
    this.pronta = this.criarConexao()
      .catch(async (erro) => {
        try {
          await this.encerrarConexao();
        } catch (erroEncerramento) {
          console.log(erroEncerramento);
        }
        throw erro;
      });
  }

  getPassword() {
    const senha = process.env.MYSQL_ROOT_PASSWORD;
    if (!senha) throw new Error("Informe MYSQL_ROOT_PASSWORD no .env.");
    return senha;
  }

  getPort() {
    const porta = Number(process.env.MYSQL_PORT);
    if (!Number.isInteger(porta) || porta < 1 || porta > 65535) {
      throw new Error(
        "Informe MYSQL_PORT no .env como um inteiro entre 1 e 65535.",
      );
    }
    return porta;
  }

  criarConexao() {
    return this.#executar(async () => {
      if (this.#conexao) return;
      const conexao = await mysql.createConnection({
        host: "127.0.0.1",
        user: "root",
        password: this.getPassword(),
        port: this.getPort(),
      });
      this.#conexao = conexao;
      const limparConexao = () => {
        if (this.#conexao === conexao) this.#conexao = null;
      };
      conexao.on("error", limparConexao);
      conexao.on("end", limparConexao);
    }, false);
  }

  encerrarConexao() {
    return this.#executar(async () => {
      if (!this.#conexao) return;
      const conexao = this.#conexao;
      this.#conexao = null;
      await conexao.end();
    }, false);
  }

  pingConexao() {
    return this.#executar(async (conexao) => {
      await conexao.ping();
      return true;
    });
  }

  query(sql, valores) {
    return this.#conexao.query(sql, valores);
  }

  execute(sql, valores) {
    return this.#conexao.execute(sql, valores);
  }

  #executar(operacao, exigeConexao = true) {
    // Uma operação CRUD inteira deve terminar antes da próxima, inclusive seu commit ou rollback.
    const resultado = this.#fila.then(() => {
      if (exigeConexao && !this.#conexao) {
        const erro = new Error("Conexão não aberta. Execute criarConexao() primeiro.");
        erro.code = "MYSQL_SEM_CONEXAO";
        throw erro;
      }
      return operacao(this.#conexao);
    });
    // O erro continua no resultado devolvido, mas não impede as próximas operações da fila.
    this.#fila = resultado.catch(() => {});
    return resultado;
  }

  #executarCRUD(operacao) {
    return this.#executar(async (conexao) => {
      await conexao.query("USE zarffe_catalog");
      return operacao(conexao);
    });
  }

  criarMaterial(dados) {
    return this.#executarCRUD((conexao) =>
      CRUD.create(Material, conexao, dados),
    );
  }

  lerMateriais(colunas = Material.colunas, limite = null) {
    return this.#executarCRUD((conexao) =>
      CRUD.read(Material, conexao, colunas, limite),
    );
  }

  lerMaterialPorId(id) {
    return this.#executarCRUD((conexao) => CRUD.readById(Material, conexao, id));
  }

  atualizarMaterial(id, dados) {
    return this.#executarCRUD((conexao) =>
      CRUD.update(Material, conexao, id, dados),
    );
  }

  deletarMaterial(id) {
    return this.#executarCRUD((conexao) => CRUD.delete(Material, conexao, id));
  }

  criarFerragem(dados) {
    return this.#executarCRUD((conexao) =>
      CRUD.create(Ferragem, conexao, dados),
    );
  }

  lerFerragens(colunas = Ferragem.colunas, limite = null) {
    return this.#executarCRUD((conexao) =>
      CRUD.read(Ferragem, conexao, colunas, limite),
    );
  }

  lerFerragemPorId(id) {
    return this.#executarCRUD((conexao) => CRUD.readById(Ferragem, conexao, id));
  }

  atualizarFerragem(id, dados) {
    return this.#executarCRUD((conexao) =>
      CRUD.update(Ferragem, conexao, id, dados),
    );
  }

  deletarFerragem(id) {
    return this.#executarCRUD((conexao) => CRUD.delete(Ferragem, conexao, id));
  }

  criarAlca(dados) {
    return this.#executarCRUD((conexao) => CRUD.create(Alca, conexao, dados));
  }

  lerAlcas(colunas = Alca.colunas, limite = null) {
    return this.#executarCRUD((conexao) =>
      CRUD.read(Alca, conexao, colunas, limite),
    );
  }

  lerAlcaPorId(id) {
    return this.#executarCRUD((conexao) => CRUD.readById(Alca, conexao, id));
  }

  atualizarAlca(id, dados) {
    return this.#executarCRUD((conexao) =>
      CRUD.update(Alca, conexao, id, dados),
    );
  }

  deletarAlca(id) {
    return this.#executarCRUD((conexao) => CRUD.delete(Alca, conexao, id));
  }

  criarZiper(dados) {
    return this.#executarCRUD((conexao) => CRUD.create(Ziper, conexao, dados));
  }

  lerZiperes(colunas = Ziper.colunas, limite = null) {
    return this.#executarCRUD((conexao) =>
      CRUD.read(Ziper, conexao, colunas, limite),
    );
  }

  lerZiperPorId(id) {
    return this.#executarCRUD((conexao) => CRUD.readById(Ziper, conexao, id));
  }

  atualizarZiper(id, dados) {
    return this.#executarCRUD((conexao) =>
      CRUD.update(Ziper, conexao, id, dados),
    );
  }

  deletarZiper(id) {
    return this.#executarCRUD((conexao) => CRUD.delete(Ziper, conexao, id));
  }

  criarBolsa(dados) {
    return this.#executarCRUD((conexao) => CRUD.create(Bolsa, conexao, dados));
  }

  lerBolsas(colunas = Bolsa.colunas, limite = null) {
    return this.#executarCRUD((conexao) =>
      CRUD.read(Bolsa, conexao, colunas, limite),
    );
  }

  lerBolsaPorId(id) {
    return this.#executarCRUD((conexao) => CRUD.readById(Bolsa, conexao, id));
  }

  atualizarBolsa(id, dados) {
    return this.#executarCRUD((conexao) =>
      CRUD.update(Bolsa, conexao, id, dados),
    );
  }

  deletarBolsa(id) {
    return this.#executarCRUD((conexao) => CRUD.delete(Bolsa, conexao, id));
  }

  criarCarteira(dados) {
    return this.#executarCRUD((conexao) =>
      CRUD.create(Carteira, conexao, dados),
    );
  }

  lerCarteiras(colunas = Carteira.colunas, limite = null) {
    return this.#executarCRUD((conexao) =>
      CRUD.read(Carteira, conexao, colunas, limite),
    );
  }

  lerCarteiraPorId(id) {
    return this.#executarCRUD((conexao) => CRUD.readById(Carteira, conexao, id));
  }

  atualizarCarteira(id, dados) {
    return this.#executarCRUD((conexao) =>
      CRUD.update(Carteira, conexao, id, dados),
    );
  }

  deletarCarteira(id) {
    return this.#executarCRUD((conexao) => CRUD.delete(Carteira, conexao, id));
  }

  criarCinto(dados) {
    return this.#executarCRUD((conexao) => CRUD.create(Cinto, conexao, dados));
  }

  lerCintos(colunas = Cinto.colunas, limite = null) {
    return this.#executarCRUD((conexao) =>
      CRUD.read(Cinto, conexao, colunas, limite),
    );
  }

  lerCintoPorId(id) {
    return this.#executarCRUD((conexao) => CRUD.readById(Cinto, conexao, id));
  }

  atualizarCinto(id, dados) {
    return this.#executarCRUD((conexao) =>
      CRUD.update(Cinto, conexao, id, dados),
    );
  }

  deletarCinto(id) {
    return this.#executarCRUD((conexao) => CRUD.delete(Cinto, conexao, id));
  }

  criarMochila(dados) {
    return this.#executarCRUD((conexao) =>
      CRUD.create(Mochila, conexao, dados),
    );
  }

  lerMochilas(colunas = Mochila.colunas, limite = null) {
    return this.#executarCRUD((conexao) =>
      CRUD.read(Mochila, conexao, colunas, limite),
    );
  }

  lerMochilaPorId(id) {
    return this.#executarCRUD((conexao) => CRUD.readById(Mochila, conexao, id));
  }

  atualizarMochila(id, dados) {
    return this.#executarCRUD((conexao) =>
      CRUD.update(Mochila, conexao, id, dados),
    );
  }

  deletarMochila(id) {
    return this.#executarCRUD((conexao) => CRUD.delete(Mochila, conexao, id));
  }
}

const banco = new MySQL();
await banco.pronta;

console.log(await banco.pingConexao());

export default banco;

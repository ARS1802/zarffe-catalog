import childProcess from "node:child_process";
import path from "node:path";
import os from "node:os";
import fs from "node:fs";
import { fileURLToPath } from "node:url";
import mysql from "mysql2/promise";
import dotenv from "dotenv";

const serverDir = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(serverDir, "../../.env"), quiet: true });

export default class Server {
  constructor() {
    this.name = "zarffe_catalog_server";
    this.password = process.env.MYSQL_ROOT_PASSWORD;
    this.port = Number(process.env.MYSQL_PORT);
    this.user = "root";
    this.host = "127.0.0.1";
    // Aqui, true significa que o root já passou pela configuração de senha.
    this.hasRootUser = false;

    if (!this.password) {
      throw new Error("Defina MYSQL_ROOT_PASSWORD no .env.");
    }
    if (!Number.isInteger(this.port) || this.port < 1 || this.port > 65535) {
      throw new Error(
        "Defina MYSQL_PORT no .env com uma porta entre 1 e 65535.",
      );
    }

    // O próprio mysqld informa o padrão da instalação, inclusive no Windows.
    this.executable = os.platform() === "win32" ? "mysqld.exe" : "mysqld";
    const help = childProcess.execFileSync(this.executable, ["--verbose", "--help"], {
      encoding: "utf8",
      timeout: 10000,
      maxBuffer: 4 * 1024 * 1024,
    });
    const directory = help.match(/^datadir\s+(.+)$/m)?.[1].trim();
    const systemPath = os.platform() === "win32" ? path.win32 : path.posix;
    if (!directory || !systemPath.isAbsolute(directory)) {
      throw new Error("O mysqld não informou um diretório de dados absoluto.");
    }
    this.dataDir = systemPath.normalize(directory);
    this.socket = help.match(/^socket\s+(.+)$/m)?.[1].trim();

    this.bashArgs = [
      `--port=${this.port}`,
      `--bind-address=${this.host}`,
      "--mysqlx=OFF",
    ];
    this.windowsArgs = [
      ...this.bashArgs,
      "--console",
      "--enable-named-pipe",
    ];
    // O Node fica elevado, mas o MySQL no Linux deve usar a conta do serviço.
    this.serviceArgs = os.platform() === "linux" && process.getuid?.() === 0
      ? ["--user=mysql"]
      : [];
    this.bashArgs.push(...this.serviceArgs);
  }

  async createServer() {
    await new Promise((resolve, reject) => {
      const initialization = childProcess.spawn(
        this.executable,
        ["--initialize-insecure", ...this.serviceArgs],
        { stdio: "inherit" },
      );
      initialization.once("error", reject);
      initialization.once("exit", (code) => {
        if (code === 0) resolve();
        else reject(new Error(
          `Não foi possível preparar o MySQL (código ${code}). ` +
          "Confira os logs. Se o banco já estiver preparado, use startServer().",
        ));
      });
    });
    return this.startServer();
  }

  async setRootUser() {
    let connection;
    try {
      connection = await mysql.createConnection({
        host: this.host,
        port: this.port,
        user: this.user,
        password: "",
        connectTimeout: 1000,
      });
    } catch (error) {
      if (error.code === "ER_ACCESS_DENIED_ERROR") {
        this.hasRootUser = true;
        return;
      }
      throw error;
    }

    try {
      if (!this.hasRootUser) {
        await connection.query(
          "ALTER USER 'root'@'localhost' IDENTIFIED BY ?",
          [this.password],
        );
        this.hasRootUser = true;
      }
    } finally {
      await connection.end();
    }
  }

  async startServer() {
    if (os.platform() === "linux" && process.getuid?.() === 0) {
      if (!this.socket || !path.posix.isAbsolute(this.socket)) {
        throw new Error("O mysqld não informou um caminho absoluto para o socket.");
      }
      const socketDir = path.dirname(this.socket);
      // Sem systemd, a pasta temporária do socket pode não existir após reiniciar.
      if (!fs.existsSync(socketDir)) {
        childProcess.execFileSync("install", [
          "-d", "-o", "mysql", "-g", "mysql", "-m", "755", "--", socketDir,
        ], { stdio: "inherit" });
      }
    }
    const args = os.platform() === "win32" ? this.windowsArgs : this.bashArgs;
    const server = childProcess.spawn(this.executable, args, { stdio: "inherit" });
    await new Promise((resolve, reject) => {
      server.once("error", reject);
      server.once("spawn", resolve);
    });

    try {
      // O processo pode existir antes de o MySQL estar pronto para conexões.
      for (let attempt = 0; attempt < 60; attempt++) {
        if (server.exitCode !== null || server.signalCode !== null) {
          throw new Error(
            "O MySQL encerrou antes de aceitar conexões. Confira os logs.",
          );
        }
        try {
          await this.setRootUser();
          return server;
        } catch (error) {
          if (!["ECONNREFUSED", "ENOENT", "ETIMEDOUT"].includes(error.code))
            throw error;
        }
        await new Promise((resolve) => setTimeout(resolve, 500));
      }
      throw new Error(
        "O MySQL não ficou disponível no tempo esperado. Confira os logs.",
      );
    } catch (error) {
      server.kill();
      throw error;
    }
  }
}

if (
  process.argv[1] &&
  path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)
) {
  try {
    const servidor = new Server();
    await servidor.startServer();
    console.log("\t>>>Servidor iniciado<<<");
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}

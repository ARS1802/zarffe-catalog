import childProcess from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import { fileURLToPath } from "node:url";
import mysql from "mysql2/promise";
import dotenv from "dotenv";

const serverDir = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(serverDir, "../../.env"), quiet: true });

export default class Server {
  constructor() {
    this.options = {
      host: "127.0.0.1",
      port: Number(process.env.MYSQL_PORT),
      user: "root",
      password: process.env.MYSQL_ROOT_PASSWORD,
      connectTimeout: 1000,
    };
    if (!this.options.password) throw new Error("Defina MYSQL_ROOT_PASSWORD no .env.");
    if (!Number.isInteger(this.options.port) || this.options.port < 1 || this.options.port > 65535) {
      throw new Error("Defina MYSQL_PORT no .env com uma porta entre 1 e 65535.");
    }
  }

  async startServer() {
    try {
      return await mysql.createConnection(this.options);
    } catch (error) {
      // Uma senha recusada não significa que precisamos iniciar outro processo.
      if (error.code !== "ECONNREFUSED") throw error;
    }

    const linux = os.platform() === "linux";
    const executable = os.platform() === "win32" ? "mysqld.exe" : "mysqld";
    const help = childProcess.execFileSync(executable, ["--verbose", "--help"], {
      encoding: "utf8", timeout: 10000, maxBuffer: 4 * 1024 * 1024,
    });
    const socket = help.match(/^socket\s+(.+)$/m)?.[1].trim();
    const log = help.match(/^log-error\s+(.+)$/m)?.[1].trim();
    if (linux) {
      if (!socket || !path.isAbsolute(socket)) throw new Error("O MySQL não informou um socket absoluto.");
      // O socket também identifica uma instância que está em outra porta.
      if (fs.existsSync(socket)) {
        throw new Error("Já existe um socket do MySQL. Confira a porta da instância ativa antes de iniciar outra.");
      }
      const socketDir = path.dirname(socket);
      if (!fs.existsSync(socketDir)) {
        childProcess.execFileSync("sudo", ["install", "-d", "-o", "mysql", "-g", "mysql", "-m", "755", "--", socketDir], { stdio: "inherit" });
      }
    }
    const args = [`--port=${this.options.port}`, "--bind-address=127.0.0.1", "--mysqlx=OFF"];
    if (linux) args.push("--user=mysql");
    if (os.platform() === "win32") args.push("--console");
    const server = childProcess.spawn(linux ? "sudo" : executable, linux ? ["--", executable, ...args] : args, { stdio: "inherit" });
    await new Promise((resolve, reject) => {
      server.once("error", reject);
      server.once("spawn", resolve);
    });

    try {
      for (let attempt = 0; attempt < 60; attempt++) {
        if (server.exitCode !== null || server.signalCode !== null) {
          throw new Error(`O MySQL encerrou antes de aceitar conexões. Log: ${log || "consulte o terminal"}.`);
        }
        try {
          return await mysql.createConnection(this.options);
        } catch (error) {
          if (error.code !== "ECONNREFUSED") throw error;
        }
        await new Promise((resolve) => setTimeout(resolve, 500));
      }
      throw new Error(`O MySQL não ficou disponível em tempo hábil. Log: ${log || "consulte o terminal"}.`);
    } catch (error) {
      server.kill();
      throw error;
    }
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    const connection = await new Server().startServer();
    try {
      await connection.ping();
      console.log(`MySQL disponível em 127.0.0.1:${connection.config.port}; autenticação root confirmada.`);
    } finally {
      await connection.end();
    }
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}

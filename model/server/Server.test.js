import assert from "node:assert/strict";
import { EventEmitter } from "node:events";
import { test } from "node:test";
import childProcess from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import mysql from "mysql2/promise";
import Server from "./Server.js";

function configuredServer() {
  const server = Object.create(Server.prototype);
  server.options = { host: "127.0.0.1", port: 3307, user: "root", password: "teste", connectTimeout: 1000 };
  return server;
}

function connectionError(code) {
  return Object.assign(new Error(code), { code });
}

test("reutiliza a conexão autenticada sem iniciar outro processo", async (t) => {
  const server = configuredServer();
  const connection = {};
  t.mock.method(mysql, "createConnection", async (options) => {
    assert.deepEqual(options, server.options);
    return connection;
  });
  const spawn = t.mock.method(childProcess, "spawn", () => assert.fail("Não deve iniciar mysqld"));
  assert.equal(await server.startServer(), connection);
  assert.equal(spawn.mock.callCount(), 0);
});

for (const code of ["ER_ACCESS_DENIED_ERROR", "ER_ACCESS_DENIED_NO_PASSWORD_ERROR", "ETIMEDOUT"]) {
  test(`${code} não inicia outro processo nem tenta outra senha`, async (t) => {
    const connect = t.mock.method(mysql, "createConnection", async () => { throw connectionError(code); });
    t.mock.method(childProcess, "spawn", () => assert.fail("Não deve iniciar mysqld"));
    await assert.rejects(configuredServer().startServer(), { code });
    assert.equal(connect.mock.callCount(), 1);
  });
}

test("socket existente bloqueia uma segunda instância em outra porta", async (t) => {
  t.mock.method(os, "platform", () => "linux");
  t.mock.method(mysql, "createConnection", async () => { throw connectionError("ECONNREFUSED"); });
  t.mock.method(childProcess, "execFileSync", () => "socket /run/mysqld/mysqld.sock\n");
  t.mock.method(fs, "existsSync", () => true);
  t.mock.method(childProcess, "spawn", () => assert.fail("Não deve iniciar mysqld"));
  await assert.rejects(configuredServer().startServer(), /Já existe um socket/);
});

for (const exits of [false, true]) {
  test(exits ? "falha do processo informa o caminho do log" : "inicia MySQL na porta configurada e aguarda autenticação", async (t) => {
    t.mock.method(os, "platform", () => "linux");
    t.mock.method(childProcess, "execFileSync", () => "socket /run/mysqld/mysqld.sock\nlog-error /var/log/mysql/error.log\n");
    t.mock.method(fs, "existsSync", (file) => file === "/run/mysqld");
    let attempts = 0;
    const connection = {};
    const server = configuredServer();
    t.mock.method(mysql, "createConnection", async (options) => {
      assert.deepEqual(options, server.options);
      if (++attempts === 1) throw connectionError("ECONNREFUSED");
      return connection;
    });
    t.mock.method(childProcess, "spawn", (command, args) => {
      assert.equal(command, "sudo");
      assert.deepEqual(args, ["--", "mysqld", "--port=3307", "--bind-address=127.0.0.1", "--mysqlx=OFF", "--user=mysql"]);
      const child = new EventEmitter();
      child.exitCode = exits ? 1 : null;
      child.signalCode = null;
      child.kill = () => {};
      queueMicrotask(() => child.emit("spawn"));
      return child;
    });
    if (exits) await assert.rejects(server.startServer(), /\/var\/log\/mysql\/error.log/);
    else assert.equal(await server.startServer(), connection);
  });
}

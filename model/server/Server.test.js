import assert from "node:assert/strict";
import { test } from "node:test";
import mysql from "mysql2/promise";
import os from "node:os";
import Server from "./Server.js";

for (const scenario of ["senha válida", "instalação sem senha", "socket Linux", "senha recusada", "validação final recusada"]) {
  test(scenario, async (t) => {
    const server = Object.create(Server.prototype);
    Object.assign(server, {
      host: "127.0.0.1", port: 3307, user: "root", password: "senha-de-teste",
      socket: "/tmp/mysql.sock", hasRootUser: false,
    });
    t.mock.method(os, "platform", () => "linux");
    t.mock.method(process, "getuid", () => scenario === "socket Linux" ? 0 : 1000);
    const calls = [];
    let altered = 0;
    let ended = 0;
    let pinged = 0;
    const denied = () => Object.assign(new Error("Acesso negado"), { code: "ER_ACCESS_DENIED_NO_PASSWORD_ERROR" });
    t.mock.method(mysql, "createConnection", async (options) => {
      calls.push(options);
      if (scenario === "senha recusada") throw denied();
      if (scenario !== "senha válida" && calls.length === 1) throw denied();
      if (scenario === "socket Linux" && calls.length === 2) throw denied();
      if (scenario === "validação final recusada" && calls.length === 3) throw denied();
      return {
        query: async (sql, values) => {
          assert.match(sql, /IDENTIFIED WITH caching_sha2_password/);
          assert.deepEqual(values, [server.password]);
          altered++;
        },
        ping: async () => { pinged++; },
        end: async () => { ended++; },
      };
    });
    if (scenario.includes("recusada")) {
      await assert.rejects(server.setRootUser(), { code: "ER_ACCESS_DENIED_NO_PASSWORD_ERROR" });
      assert.equal(server.hasRootUser, false);
      assert.equal(pinged, 0);
      assert.equal(ended, scenario === "validação final recusada" ? 1 : 0);
    } else {
      await server.setRootUser();
      assert.equal(server.hasRootUser, true);
      assert.equal(pinged, 1);
      assert.equal(altered, scenario === "senha válida" ? 0 : 1);
      assert.equal(ended, scenario === "senha válida" ? 1 : 2);
      assert.equal(calls.at(-1).password, server.password);
      assert.equal(calls.at(-1).socketPath, undefined);
      if (scenario === "socket Linux") assert.equal(calls[2].socketPath, server.socket);
    }
  });
}

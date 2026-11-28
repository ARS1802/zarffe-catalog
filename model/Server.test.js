import assert from 'node:assert/strict';
import { mock, test } from 'node:test';
import childProcess from 'node:child_process';
import { EventEmitter } from 'node:events';
import os from 'node:os';
import fs from 'node:fs';
import mysql from 'mysql2/promise';
import Server from './server/Server.js';

test('configuração inicial do root', async (t) => {
  const previousPassword = process.env.MYSQL_ROOT_PASSWORD;
  const previousPort = process.env.MYSQL_PORT;
  process.env.MYSQL_ROOT_PASSWORD = "senha'com\\caracteres";
  process.env.MYSQL_PORT = '3307';
  const help = mock.method(childProcess, 'execFileSync', () => 'datadir   /var/lib/mysql/\n');
  const platform = mock.method(os, 'platform', () => 'linux');
  const uid = process.getuid ? mock.method(process, 'getuid', () => 1000) : null;
  t.after(() => {
    help.mock.restore();
    platform.mock.restore();
    uid?.mock.restore();
    if (previousPassword === undefined) delete process.env.MYSQL_ROOT_PASSWORD;
    else process.env.MYSQL_ROOT_PASSWORD = previousPassword;
    if (previousPort === undefined) delete process.env.MYSQL_PORT;
    else process.env.MYSQL_PORT = previousPort;
  });

  await t.test('construir a instância não inicia o MySQL', () => {
    const create = mock.method(Server.prototype, 'createServer', async () => {});
    try {
      new Server();
      assert.equal(create.mock.callCount(), 0);
    } finally {
      create.mock.restore();
    }
  });

  await t.test('obtém o caminho da instalação no Linux e no Windows', () => {
    assert.equal(new Server().dataDir, '/var/lib/mysql/');
    platform.mock.mockImplementation(() => 'win32');
    help.mock.mockImplementation(() => 'datadir   C:/ProgramData/MySQL/MySQL Server 8.0/Data/\r\n');
    try {
      assert.equal(new Server().dataDir, 'C:\\ProgramData\\MySQL\\MySQL Server 8.0\\Data\\');
    } finally {
      platform.mock.mockImplementation(() => 'linux');
      help.mock.mockImplementation(() => 'datadir   /var/lib/mysql/\n');
    }
  });

  await t.test('prepara o banco sem impor caminhos e só inicia após sucesso', async () => {
    const server = new Server();
    const start = mock.method(server, 'startServer', async () => 'iniciado');
    let code = 0;
    const spawn = mock.method(childProcess, 'spawn', (command, args) => {
      assert.equal(command, 'mysqld');
      assert.deepEqual(args, ['--initialize-insecure']);
      const child = new EventEmitter();
      queueMicrotask(() => child.emit('exit', code));
      return child;
    });
    try {
      assert.equal(await server.createServer(), 'iniciado');
      code = 1;
      await assert.rejects(server.createServer(), /startServer/);
      assert.equal(start.mock.callCount(), 1);
    } finally {
      spawn.mock.restore();
      start.mock.restore();
    }
  });

  await t.test('inicia usando os caminhos padrão nos dois sistemas', async () => {
    const root = mock.method(Server.prototype, 'setRootUser', async () => {});
    const spawn = mock.method(childProcess, 'spawn', (command, args) => {
      assert.equal(command, os.platform() === 'win32' ? 'mysqld.exe' : 'mysqld');
      assert.deepEqual(args, os.platform() === 'win32'
        ? ['--port=3307', '--bind-address=127.0.0.1', '--mysqlx=OFF', '--console', '--enable-named-pipe']
        : ['--port=3307', '--bind-address=127.0.0.1', '--mysqlx=OFF']);
      const child = new EventEmitter();
      child.exitCode = null;
      child.signalCode = null;
      queueMicrotask(() => child.emit('spawn'));
      return child;
    });
    try {
      await new Server().startServer();
      platform.mock.mockImplementation(() => 'win32');
      help.mock.mockImplementation(() => 'datadir   C:/ProgramData/MySQL/Data/\r\n');
      await new Server().startServer();
      assert.equal(root.mock.callCount(), 2);
    } finally {
      platform.mock.mockImplementation(() => 'linux');
      help.mock.mockImplementation(() => 'datadir   /var/lib/mysql/\n');
      spawn.mock.restore();
      root.mock.restore();
    }
  });

  await t.test('Node elevado usa a conta mysql para o processo Linux', { skip: !uid }, () => {
    uid.mock.mockImplementation(() => 0);
    try {
      const server = new Server();
      assert.deepEqual(server.serviceArgs, ['--user=mysql']);
      assert.ok(server.bashArgs.includes('--user=mysql'));
      assert.ok(!server.windowsArgs.includes('--user=mysql'));
    } finally {
      uid.mock.mockImplementation(() => 1000);
    }
  });

  await t.test('prepara a pasta ausente do socket antes do spawn elevado', { skip: !uid }, async (t) => {
    uid.mock.mockImplementation(() => 0);
    help.mock.mockImplementation(() => 'datadir /var/lib/mysql/\nsocket /var/run/mysqld/mysqld.sock\n');
    const server = new Server();
    let exists = false;
    const order = [];
    t.mock.method(fs, 'existsSync', (directory) => {
      assert.equal(directory, '/var/run/mysqld');
      return exists;
    });
    help.mock.mockImplementation((command, args) => {
      assert.equal(command, 'install');
      assert.deepEqual(args, ['-d', '-o', 'mysql', '-g', 'mysql', '-m', '755', '--', '/var/run/mysqld']);
      order.push('prepare');
      exists = true;
    });
    t.mock.method(server, 'setRootUser', async () => {});
    t.mock.method(childProcess, 'spawn', () => {
      assert.equal(exists, true);
      order.push('spawn');
      const child = new EventEmitter();
      child.exitCode = null;
      child.signalCode = null;
      queueMicrotask(() => child.emit('spawn'));
      return child;
    });
    try {
      await server.startServer();
      await server.startServer();
      assert.deepEqual(order, ['prepare', 'spawn', 'spawn']);
    } finally {
      uid.mock.mockImplementation(() => 1000);
      help.mock.mockImplementation(() => 'datadir /var/lib/mysql/\n');
    }
  });

  await t.test('define a senha por parâmetro e encerra a conexão', async () => {
    const server = new Server();
    const query = mock.fn(async () => {});
    const end = mock.fn(async () => {});
    const connect = mock.method(mysql, 'createConnection', async (options) => {
      assert.equal(options.password, '');
      assert.equal(options.user, 'root');
      return { query, end };
    });
    try {
      await server.setRootUser();
      assert.deepEqual(query.mock.calls[0].arguments, [
        "ALTER USER 'root'@'localhost' IDENTIFIED BY ?", [server.password],
      ]);
      assert.equal(end.mock.callCount(), 1);
      assert.equal(server.hasRootUser, true);
      await server.setRootUser();
      assert.equal(query.mock.callCount(), 1);
      assert.equal(end.mock.callCount(), 2);
    } finally {
      connect.mock.restore();
    }
  });

  await t.test('somente recusa de autenticação indica senha já configurada', async () => {
    for (const code of ['ER_ACCESS_DENIED_ERROR', 'ECONNREFUSED']) {
      const server = new Server();
      const error = Object.assign(new Error(code), { code });
      const connect = mock.method(mysql, 'createConnection', async () => { throw error; });
      try {
        if (code === 'ER_ACCESS_DENIED_ERROR') {
          await server.setRootUser();
          assert.equal(server.hasRootUser, true);
        } else {
          await assert.rejects(server.setRootUser(), error);
          assert.equal(server.hasRootUser, false);
        }
      } finally {
        connect.mock.restore();
      }
    }
  });

  await t.test('falha ao alterar senha fecha a conexão e preserva o erro', async () => {
    const server = new Server();
    const error = new Error('Falha no ALTER USER');
    const end = mock.fn(async () => {});
    const connect = mock.method(mysql, 'createConnection', async () => ({
      query: async () => { throw error; }, end,
    }));
    try {
      await assert.rejects(server.setRootUser(), error);
      assert.equal(server.hasRootUser, false);
      assert.equal(end.mock.callCount(), 1);
    } finally {
      connect.mock.restore();
    }
  });
});

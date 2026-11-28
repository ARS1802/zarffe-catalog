import assert from 'node:assert/strict';
import { test } from 'node:test';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, mkdirSync, copyFileSync, writeFileSync, rmSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';

test('boot Bash preserva caminhos com espaços e propaga a falha do sudo', {
  skip: process.platform === 'win32',
}, (t) => {
  const project = mkdtempSync(path.join(os.tmpdir(), 'zarffe boot '));
  t.after(() => rmSync(project, { recursive: true, force: true }));
  const scripts = path.join(project, 'model/server/bash');
  const bin = path.join(project, 'bin');
  mkdirSync(scripts, { recursive: true });
  mkdirSync(bin);
  const boot = path.join(scripts, 'boot.sh');
  copyFileSync(new URL('./server/bash/boot.sh', import.meta.url), boot);
  writeFileSync(path.join(bin, 'node'), '#!/bin/sh\nexit 0\n', { mode: 0o755 });
  writeFileSync(path.join(bin, 'sudo'), '#!/bin/sh\nprintf "%s\\n" "$PWD" "$@"\nexit "$BOOT_TEST_EXIT"\n', { mode: 0o755 });

  for (const status of [0, 1]) {
    const result = spawnSync('bash', [boot], {
      cwd: os.tmpdir(),
      env: { ...process.env, PATH: `${bin}:${process.env.PATH}`, BOOT_TEST_EXIT: String(status) },
      encoding: 'utf8',
    });
    assert.equal(result.status, status, result.stderr);
    assert.deepEqual(result.stdout.trim().split('\n'), [
      project, '--', path.join(bin, 'node'), path.join(project, 'model/server/Server.js'),
    ]);
  }
});

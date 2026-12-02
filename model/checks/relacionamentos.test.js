import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import CRUD from '../CRUD.js';
import Bolsa from '../entity/Bolsa.js';
import Carteira from '../entity/Carteira.js';
import Cinto from '../entity/Cinto.js';
import Mochila from '../entity/Mochila.js';

const casos = [
    [Bolsa, { nome: 'Lua', material_id: 1, alca_id: 2, ferragem_id: 3, ziper_id: 4, tamanho: 'M', genero: 'feminino' }],
    [Carteira, { nome: 'Lua', material_id: 1, ziper_id: 4 }],
    [Cinto, { nome: 'Lua', material_id: 1, alca_id: 2, ferragem_id: 3, tamanho: 'M', genero: 'unissex' }],
    [Mochila, { nome: 'Lua', material_id: 1, ferragem_id: 3, ziper_id: 4, tamanho: 'G', notebookSleeve: true }],
];
for (const [Entidade, dados] of casos) {
    test(`${Entidade.tabela}: schema, CRUD e JSON preservam as referências explícitas`, async () => {
        const schema = await readFile(new URL(`../schemes/${Entidade.tabela}.sql`, import.meta.url), 'utf8');
        const colunas = [...schema.matchAll(/^    (\w+) (?:INT|VARCHAR|ENUM|BOOLEAN)/gm)].map(m => m[1]);
        assert.deepEqual(Entidade.colunas, colunas);
        const chamadas = [];
        const db = { async execute(sql, parametros) {
            chamadas.push({ sql, parametros });
            return sql.startsWith('SELECT') ? [[{ id: 1 }]] : [{ insertId: 5 }];
        } };
        const entidade = await CRUD.create(Entidade, db, dados);
        for (const [campo, valor] of Object.entries(dados)) {
            if (campo.endsWith('_id')) {
                assert.equal(entidade.toJSON()[campo], valor);
                assert.ok(chamadas.some(c => c.sql === `SELECT id FROM ${campo.slice(0, -3)} WHERE id = ?` && c.parametros[0] === valor));
            }
        }
        await CRUD.readById(Entidade, db, 5);
        assert.ok(chamadas.at(-1).sql.endsWith('WHERE id = ?'));
        assert.deepEqual(chamadas.at(-1).parametros, [5]);
        const inexistente = { async execute() { return [[]]; } };
        await assert.rejects(CRUD.create(Entidade, inexistente, dados), { code: 'REFERENCIA_INEXISTENTE' });
    });
}

test('opcionais aceitam null; mochila exige zíper e recusa vínculo com alça', async () => {
    const bolsa = Bolsa.fromRegistro({ nome: 'Lua', material_id: 1, tamanho: 'P', genero: 'feminino' });
    assert.doesNotThrow(() => Bolsa.validarTipos(bolsa));
    assert.equal(bolsa.alca_id, null);
    assert.equal(bolsa.ferragem_id, null);
    assert.equal(bolsa.ziper_id, null);
    const mochila = Mochila.fromRegistro({ nome: 'Lua', material_id: 1, tamanho: 'P', notebookSleeve: 0 });
    assert.throws(() => Mochila.validarTipos(mochila), /ziper_id/);
    mochila.ziper_id = 4;
    assert.doesNotThrow(() => Mochila.validarTipos(mochila));
    assert.equal(Mochila.colunas.includes('alca_id'), false);
    const dados = mochila.toJSON();
    delete dados.id;
    await assert.rejects(CRUD.create(Mochila, {}, { ...dados, alca_id: 2 }), /Campo inválido: alca_id/);
});

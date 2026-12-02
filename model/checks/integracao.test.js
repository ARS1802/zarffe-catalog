import { before, after, test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { once } from 'node:events';
import mysql from 'mysql2/promise';
import dotenv from 'dotenv';
import express from 'express';
import CRUD from '../CRUD.js';
import Material from '../entity/Material.js';
import Ferragem from '../entity/Ferragem.js';
import Alca from '../entity/Alca.js';
import Ziper from '../entity/Ziper.js';
import Bolsa from '../entity/Bolsa.js';
import Carteira from '../entity/Carteira.js';
import Cinto from '../entity/Cinto.js';
import Mochila from '../entity/Mochila.js';
import criarRotas from '../../controller/routes/operacoes.js';
import { tratarErro } from '../../controller/middlewares/erros.js';
import { carregarFontes, comporLoteProdutos } from '../../mock/compose.js';

let db;
let servidor;
let endereco;
let criado = false;
const nomeBanco = `zarffe_catalog_test_${process.pid}`;
const entidades = [Material, Ferragem, Alca, Ziper, Bolsa, Carteira, Cinto, Mochila];
const produtos = [Bolsa, Carteira, Cinto, Mochila];

async function executarArquivo(caminho) {
    const texto = await readFile(new URL(caminho, import.meta.url), 'utf8');
    for (const sql of texto.replace(/--[^\n]*/g, '').split(';').map(s => s.trim()).filter(Boolean)) {
        if (sql.startsWith('USE ')) continue;
        await db.query(sql);
    }
}

before(async () => {
    dotenv.config({ path: new URL('../../.env', import.meta.url), quiet: true });
    db = await mysql.createConnection({ host: '127.0.0.1', user: 'root', password: process.env.MYSQL_ROOT_PASSWORD, port: Number(process.env.MYSQL_PORT) });
    // O teste só cria e apaga seu próprio banco; nunca seleciona zarffe_catalog.
    await db.query('CREATE DATABASE ?? CHARACTER SET utf8mb4', [nomeBanco]);
    criado = true;
    await db.query('USE ??', [nomeBanco]);
    for (const Entidade of entidades) await executarArquivo(`../schemes/${Entidade.tabela}.sql`);
    const app = express();
    app.use(express.json());
    for (const Entidade of entidades) {
        app.use(`/${Entidade.tabela}`, criarRotas(Entidade, {
            ler: limite => CRUD.read(Entidade, db, Entidade.colunas, limite),
            lerPorId: id => CRUD.readById(Entidade, db, id),
            criar: dados => CRUD.create(Entidade, db, dados),
            atualizar: (id, dados) => CRUD.update(Entidade, db, id, dados),
            deletar: id => CRUD.delete(Entidade, db, id),
        }));
    }
    app.use(tratarErro);
    servidor = app.listen(0, '127.0.0.1');
    await once(servidor, 'listening');
    endereco = `http://127.0.0.1:${servidor.address().port}`;
});

after(async () => {
    if (servidor) await new Promise(resolve => servidor.close(resolve));
    if (db) {
        try { if (criado) await db.query('DROP DATABASE ??', [nomeBanco]); }
        finally { await db.end(); }
    }
});

async function componentes() {
    const material = await CRUD.create(Material, db, { cor: 'Marrom', descricao: 'Couro de teste' });
    const ferragem = await CRUD.create(Ferragem, db, { nome: 'Fivela', metal: 'Latão', banho: 'Dourado' });
    const alca = await CRUD.create(Alca, db, { material_id: material.id, ferragem_id: ferragem.id, tipo: 'Transversal', comprimento: 100 });
    const ziper = await CRUD.create(Ziper, db, { ferragem_id: ferragem.id, comprimento: 30 });
    return { material_id: material.id, ferragem_id: ferragem.id, alca_id: alca.id, ziper_id: ziper.id };
}

function dadosProduto(Entidade, ids) {
    const dados = { nome: 'Modelo de teste', material_id: ids.material_id };
    if (Entidade === Bolsa || Entidade === Cinto) dados.alca_id = ids.alca_id;
    if (Entidade !== Carteira) { dados.ferragem_id = ids.ferragem_id; dados.tamanho = 'M'; }
    if (Entidade !== Cinto) dados.ziper_id = ids.ziper_id;
    if (Entidade === Mochila) dados.notebookSleeve = true;
    else dados.genero = 'unissex';
    return dados;
}

async function requisitar(caminho, metodo = 'GET', dados) {
    const resposta = await fetch(endereco + caminho, { method: metodo, headers: { 'Content-Type': 'application/json' }, body: dados === undefined ? undefined : JSON.stringify(dados) });
    return { status: resposta.status, dados: await resposta.json() };
}

for (const Entidade of produtos) {
    test(`${Entidade.tabela}: POST, GET, PUT, listagem e DELETE com IDs explícitos`, async () => {
        const ids = await componentes();
        const outros = await componentes();
        const dados = dadosProduto(Entidade, ids);
        const criada = await requisitar(`/${Entidade.tabela}`, 'POST', dados);
        assert.equal(criada.status, 201);
        const caminho = `/${Entidade.tabela}/${criada.dados.id}`;
        const leitura = await requisitar(caminho);
        assert.deepEqual(leitura.dados, criada.dados);
        for (const campo of Object.keys(dados).filter(c => c.endsWith('_id'))) {
            assert.equal(leitura.dados[campo], ids[campo]);
            const componente = await requisitar(`/${campo.slice(0, -3)}/${leitura.dados[campo]}`);
            assert.equal(componente.status, 200);
            assert.equal(componente.dados.id, ids[campo]);
        }
        const alterada = await requisitar(caminho, 'PUT', dadosProduto(Entidade, outros));
        assert.equal(alterada.status, 201);
        assert.equal((await requisitar(caminho)).dados.material_id, outros.material_id);
        const lista = await requisitar(`/${Entidade.tabela}?limit=100`);
        assert.ok(lista.dados.some(p => p.id === criada.dados.id && p.material_id === outros.material_id));
        const excluida = await requisitar(caminho, 'DELETE');
        assert.equal(excluida.status, 200);
        assert.equal((await requisitar(caminho)).status, 404);
        assert.ok(await CRUD.readById(Material, db, outros.material_id));
    });
}

test('API e MySQL recusam referências inválidas e mochila sem zíper; opcionais podem ser removidos', async () => {
    const ids = await componentes();
    const bolsa = dadosProduto(Bolsa, ids);
    assert.equal((await requisitar('/bolsa', 'POST', { ...bolsa, alca_id: 2147483647 })).status, 409);
    assert.equal((await requisitar('/bolsa', 'POST', { ...bolsa, ziper_id: '1' })).status, 422);
    assert.equal((await requisitar('/mochila', 'POST', { ...dadosProduto(Mochila, ids), ziper_id: null })).status, 422);
    assert.equal((await requisitar('/mochila', 'POST', { ...dadosProduto(Mochila, ids), alca_id: ids.alca_id })).status, 422);
    const criada = await requisitar('/bolsa', 'POST', bolsa);
    const atualizada = await requisitar(`/bolsa/${criada.dados.id}`, 'PUT', { ...bolsa, alca_id: null, ferragem_id: null, ziper_id: null });
    assert.equal(atualizada.status, 201);
    assert.equal(atualizada.dados.ziper_id, null);
    await assert.rejects(db.query('UPDATE bolsa SET ziper_id = 2147483647 WHERE id = ?', [criada.dados.id]), { code: 'ER_NO_REFERENCED_ROW_2' });
    await assert.rejects(db.query('INSERT INTO mochila (nome, material_id, tamanho, notebookSleeve) VALUES (?, ?, ?, ?)', ['Sem zíper', ids.material_id, 'M', 0]), { code: 'ER_NO_DEFAULT_FOR_FIELD' });
});

for (const Componente of [Material, Ferragem, Alca, Ziper]) {
    test(`excluir ${Componente.tabela} remove somente seus usos diretos e indiretos`, async () => {
        const alvo = await componentes();
        const outros = await componentes();
        const removidos = [];
        const preservados = [];
        for (const Entidade of produtos) {
            const dados = dadosProduto(Entidade, outros);
            preservados.push([Entidade, (await CRUD.create(Entidade, db, dados)).id]);
            const campo = `${Componente.tabela}_id`;
            if (campo in dados) removidos.push([Entidade, (await CRUD.create(Entidade, db, { ...dados, [campo]: alvo[campo] })).id]);
            if ([Material, Ferragem].includes(Componente) && 'alca_id' in dados) {
                removidos.push([Entidade, (await CRUD.create(Entidade, db, { ...dados, alca_id: alvo.alca_id })).id]);
            }
            if (Componente === Ferragem && 'ziper_id' in dados) {
                removidos.push([Entidade, (await CRUD.create(Entidade, db, { ...dados, ziper_id: alvo.ziper_id })).id]);
            }
        }
        assert.equal((await CRUD.delete(Componente, db, alvo[`${Componente.tabela}_id`])).affectedRows, 1);
        for (const [Entidade, id] of removidos) assert.equal(await CRUD.readById(Entidade, db, id), null);
        for (const [Entidade, id] of preservados) assert.ok(await CRUD.readById(Entidade, db, id));
        assert.ok(await CRUD.readById(Material, db, outros.material_id));
        assert.ok(await CRUD.readById(Ferragem, db, outros.ferragem_id));
    });
}

test('falha durante exclusão restaura os produtos pelo rollback', async t => {
    const ids = await componentes();
    const bolsa = await CRUD.create(Bolsa, db, dadosProduto(Bolsa, ids));
    t.mock.method(console, 'log', () => {});
    const falha = { query: sql => db.query(sql), async execute(sql, valores) {
        if (sql === 'DELETE FROM ziper WHERE id = @ziper_id') throw new Error('Falha simulada');
        return db.execute(sql, valores);
    } };
    await assert.rejects(CRUD.delete(Ziper, falha, ids.ziper_id), /Falha simulada/);
    assert.ok(await CRUD.readById(Bolsa, db, bolsa.id));
    assert.ok(await CRUD.readById(Ziper, db, ids.ziper_id));
});

test('lotes mock são aceitos pelas chaves estrangeiras reais', async () => {
    const componentesCriados = await componentes();
    const ids = Object.fromEntries(Object.entries(componentesCriados).map(([campo, id]) => [campo.slice(0, -3), [id]]));
    const fontes = await carregarFontes();
    for (const Entidade of produtos) {
        const registros = comporLoteProdutos(Entidade.tabela, fontes, ids, 1003);
        const colunas = Object.keys(registros[0]);
        for (let inicio = 0; inicio < registros.length; inicio += 1000) {
            const lote = registros.slice(inicio, inicio + 1000);
            const [resultado] = await db.query('INSERT INTO ?? (??) VALUES ?', [Entidade.tabela, colunas, lote.map(r => colunas.map(c => r[c]))]);
            assert.equal(resultado.affectedRows, lote.length);
        }
    }
});

test('migração remove produtos e tabelas intermediárias e preserva componentes', async () => {
    const [[antes]] = await db.query('SELECT COUNT(*) AS total FROM material');
    for (const [produto, componente] of [['bolsa','alca'], ['bolsa','ferragem'], ['bolsa','ziper'], ['carteira','ziper'], ['mochila','ferragem'], ['mochila','ziper']]) {
        await db.query(`CREATE TABLE ${produto}_${componente} (${produto}_id INT, ${componente}_id INT, FOREIGN KEY (${produto}_id) REFERENCES ${produto}(id), FOREIGN KEY (${componente}_id) REFERENCES ${componente}(id))`);
    }
    await db.query('INSERT INTO bolsa_alca SELECT id, alca_id FROM bolsa WHERE alca_id IS NOT NULL LIMIT 1');
    await executarArquivo('../migrations/recriar_produtos_com_ids.sql');
    for (const Entidade of produtos) await executarArquivo(`../schemes/${Entidade.tabela}.sql`);
    const [tabelas] = await db.query('SHOW TABLES');
    assert.equal(tabelas.length, 8);
    const [[depois]] = await db.query('SELECT COUNT(*) AS total FROM material');
    assert.equal(depois.total, antes.total);
    for (const Entidade of produtos) assert.deepEqual(await CRUD.read(Entidade, db), []);
    const ids = await componentes();
    for (const Entidade of produtos) await CRUD.create(Entidade, db, dadosProduto(Entidade, ids));
});

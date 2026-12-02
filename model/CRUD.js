import { readFile } from 'node:fs/promises';


export default class CRUD {
    static validarInteiro(valor, campo, opcional = false) {
        return Validacao.inteiro(valor, campo, opcional);
    }

    static validarTexto(valor, campo, tamanho, opcional = false) {
        return Validacao.texto(valor, campo, tamanho, opcional);
    }

    static async readLimit(Entidade, conexao, limite, colunas = Entidade.colunas) {
        if (!Number.isInteger(limite)) throw new TypeError('Informe um limite inteiro.');
        return this.read(Entidade, conexao, colunas, limite);
    }

    static conexaoPromise(conexao) {
        if (!conexao || typeof conexao.execute !== 'function') {
            throw new TypeError('Informe uma conexão mysql2.');
        }
        return typeof conexao.promise === 'function' ? conexao.promise() : conexao;
    }

    static async executar(conexao, sql, valores = []) {
        const db = this.conexaoPromise(conexao);
        try {
            if (['START TRANSACTION', 'COMMIT', 'ROLLBACK'].includes(sql)) {
                return await db.query(sql);
            }
            return await db.execute(sql, valores);
        } catch (erro) {
            console.log(erro);
            throw erro;
        }
    }

    static async verificarReferencias(Entidade, conexao, dados) {
        for (const coluna of Entidade.colunas) {
            if (coluna.endsWith('_id')) {
                await this.verificarReferencia(conexao, coluna.slice(0, -3), dados[coluna]);
            }
        }
    }

    static delete(Entidade, conexao, id) {
        const tabela = Entidade.tabela;
        if (['material', 'ferragem', 'alca', 'ziper'].includes(tabela)) {
            return this.deletarComponente(conexao, tabela, id);
        }
        if (!['bolsa', 'mochila', 'carteira', 'cinto'].includes(tabela)) {
            throw new TypeError('Entidade desconhecida.');
        }
        return this.deletarProduto(conexao, tabela, id);
    }

    static async verificarReferencia(conexao, tabela, id) {
        if (id == null) return;
        Validacao.inteiro(id, `${tabela}_id`);
        const db = this.conexaoPromise(conexao);
        const [registros] = await this.executar(db, `SELECT id FROM ${tabela} WHERE id = ?`, [id]);
        if (registros.length === 0) {
            const erro = new Error(`${tabela} com id ${id} não existe.`);
            erro.code = 'REFERENCIA_INEXISTENTE';
            throw erro;
        }
    }

    static async create(Entidade, conexao, dados) {
        const colunas = Entidade.colunas.filter(coluna => coluna !== 'id');
        Validacao.campos(dados, colunas);
        const entidade = new Entidade(dados);
        Entidade.validarTipos(entidade);
        await this.verificarReferencias(Entidade, conexao, entidade);
        const registro = entidade.toRegistro();
        const valores = colunas.map(coluna => registro[coluna]);
        const marcadores = colunas.map(() => '?').join(', ');
        const [resultado] = await this.executar(conexao, 
            `INSERT INTO ${Entidade.tabela} (${colunas.join(', ')}) VALUES (${marcadores})`, valores,
        );
        entidade.id = resultado.insertId;
        return entidade;
    }

    static async read(Entidade, conexao, colunas = Entidade.colunas, limite = null) {
        if (!Array.isArray(colunas) || colunas.length === 0) throw new TypeError('Informe as colunas em um array.');
        for (const coluna of colunas) {
            if (!Entidade.colunas.includes(coluna)) throw new TypeError(`Coluna inválida: ${coluna}.`);
        }
        let sql = `SELECT ${colunas.join(', ')} FROM ${Entidade.tabela} ORDER BY id`;
        const valores = [];
        if (limite !== null) {
            if (!Number.isInteger(limite) || limite < 0 || limite > 2147483647) {
                throw new TypeError('O limite deve ser um inteiro entre 0 e 2147483647.');
            }
            sql += ' LIMIT ?';
            valores.push(limite);
        }
        const [registros] = await this.executar(conexao, sql, valores);
        return registros;
    }

    static async readById(Entidade, conexao, id) {
        Validacao.inteiro(id, 'id');
        const [registros] = await this.executar(conexao,
            `SELECT ${Entidade.colunas.join(', ')} FROM ${Entidade.tabela} WHERE id = ?`, [id],
        );
        return registros[0] ?? null;
    }

    static async update(Entidade, conexao, id, dados) {
        Validacao.inteiro(id, 'id');
        Validacao.campos(dados, Entidade.colunas.filter(coluna => coluna !== 'id'));
        const colunas = Object.keys(dados);
        if (colunas.length === 0) throw new TypeError('Informe pelo menos um campo para atualizar.');
        const db = this.conexaoPromise(conexao);
        try {
            const [registros] = await this.executar(db, `SELECT * FROM ${Entidade.tabela} WHERE id = ?`, [id]);
            if (registros.length === 0) return null;
            const entidade = new Entidade({ ...registros[0], ...dados });
            Entidade.validarTipos(entidade);
            await this.verificarReferencias(Entidade, conexao, entidade);
            const registro = entidade.toRegistro();
            const valores = colunas.map(coluna => registro[coluna]);
            valores.push(id);
            const [resultado] = await this.executar(db, 
                `UPDATE ${Entidade.tabela} SET ${colunas.map(coluna => `${coluna} = ?`).join(', ')} WHERE id = ?`,
                valores,
            );
            return resultado;
        } catch (erro) {
            const conflitos = ['ER_DUP_ENTRY', 'ER_ROW_IS_REFERENCED_2', 'ER_NO_REFERENCED_ROW_2', 'ER_CHECK_CONSTRAINT_VIOLATED', 'REFERENCIA_INEXISTENTE'];
            if (!conflitos.includes(erro.code)) throw erro;
            if (erro.code === 'REFERENCIA_INEXISTENTE') console.log(erro);
            return { erro: erro.message, codigo: erro.code };
        }
    }

    static async deletarProduto(conexao, tabela, id) {
        Validacao.inteiro(id, 'id');
        const db = this.conexaoPromise(conexao);
        await this.executar(db, 'START TRANSACTION');
        try {
            await this.executar(db, `SELECT id FROM ${tabela} WHERE id = ? FOR UPDATE`, [id]);
            const [resultado] = await this.executar(db, `DELETE FROM ${tabela} WHERE id = ?`, [id]);
            await this.executar(db, 'COMMIT');
            return resultado;
        } catch (erro) {
            await this.executar(db, 'ROLLBACK');
            throw erro;
        }
    }

    static async deletarComponente(conexao, tabela, id) {
        Validacao.inteiro(id, 'id');
        const db = this.conexaoPromise(conexao);
        const arquivo = new URL(`./queries/deletar_${tabela}.sql`, import.meta.url);
        const texto = await readFile(arquivo, 'utf8');
        // Estes arquivos locais contêm apenas comandos simples e comentários de linha.
        const comandos = texto.replace(/--[^\n]*/g, '').split(';').map(sql => sql.trim()).filter(Boolean);
        let transacao = false;
        let resultado;
        try {
            for (let sql of comandos) {
                // O banco deve ser selecionado pelo dono da conexão, sem mudar sua sessão aqui.
                if (sql.startsWith('USE ')) continue;
                let valores = [];
                if (sql.startsWith('SET ')) {
                    sql = `SET @${tabela}_id = ?`;
                    valores = [id];
                }
                const [resposta] = await this.executar(db, sql, valores);
                if (sql === 'START TRANSACTION') transacao = true;
                if (sql === 'COMMIT') transacao = false;
                if (sql === `DELETE FROM ${tabela} WHERE id = @${tabela}_id`) resultado = resposta;
            }
            return resultado;
        } catch (erro) {
            if (transacao) await this.executar(db, 'ROLLBACK');
            throw erro;
        }
    }
}

class Validacao extends CRUD {
    static inteiro(valor, campo, opcional = false) {
        if (opcional && valor == null) return;
        if (!Number.isInteger(valor) || valor < 1 || valor > 2147483647) {
            throw new TypeError(`${campo} deve ser um inteiro positivo de até 2147483647.`);
        }
    }

    static texto(valor, campo, tamanho, opcional = false) {
        if (opcional && valor == null) return;
        if (typeof valor !== 'string' || [...valor].length > tamanho) {
            throw new TypeError(`${campo} deve ser um texto de até ${tamanho} caracteres.`);
        }
    }

    static campos(dados, permitidos) {
        if (!dados || typeof dados !== 'object' || Array.isArray(dados)) {
            throw new TypeError('Informe um objeto com os dados.');
        }
        for (const campo of Object.keys(dados)) {
            if (!permitidos.includes(campo)) throw new TypeError(`Campo inválido: ${campo}.`);
            if (dados[campo] === undefined) throw new TypeError(`${campo} não pode ser undefined.`);
        }
    }
}


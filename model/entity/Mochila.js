import Tamanho from './Tamanho.js';
import CRUD from '../CRUD.js';

export default class Mochila {
    static tabela = 'mochila';
    static colunas = Object.freeze(['id', 'nome', 'material_id', 'ferragem_id', 'ziper_id', 'tamanho', 'dimensoes', 'notebookSleeve']);

    constructor(registro = {}) {
        this.id = registro.id ?? null;
        this.nome = registro.nome;
        this.material_id = registro.material_id;
        this.ferragem_id = registro.ferragem_id ?? null;
        this.ziper_id = registro.ziper_id;
        this.tamanho = registro.tamanho;
        this.dimensoes = registro.dimensoes ?? null;
        this.notebookSleeve = registro.notebookSleeve === 0 ? false : registro.notebookSleeve === 1 ? true : registro.notebookSleeve;
    }

    static fromRegistro(registro) {
        return new this(registro);
    }

    toJSON() {
        return this.toRegistro();
    }

    toRegistro() {
        return {
            id: this.id,
            nome: this.nome,
            material_id: this.material_id,
            ferragem_id: this.ferragem_id,
            ziper_id: this.ziper_id,
            tamanho: this.tamanho,
            dimensoes: this.dimensoes,
            notebookSleeve: this.notebookSleeve === true ? 1 : this.notebookSleeve === false ? 0 : this.notebookSleeve,
        };
    }

    static validarTipos(dados) {
        CRUD.validarInteiro(dados.id, 'id', true);
        CRUD.validarTexto(dados.nome, 'nome', 200, false);
        CRUD.validarInteiro(dados.material_id, 'material_id', false);
        CRUD.validarInteiro(dados.ferragem_id, 'ferragem_id', true);
        CRUD.validarInteiro(dados.ziper_id, 'ziper_id', false);
        Tamanho.validar(dados.tamanho, false);
        CRUD.validarTexto(dados.dimensoes, 'dimensoes', 30, true);
        if (typeof dados.notebookSleeve !== 'boolean') throw new TypeError('notebookSleeve deve ser booleano.');
    }

}

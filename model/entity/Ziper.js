import CRUD from '../CRUD.js';

export default class Ziper {
    static tabela = 'ziper';
    static colunas = Object.freeze(['id', 'ferragem_id', 'comprimento']);

    constructor(registro = {}) {
        this.id = registro.id ?? null;
        this.ferragem_id = registro.ferragem_id;
        this.comprimento = registro.comprimento;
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
            ferragem_id: this.ferragem_id,
            comprimento: this.comprimento,
        };
    }

    static validarTipos(dados) {
        CRUD.validarInteiro(dados.id, 'id', true);
        CRUD.validarInteiro(dados.ferragem_id, 'ferragem_id', false);
        CRUD.validarInteiro(dados.comprimento, 'comprimento', false);
    }

}

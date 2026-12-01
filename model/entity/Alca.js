import CRUD from '../CRUD.js';

export default class Alca {
    static tabela = 'alca';
    static colunas = Object.freeze(['id', 'material_id', 'ferragem_id', 'tipo', 'comprimento']);

    constructor(registro = {}) {
        this.id = registro.id ?? null;
        this.material_id = registro.material_id;
        this.ferragem_id = registro.ferragem_id ?? null;
        this.tipo = registro.tipo;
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
            material_id: this.material_id,
            ferragem_id: this.ferragem_id,
            tipo: this.tipo,
            comprimento: this.comprimento,
        };
    }

    static validarTipos(dados) {
        CRUD.validarInteiro(dados.id, 'id', true);
        CRUD.validarInteiro(dados.material_id, 'material_id', false);
        CRUD.validarInteiro(dados.ferragem_id, 'ferragem_id', true);
        CRUD.validarTexto(dados.tipo, 'tipo', 100, false);
        CRUD.validarInteiro(dados.comprimento, 'comprimento', false);
    }

}

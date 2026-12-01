import CRUD from '../CRUD.js';

export default class Material {
    static tabela = 'material';
    static colunas = Object.freeze(['id', 'cor', 'descricao']);

    constructor(registro = {}) {
        this.id = registro.id ?? null;
        this.cor = registro.cor;
        this.descricao = registro.descricao;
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
            cor: this.cor,
            descricao: this.descricao,
        };
    }

    static validarTipos(dados) {
        CRUD.validarInteiro(dados.id, 'id', true);
        CRUD.validarTexto(dados.cor, 'cor', 100, false);
        CRUD.validarTexto(dados.descricao, 'descricao', 255, false);
    }

}

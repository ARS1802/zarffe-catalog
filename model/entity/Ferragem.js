import CRUD from '../CRUD.js';

export default class Ferragem {
    static tabela = 'ferragem';
    static colunas = Object.freeze(['id', 'metal', 'banho']);

    constructor(registro = {}) {
        this.id = registro.id ?? null;
        this.metal = registro.metal ?? null;
        this.banho = registro.banho;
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
            metal: this.metal,
            banho: this.banho,
        };
    }

    static validarTipos(dados) {
        CRUD.validarInteiro(dados.id, 'id', true);
        CRUD.validarTexto(dados.metal, 'metal', 50, true);
        CRUD.validarTexto(dados.banho, 'banho', 50, false);
    }

}

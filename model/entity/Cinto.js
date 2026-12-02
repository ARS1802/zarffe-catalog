import Genero from './Genero.js';
import Tamanho from './Tamanho.js';
import CRUD from '../CRUD.js';

export default class Cinto {
    static tabela = 'cinto';
    static colunas = Object.freeze(['id', 'nome', 'material_id', 'alca_id', 'ferragem_id', 'tamanho', 'dimensoes', 'genero']);

    constructor(registro = {}) {
        this.id = registro.id ?? null;
        this.nome = registro.nome;
        this.material_id = registro.material_id;
        this.alca_id = registro.alca_id;
        this.ferragem_id = registro.ferragem_id;
        this.tamanho = registro.tamanho;
        this.dimensoes = registro.dimensoes ?? null;
        this.genero = registro.genero;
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
            alca_id: this.alca_id,
            ferragem_id: this.ferragem_id,
            tamanho: this.tamanho,
            dimensoes: this.dimensoes,
            genero: this.genero,
        };
    }

    static validarTipos(dados) {
        CRUD.validarInteiro(dados.id, 'id', true);
        CRUD.validarTexto(dados.nome, 'nome', 200, false);
        CRUD.validarInteiro(dados.material_id, 'material_id', false);
        CRUD.validarInteiro(dados.alca_id, 'alca_id', false);
        CRUD.validarInteiro(dados.ferragem_id, 'ferragem_id', false);
        Tamanho.validar(dados.tamanho, false);
        CRUD.validarTexto(dados.dimensoes, 'dimensoes', 30, true);
        Genero.validar(dados.genero, false);
    }

}

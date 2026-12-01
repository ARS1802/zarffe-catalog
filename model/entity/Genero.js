export default class Genero {
    static valores = Object.freeze(['feminino', 'masculino', 'unissex']);

    static validar(valor, opcional = false) {
        if (opcional && valor == null) return;
        if (!this.valores.includes(valor)) {
            throw new TypeError(`Genero inválido: ${valor}.`);
        }
    }
}

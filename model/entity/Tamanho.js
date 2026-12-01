export default class Tamanho {
    static valores = Object.freeze(['PP', 'P', 'M', 'G', 'GG']);

    static validar(valor, opcional = false) {
        if (opcional && valor == null) return;
        if (!this.valores.includes(valor)) {
            throw new TypeError(`Tamanho inválido: ${valor}.`);
        }
    }
}

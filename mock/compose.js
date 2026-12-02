import { readFile } from 'node:fs/promises';
import Genero from '../model/entity/Genero.js';
import Tamanho from '../model/entity/Tamanho.js';

export const tabelasProdutos = ['bolsa', 'carteira', 'cinto', 'mochila'];

export async function lerLista(arquivo, limite) {
    const texto = await readFile(new URL(arquivo, import.meta.url), 'utf8');
    const valores = texto.split(/[,\r\n]+/).map(valor => valor.trim()).filter(Boolean);
    if (valores.length === 0) throw new Error(`O arquivo mock/${arquivo} está vazio.`);
    if (valores.some(valor => [...valor].length > limite)) {
        throw new Error(`O arquivo mock/${arquivo} contém um texto maior que ${limite} caracteres.`);
    }
    return valores;
}

export async function carregarFontes() {
    const arquivos = {
        material_cor: 100,
        material_descricao: 255,
        ferragem_nome: 255,
        ferragem_metal: 50,
        ferragem_banho: 50,
        alca_tipo: 100,
        'nomenclatura/estilo': 200,
        'nomenclatura/ocasiao': 200,
    };
    for (const tabela of tabelasProdutos) arquivos[`nomenclatura/${tabela}_nome`] = 200;

    const fontes = {};
    for (const [arquivo, limite] of Object.entries(arquivos)) {
        const chave = arquivo.replace('nomenclatura/', '');
        fontes[chave] = await lerLista(`${arquivo}.txt`, limite);
    }
    const maiorComprimento = valores => Math.max(...valores.map(valor => [...valor].length));
    for (const tabela of tabelasProdutos) {
        const comprimento = maiorComprimento(fontes[`${tabela}_nome`])
            + maiorComprimento(fontes.ocasiao) + maiorComprimento(fontes.estilo) + 2;
        if (comprimento > 200) {
            throw new Error(`As combinações de nome de ${tabela} precisam caber em 200 caracteres.`);
        }
    }
    return fontes;
}

function sortear(valores) {
    return valores[Math.floor(Math.random() * valores.length)];
}

function inteiro(minimo, maximo) {
    return minimo + Math.floor(Math.random() * (maximo - minimo + 1));
}

export function comporNome(tabela, fontes) {
    return `${sortear(fontes[`${tabela}_nome`])} ${sortear(fontes.ocasiao)} ${sortear(fontes.estilo)}`;
}

export function comporComponentes(tabela, fontes, ids) {
    const registros = [];
    if (tabela === 'material') {
        for (const descricao of fontes.material_descricao) {
            registros.push({ cor: sortear(fontes.material_cor), descricao });
        }
    } else if (tabela === 'ferragem') {
        for (const nome of fontes.ferragem_nome) {
            registros.push({ nome, metal: sortear(fontes.ferragem_metal), banho: sortear(fontes.ferragem_banho) });
        }
    } else if (tabela === 'ziper') {
        for (const ferragem_id of ids.ferragem) {
            registros.push({ ferragem_id, comprimento: inteiro(10, 80) });
        }
    } else if (tabela === 'alca') {
        for (const tipo of fontes.alca_tipo) {
            registros.push({
                material_id: sortear(ids.material), ferragem_id: sortear(ids.ferragem),
                tipo, comprimento: inteiro(20, 150),
            });
        }
    } else {
        throw new Error(`Tabela de componentes desconhecida: ${tabela}.`);
    }
    return registros;
}

export function comporLoteProdutos(tabela, fontes, ids, quantidade) {
    if (!tabelasProdutos.includes(tabela)) throw new Error(`Tabela de produtos desconhecida: ${tabela}.`);
    const registros = [];
    const vinculos = {};
    if (tabela === 'bolsa') vinculos.alca = [];
    if (tabela === 'bolsa' || tabela === 'mochila') vinculos.ferragem = [];
    if (tabela !== 'cinto') vinculos.ziper = [];

    for (let indice = 0; indice < quantidade; indice++) {
        const registro = { nome: comporNome(tabela, fontes), material_id: sortear(ids.material) };
        if (tabela === 'cinto') {
            registro.alca_id = sortear(ids.alca);
            registro.ferragem_id = sortear(ids.ferragem);
        }
        if (tabela !== 'carteira') registro.tamanho = sortear(Tamanho.valores);
        registro.dimensoes = tabela === 'cinto'
            ? `${inteiro(80, 130)} x ${inteiro(2, 5)} cm`
            : `${inteiro(10, 50)} x ${inteiro(10, 40)} x ${inteiro(2, 20)} cm`;
        if (tabela === 'mochila') registro.notebookSleeve = inteiro(0, 1);
        else registro.genero = sortear(Genero.valores);
        registros.push(registro);
        for (const componente of Object.keys(vinculos)) {
            vinculos[componente].push(sortear(ids[componente]));
        }
    }
    return { registros, vinculos };
}

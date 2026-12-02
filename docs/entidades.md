# Entidades JavaScript

[Organização do projeto](arquitetura.md) · [Banco de dados](banco-de-dados.md)

Em `model/entity`, Alca, Bolsa, Carteira, Cinto, Ferragem, Material, Mochila e Ziper representam as oito tabelas principais. Cada coluna é um atributo com o mesmo nome do SQL. Nos produtos, `nome` continua obrigatório e permite repetição. Em Ferragem, `nome` é opcional, aceita até 255 caracteres e também permite repetição.

O construtor recebe apenas `(registro = {})`. As entidades não recebem conexão, não herdam uma classe base e não fazem consultas. Mantêm os atributos, a validação de tipos e as conversões `fromRegistro()`, `toRegistro()` e `toJSON()`.

A classe [CRUD](../model/CRUD.js) concentra consultas, checagens de referências, transações e adaptação da conexão mysql2. A classe [MySQL](../controller/MySQL.js), no Controller, abre a conexão com os dados do `.env` e seleciona `zarffe_catalog` antes de fornecer essa conexão a cada operação do CRUD. Nenhuma dessas operações fecha a conexão. Não passe um pool: a transação precisa permanecer na mesma conexão.

## CRUD e conversão

Os métodos CRUD são estáticos e recebem a classe da entidade, a conexão e os argumentos da operação. Abaixo, `conexao` já foi criada pelo chamador:

```js
import CRUD from '../model/CRUD.js';
import Material from '../model/entity/Material.js';
import Bolsa from '../model/entity/Bolsa.js';

const material = await CRUD.create(Material, conexao, {
    cor: 'preto',
    descricao: 'Couro liso',
});

const bolsa = await CRUD.create(Bolsa, conexao, {
    nome: 'Lua',
    material_id: material.id,
    tamanho: 'M',
    genero: 'feminino',
});

const todas = await CRUD.read(Bolsa, conexao);
const nomes = await CRUD.read(Bolsa, conexao, ['id', 'nome']);
const primeiras = await CRUD.readLimit(Bolsa, conexao, 10, ['id', 'nome']);
const resultado = await CRUD.update(Bolsa, conexao, bolsa.id, { nome: 'Lua pequena' });

const objeto = bolsa.toRegistro();
const reconstruida = Bolsa.fromRegistro(objeto);
const json = JSON.stringify(reconstruida);

// Quando a exclusão for desejada:
await CRUD.delete(Bolsa, conexao, bolsa.id);
```

| Método | Resultado |
| --- | --- |
| `CRUD.create(Entidade, conexao, dados)` | Uma instância da classe com o ID gerado. O ID não deve ser enviado no cadastro. |
| `CRUD.read(Entidade, conexao, colunas)` | Array de registros JavaScript, com todas as colunas por padrão, ordenados por ID. |
| `CRUD.readLimit(Entidade, conexao, limite, colunas)` | Array com até esse número de registros; zero retorna uma lista vazia. |
| `CRUD.update(Entidade, conexao, id, dados)` | Resultado do MySQL (`affectedRows`, etc.); `null` se o ID não existe; objeto `{ erro, codigo }` em conflito. |
| `CRUD.delete(Entidade, conexao, id)` | Resultado da exclusão do registro solicitado; `affectedRows` não soma todos os registros da cascata. |
| `fromRegistro(registro)` | Instância construída a partir de um registro do MySQL ou objeto JavaScript. |
| `toRegistro()` / `toJSON()` | Objeto só com as colunas, sem conexão ou métodos. |

`read()` retorna registros, inclusive quando apenas algumas colunas são solicitadas. Use `fromRegistro()` quando precisar transformá-los em instâncias. A construção e a conversão não fazem consultas. Uma instância já criada não é atualizada automaticamente por chamadas estáticas de `update()`.

## Validação

`validarTipos(dados)` faz a checagem de tipos, tamanhos máximos de texto, inteiros positivos e categorias. `CRUD.verificarReferencias(Entidade, conexao, dados)` consulta os IDs relacionados em um método separado. Ambos são chamados por create e update; uma referência opcional só é consultada quando preenchida. As chaves estrangeiras do banco continuam sendo a garantia final caso outro processo altere os dados entre a checagem e a gravação.

Campos obrigatórios precisam ser fornecidos no create. Os opcionais omitidos viram `null`. No update, envie apenas as colunas a alterar; `null` limpa um campo opcional e `undefined` é recusado. Campos desconhecidos e alterações do ID são recusados. `NOT NULL` não significa proibir texto vazio: essa regra adicional não foi incluída.

As validações básicas ficam na classe Validacao, uma subclasse interna de CRUD definida em model/CRUD.js e não exportada. As entidades chamam CRUD.validarInteiro() e CRUD.validarTexto(), que delegam para essa classe interna sem fazer consultas. Não existe mais model/entity/Validacao.js. Tamanho e Genero continuam importados diretamente pelas entidades e usados por seus métodos estáticos validar().

Tamanho centraliza `PP`, `P`, `M`, `G`, `GG`. Genero centraliza `feminino`, `masculino`, `unissex`. São classes pequenas, sem CRUD. Mochila converte `notebookSleeve` de `0`/`1` para booleano na instância e de volta para `0`/`1` no registro; no cadastro aceita booleano ou os números `0` e `1`.

Conflitos de update, como referências inexistentes ou restrições do banco, são impressos com `console.log` e retornados com `erro` e `codigo`. Todos os erros devolvidos pelo execute() do MySQL, incluindo consultas de referências e comandos de transação, são impressos com console.log() em CRUD.executar(). Depois são relançados para preservar o tratamento de conflitos e o rollback. Erros de tipo continuam sendo lançados pelo validador.

Os valores usam parâmetros `?`, e os nomes de colunas são conferidos contra as colunas da classe antes de compor o SQL. Todas as operações usam `execute()`, enviando um comando por chamada. A adaptação da conexão segue o [wrapper de promises do mysql2](https://sidorares.github.io/node-mysql2/docs/documentation/promise-wrapper), e os parâmetros seguem sua [documentação de prepared statements](https://sidorares.github.io/node-mysql2/docs/documentation/prepared-statements).

## Exclusões e limites

Ao excluir Material, Ferragem, Alca ou Ziper, CRUD reutiliza os scripts de cascata em `model/queries`, incluindo referências indiretas. A implementação remove os comentários desses scripts locais e envia seus comandos separadamente; esses arquivos devem continuar sem procedimentos, delimitadores especiais ou literais que contenham ponto e vírgula.

Excluir Bolsa, Carteira ou Mochila remove primeiro suas linhas nas tabelas intermediárias e depois o produto. Excluir Cinto remove apenas o cinto. Isso preserva os modelos de componentes usados por outros produtos.

CRUD.delete gerencia sua própria transação e faz rollback se uma etapa falhar antes do commit. Execute as operações em sequência na conexão, sem outra transação aberta. MySQL coordena esse uso com uma fila por instância: cada operação inteira termina antes de começar a próxima. Exclusões de componentes precisam da permissão para criar tabelas temporárias; após uma falha, tabelas temporárias podem permanecer na sessão e são recriadas na próxima tentativa.

Este CRUD cobre as tabelas principais. A associação de componentes nas tabelas intermediárias fica fora desta etapa. Em particular, criar uma mochila ainda precisa ser seguido pelo cadastro de seus zíperes para cumprir a regra de pelo menos um zíper por mochila.

## Verificação

Execute `node --test model/entity/tests/entities.test.js` na raiz do projeto. Os testes usam conexões simuladas e conferem contratos, parâmetros, validação, conversão, conflitos e rollback. Não substituem um teste de integração com um servidor MySQL.

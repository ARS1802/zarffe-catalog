# API local e fetchers

[Início](../README.md) · [Desenvolvimento local](desenvolvimento.md) · [Organização do projeto](arquitetura.md)

A API começa em `controller/index.js`, usa o singleton de `MySQL.js` e atende as oito entidades em `routes/`. O setup carrega a configuração, importa o singleton para abrir a conexão e prepara os schemas antes de a API começar a escutar. O serviço MySQL deve estar iniciado pelo usuário.

## Iniciar

Na raiz do projeto, preencha o `.env` com as credenciais do MySQL e a configuração da API:

```dotenv
MYSQL_ROOT_PASSWORD='sua_senha_do_mysql'
MYSQL_PORT=3306
API_PORT=3000
API_KEY='sua_chave_local'
VITE_PORT=5173
```

`API_PORT` e `API_KEY` são obrigatórios. `VITE_PORT` usa 5173 quando não informado. As portas devem ser diferentes. O arquivo é lido da raiz do projeto; variáveis já definidas no ambiente têm prioridade.

Em um terminal na raiz, inicie a API:

```bash
node controller/index.js
```

Em outro terminal na raiz, inicie a View com a configuração que fornece os valores aos fetchers:

```bash
npm run dev
```

O script `dev` entra em `view/` e carrega automaticamente `view/vite.config.js`, a única configuração do Vite no projeto. Ela mantém o plugin React, fixa a porta com `strictPort` e fornece `API_PORT` e `API_KEY` a `import.meta.env`. Não envia as credenciais do MySQL ao navegador. O mecanismo segue a [configuração de variáveis do Vite](https://vite.dev/guide/env-and-mode). Reinicie os dois processos depois de mudar o `.env`.

A View pode ser aberta em `http://127.0.0.1:5173` com os valores do exemplo. A API atende somente em `127.0.0.1`, impedindo conexões diretas de outros dispositivos. As rotas de dados exigem `Origin` igual a `http://localhost:VITE_PORT` ou `http://127.0.0.1:VITE_PORT` e o header `X-API-Key` com o valor de `API_KEY`.

O navegador envia `Origin` e os fetchers enviam a chave. A pré-verificação CORS (`OPTIONS`) não carrega o valor da chave e é respondida antes da autenticação; ela não executa operações de dados. Uma futura rota que não acesse os dados pode ser registrada antes do grupo protegido em `index.js`.

A chave usada pela View fica visível no navegador. A restrição a outros dispositivos vem do endereço de escuta local; CORS e o header não substituem essa restrição. A [documentação de CORS do Express](https://expressjs.com/en/resources/middleware/cors.html) explica o papel desses headers.

## Rotas e respostas

Os caminhos são `/material`, `/alca`, `/ferragem`, `/ziper`, `/carteira`, `/bolsa`, `/mochila` e `/cinto`. Todos seguem o mesmo contrato, exemplificado com Bolsa:

| Requisição | Sucesso | Resultado |
| --- | --- | --- |
| `GET /bolsa?limit=10` | 200 | Array de até dez registros, ordenados por ID. |
| `GET /bolsa/:id` | 200 | Objeto com a bolsa desse ID. |
| `POST /bolsa` | 201 | Objeto criado, incluindo o ID gerado. |
| `PUT /bolsa/:id` | 201 | Objeto atualizado. |
| `DELETE /bolsa/:id` | 200 | `{ "id": 1, "excluido": true }`. |

A operação de atualização usa o método HTTP `PUT`, com body JSON e ID na URL, conforme a [semântica de PUT](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Methods/PUT). O status 201 na atualização segue o contrato solicitado para este projeto.

`limit` vai na query string, pois o fetch do navegador não envia body em GET. Quando omitido, vale 50; zero retorna uma lista vazia. Aceita inteiros de 0 a 2147483647. O ID deve ser um inteiro de 1 a 2147483647.

Os bodies de POST e PUT devem conter um objeto JSON com os campos da entidade, diretamente na raiz, e `Content-Type: application/json`. Não envie `id` no body. PUT exige todos os campos obrigatórios; campos opcionais omitidos ficam `null`, substituindo os valores anteriores.

| Entidade | Campos obrigatórios em POST e PUT | Opcionais |
| --- | --- | --- |
| Material | `cor`, `descricao` | — |
| Alca | `material_id`, `tipo`, `comprimento` | `ferragem_id` |
| Ferragem | `banho` | `nome` (até 255 caracteres), `metal` |
| Ziper | `ferragem_id`, `comprimento` | — |
| Carteira | `nome`, `material_id` | `ziper_id`, `dimensoes`, `genero` |
| Bolsa | `nome`, `material_id`, `tamanho`, `genero` | `alca_id`, `ferragem_id`, `ziper_id`, `dimensoes` |
| Mochila | `nome`, `material_id`, `ziper_id`, `tamanho`, `notebookSleeve` | `ferragem_id`, `dimensoes` |
| Cinto | `nome`, `material_id`, `alca_id`, `ferragem_id`, `tamanho`, `genero` | `dimensoes` |

As validações e os formatos são os definidos em `model/entity`. IDs e comprimentos são números, não strings. `notebookSleeve` aceita booleanos ou 0/1 e volta no JSON como 0/1. Tamanho aceita `PP`, `P`, `M`, `G` e `GG`; gênero aceita `feminino`, `masculino` e `unissex`.

| Status de erro | Situação |
| --- | --- |
| 400 | JSON malformado. |
| 401 | Chave ausente ou incorreta. |
| 403 | Origem ausente ou não autorizada. |
| 404 | Registro ou rota inexistente; body `{ "erro": "Not Found" }`. |
| 422 | Campos obrigatórios ausentes, tipos inválidos, campos desconhecidos, ID ou limite inválido. |
| 409 | Conflito de dados, como referência inexistente ou restrição do banco. |
| 503 | Conexão indisponível ou operação sem resposta em 180 segundos. |
| 500 | Falha interna não prevista. |

Os erros retornam `{ "erro": "mensagem" }` e, nos conflitos, também `codigo`. As funções assíncronas das rotas deixam os erros chegarem ao middleware central, como descrito no [tratamento de erros do Express](https://expressjs.com/en/guide/error-handling.html).

## Usar os fetchers na View

Cada entidade tem uma pasta em `controller/fetchers`, com arquivos separados para cada operação:

| Arquivo em `fetchers/bolsa/` | Função |
| --- | --- |
| `get.js` | `getBolsa(limit = 50)` |
| `getById.js` | `getBolsaPorId(id)` |
| `post.js` | `postBolsa(dados)` |
| `put.js` | `putBolsa(id, dados)` |
| `delete.js` | `deleteBolsa(id)` |

Para as outras entidades, troque `Bolsa` por `Material`, `Alca`, `Ferragem`, `Ziper`, `Carteira`, `Mochila` ou `Cinto`. O arquivo `Fetcher.js` concentra a URL, os headers, a serialização e o tratamento do status HTTP.

Exemplo de imports em `view/src/App.jsx`:

```js
import { getBolsa } from '../../controller/fetchers/bolsa/get.js';
import { getBolsaPorId } from '../../controller/fetchers/bolsa/getById.js';
import { postBolsa } from '../../controller/fetchers/bolsa/post.js';

const bolsas = await getBolsa(10);
const bolsa = await getBolsaPorId(1);

// O material de ID 1 deve existir.
const novaBolsa = await postBolsa({
  nome: 'Lua',
  material_id: 1,
  tamanho: 'M',
  genero: 'feminino',
});
```

Em componentes React, faça essas chamadas em eventos ou efeitos, não durante a renderização. Os fetchers devolvem objetos e arrays de JSON. No servidor, as rotas usam `fromRegistro()` e `toJSON()` das entidades; os fetchers não importam Model, que depende de módulos exclusivos do Node.

Quando a API retorna erro, o fetcher lança um `Error` com `message`, `status` e, se informado pela API, `codigo`. Falhas de rede são propagadas pelo próprio fetch. As requisições não são repetidas automaticamente.

## Organização e limites atuais

`routes/index.js` registra as oito rotas e aplica os middlewares de acesso. Cada arquivo de entidade associa seus métodos explícitos do singleton ao fluxo comum de `routes/operacoes.js`. Esse arquivo declara os cinco handlers, mantendo validação, conversão e respostas iguais em todas as rotas. `controller/index.js` fica responsável por montar e iniciar o Express.

Todas as operações de dados usam os métodos CRUD de MySQL. Não existe rota para executar SQL livre. Como o CRUD atual só oferece leitura de listas, GET por ID lê os registros e localiza o correspondente em JavaScript. Uma consulta filtrada deverá substituir essa leitura quando Model oferecer essa operação.

O prazo de três minutos inclui a espera na fila da conexão e limita a resposta HTTP. Ele não cancela uma operação já enfileirada ou em execução: uma gravação pode terminar depois de o cliente receber 503. Consulte o estado antes de repetir uma gravação cujo resultado ficou incerto.

A API preserva as exclusões em cascata do CRUD. Os IDs dos componentes são aceitos em POST e PUT e devolvidos em GET, inclusive nas listagens. IDs opcionais podem ser null; Mochila exige ziper_id e não aceita alca_id. GET por ID consulta somente o registro solicitado. O modal usa os fetchers de material, alça, ferragem e zíper para mostrar os componentes cujos IDs estão preenchidos.

Nenhum teste foi criado ou executado nesta etapa, conforme solicitado.

# Desenvolvimento local

[Início](../README.md) · Anterior: [Banco de dados](banco-de-dados.md)

A interface tem Home, coleções de produtos, modal de detalhes e Contato. A View já consulta os fetchers do Controller. Sem a API e o MySQL disponíveis, a interface e os contatos continuam acessíveis, mas as coleções mostram a falha de carregamento e permitem tentar novamente.

## Abrir a interface

Com Node.js e npm instalados, execute na raiz do repositório:

```bash
npm install
npm run dev
```

Abra o endereço mostrado pelo Vite no terminal. A Home apresenta a Zarffe e consulta até 15 modelos por coleção. Para encerrar o servidor de desenvolvimento, use `Ctrl+C`.

O comando `dev` está definido no [package.json](../package.json) e inicia apenas a View. Para iniciar a API e configurar a View para usar os fetchers, siga o guia de [API local e fetchers](api.md#iniciar).

### Telas e componentes

- `#/`: Home, com apresentação e carrosséis de bolsas, mochilas, cintos e carteiras.
- `#/produtos/bolsa` (ou `mochila`, `cinto`, `carteira`): grade de quatro colunas em telas grandes, duas em tablets e uma em celulares pequenos. Carrega 24 produtos e aumenta o limite em 16 a cada clique em “Mostrar mais”.
- Ao clicar num card, o modal consulta os componentes cujos IDs aparecem no produto. Pode ser fechado pelo X ou por Escape. O foco fica dentro dele e volta ao card quando fecha.
- `#/contato`: contatos estáticos, sem consultas ao backend. Os dados fornecidos pela loja ficam em `view/src/screen/Contato.jsx`.

O título de cada carrossel abre sua coleção. Home e Contato ficam disponíveis na navegação. As notificações persistem entre telas, na ordem de chegada, e só saem quando o usuário clica no X de cada uma.

As imagens `.jpeg` de `view/src/assets` são ilustrativas. Não são registros inventados: sem produtos retornados pela API, a coleção fica vazia. O gênero aparece como “Gênero não informado” quando o registro não traz esse campo.

A API só aceita `limit`, então “Mostrar mais” pede novamente a lista completa com um limite maior (24, 40, 56…). A View substitui a lista para evitar cards duplicados. A API retorna os IDs explícitos dos componentes. O modal consulta cada ID preenchido e mostra seus detalhes; componentes opcionais com null não geram consultas nem seções. Veja o [ADR 28](adr/0028-referenciar-componentes-diretamente-nos-produtos.md).

### Verificar a View

```bash
npm run build
npm run lint:view
npm run test:view
```

O build fica em `view/dist`. Os testes de componentes usam Node, React e o carregador do Vite já instalados, sem acessar o MySQL. Para conferir a integração real, inicie a API e navegue pelo catálogo com produtos cadastrados. Em desenvolvimento, o StrictMode do React pode executar as consultas iniciais duas vezes; respostas de efeitos encerrados não alteram a tela nem duplicam notificações.

## Configuração da conexão com o banco

O projeto usa um MySQL local já instalado, configurado e em execução. A aplicação não administra esse serviço, conforme o [ADR 12](adr/0012-usar-servidor-mysql-existente-e-abandonar-provisionamento-automatico.md).

Para preparar o servidor, siga o guia da sua shell: [Bash no Ubuntu](setup/bash.md) ou [PowerShell no Windows](setup/powershell.md). Eles mostram como verificar a instalação, iniciar o servidor e configurar a senha antes de preencher o `.env`.

Para configurar a conexão, copie [.env.example](../.env.example) para `.env` na raiz, caso esse arquivo ainda não exista, e preencha os valores do seu servidor:

```dotenv
MYSQL_ROOT_PASSWORD='sua_senha_definitiva'
MYSQL_PORT=3306
```

Use a senha já configurada para o usuário `root` e a porta real do MySQL. O `.env` apenas informa esses valores à conexão: não muda a senha nem a porta do servidor. Esse arquivo é ignorado pelo Git; mantenha as credenciais fora do código da interface.

A classe `controller/MySQL.js` carrega essas variáveis do `.env` da raiz do projeto, mesmo quando o Node é iniciado em outra pasta. Variáveis já definidas no ambiente têm prioridade. As variáveis `API_PORT`, `API_KEY` e `VITE_PORT` são explicadas no guia de [API local e fetchers](api.md#iniciar).

A versão necessária do MySQL, a ordem dos arquivos SQL e os limites da criação estão no guia de [Banco de dados](banco-de-dados.md#ordem-de-criação).

## Usar a classe MySQL

A API importa `controller/setup.js`, que aguarda a conexão do singleton MySQL e executa `setupDatabaseSchema()`. Depois dos schemas, executa a carga fictícia somente com `MYSQL_MOCK_DATA=1`. Basta preparar o servidor e o `.env`; a conta precisa ter permissão para criar o banco e as tabelas e, com mock ativo, ampliar as colunas de nome. Fora dessa ampliação, o setup não migra tabelas existentes. Uma falha durante o preparo interrompe a inicialização e fecha a conexão.

Exemplo de um arquivo JavaScript na raiz do projeto. O encerramento no `finally` é adequado para este script isolado; na API, a conexão compartilhada deve ser encerrada ao desligar a aplicação, não ao terminar cada requisição:

```js
import banco from './controller/MySQL.js';

try {
    console.log(await banco.pingConexao());
    const materiais = await banco.lerMateriais();
    const [registros] = await banco.query('SELECT COUNT(*) AS total FROM zarffe_catalog.material');
    console.log(materiais, registros);
} finally {
    await banco.encerrarConexao();
}
```

`criarConexao()` usa `createConnection()` de `mysql2/promise`, com usuário `root` e host `127.0.0.1`, sem exigir um banco já criado. Reutiliza a conexão aberta na mesma instância. `encerrarConexao()` espera as operações anteriores e fecha a conexão; se já estiver fechada, não faz nada. Depois, é possível chamar `criarConexao()` novamente. Ambos resolvem sem valor de retorno.

`pingConexao()` retorna `true` quando o servidor responde e lança o erro se falhar. `getPassword()` devolve a senha e `getPort()` devolve a porta como número. Senha ausente ou vazia e porta fora do intervalo de 1 a 65535 geram erros antes da conexão.

`query(sql, valores)` delega ao `query()` da conexão e `execute(sql, valores)` delega ao `execute()`, ambos devolvendo `[resultado, campos]`. `query()` atende comandos de sessão e transação, enquanto `execute()` usa prepared statements para consultas de dados. Cada chamada envia uma instrução; erros do servidor chegam ao chamador. Para tabelas, informe o banco no SQL (por exemplo, `zarffe_catalog.material`) ou selecione-o com `query('USE zarffe_catalog')`. O retorno segue o [wrapper de promises do mysql2](https://sidorares.github.io/node-mysql2/docs/documentation/promise-wrapper).

Os métodos abaixo delegam para `CRUD` e preservam seus [retornos e validações](entidades.md#crud-e-conversão):

| Entidade | Criar | Ler | Atualizar | Deletar |
| --- | --- | --- | --- | --- |
| Material | `criarMaterial` | `lerMateriais` | `atualizarMaterial` | `deletarMaterial` |
| Ferragem | `criarFerragem` | `lerFerragens` | `atualizarFerragem` | `deletarFerragem` |
| Alça | `criarAlca` | `lerAlcas` | `atualizarAlca` | `deletarAlca` |
| Zíper | `criarZiper` | `lerZiperes` | `atualizarZiper` | `deletarZiper` |
| Bolsa | `criarBolsa` | `lerBolsas` | `atualizarBolsa` | `deletarBolsa` |
| Carteira | `criarCarteira` | `lerCarteiras` | `atualizarCarteira` | `deletarCarteira` |
| Cinto | `criarCinto` | `lerCintos` | `atualizarCinto` | `deletarCinto` |
| Mochila | `criarMochila` | `lerMochilas` | `atualizarMochila` | `deletarMochila` |

Criar recebe `(dados)`, ler recebe `(colunas, limite)`, atualizar recebe `(id, dados)` e deletar recebe `(id)`. Sem argumentos, a leitura traz todas as colunas e registros. Por exemplo, `await banco.lerBolsas(['id', 'nome'], 10)` traz até dez bolsas. Os métodos `lerBolsaPorId(id)`, `lerMochilaPorId(id)` e equivalentes consultam diretamente um registro. Os IDs dos componentes fazem parte dos produtos no CRUD. Tamanho e Genero são categorias, sem tabela própria.

O módulo exporta um único objeto compartilhado pelas importações no mesmo processo. Seu construtor chama `criarConexao()`, e a importação aguarda a promessa `pronta`, que inclui a abertura da conexão, antes de entregar o objeto. O preparo dos schemas e a carga opcional ficam no setup importado pela API. Se a conexão inicial falhar, a importação falha com o erro original; corrija a configuração e reinicie o processo. A classe não é exportada. O objeto mantém uma conexão e executa suas operações em sequência, inclusive quando recebe chamadas simultâneas. Assim, uma consulta não entra no meio da transação de uma exclusão. Uma falha é repassada ao chamador e não bloqueia a fila. Se a conexão cair, abra outra com `criarConexao()`; não há repetição automática de operações. Não mantenha transações abertas entre chamadas de `query()` enquanto outras operações usam a mesma instância.

Use `npm run test:model`, `npm run test:mock` e `npm run test:integration` para verificar os contratos, a carga e as operações reais em um banco de teste separado.

## Dados fictícios para o experimento

Defina `MYSQL_MOCK_DATA=1` no `.env` e inicie a API com `npm start`. Ao final de `controller/setup.js`, depois da conexão e dos schemas, serão acrescentados **10 milhões de registros em cada uma** das tabelas `bolsa`, `carteira`, `cinto` e `mochila`: 40 milhões de produtos, além dos componentes. Com `0`, variável ausente ou qualquer valor diferente da string `1`, o fluxo padrão continua sem ler os arquivos mock ou inserir dados fictícios.

`mock/compose.js` lê os textos separados por vírgulas ou quebras de linha, ignora espaços externos e entradas vazias e sorteia combinações. Os arquivos de nomes dos produtos ficam em `mock/nomenclatura/`. Cada nome segue a ordem **nome do produto + ocasião + estilo**, separados por espaços; nomes repetidos são permitidos. Arquivos vazios e textos ou combinações que ultrapassem os limites das colunas interrompem a carga antes das inserções.

A carga cria um material por descrição, uma ferragem por nome, uma alça por tipo e um zíper por ferragem nova. Cores, metais, banhos, comprimentos e referências são sorteados. Os produtos usam esses novos componentes. Cada bolsa recebe alca_id, ferragem_id e ziper_id; cada carteira recebe ziper_id; cada mochila recebe ferragem_id e ziper_id, sem alca_id. O cinto recebe alça e ferragem nas próprias colunas.

A inserção usa lotes de até 1.000 produtos, mantendo só o lote atual em memória. Cada lote é confirmado em uma transação; as referências aos componentes são colunas do próprio produto. O terminal informa o avanço a cada milhão e ao terminar cada tabela. A API só começa a atender depois de concluir a carga, que pode consumir bastante tempo e espaço em disco.

**Cada inicialização com `MYSQL_MOCK_DATA=1` acrescenta uma nova carga completa.** Não há limpeza nem retomada automática: se houver falha, o lote atual é desfeito, mas os lotes anteriores e os componentes já confirmados permanecem. Depois da carga, volte a opção para `0` para iniciar normalmente.

O nome dos produtos aceita até 200 caracteres nas entidades e nos schemas. Com mock ativo, o setup amplia automaticamente colunas menores que 200 nas tabelas existentes. Sem mock, essa atualização pode ser feita com [ampliar_nome_produtos.sql](../model/migrations/ampliar_nome_produtos.sql). Com mock ativo, o setup também adiciona `ferragem.nome` quando ausente, mantendo os registros existentes com nome nulo. Outras diferenças de schema não são corrigidas automaticamente.

Para verificar a composição e a carga com conexão simulada, sem inserir milhões de registros:

```bash
npm run test:mock
```

Para atualizar um banco do modelo antigo, siga a [recriação dos produtos](banco-de-dados.md#trocar-o-modelo-antigo-pelos-ids-explícitos) antes de iniciar a API. Essa etapa apaga os produtos antigos e não é repetida pelo setup.

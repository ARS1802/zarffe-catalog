# 18. Gerenciar conexao e acesso ao CRUD em controller MySQL

Data: 2026-12-01

## Status

Aceito. Ajusta a responsabilidade de conexão prevista para Model no ADR 2 e concretiza o gerenciamento antes chamado de Database nos ADRs 14 e 16. Mantém a administração do servidor fora da aplicação, conforme o ADR 12.

## Contexto

O usuário já prepara o servidor e informa a porta e a senha no `.env`. Falta uma classe para abrir a conexão e servir de intermediária entre as futuras rotas da API e o CRUD existente. O cliente pediu essa classe em `controller/MySQL.js`, com métodos separados por entidade e acesso direto a SQL.

## Decisão

Criar MySQL no Controller. Usar `mysql2/promise.createConnection()` para conectar como `root` em `127.0.0.1`, lendo `MYSQL_ROOT_PASSWORD` e `MYSQL_PORT` com dotenv. Conectar ao servidor sem exigir um banco já criado. Antes de cada operação CRUD, selecionar `zarffe_catalog`, que deve ser preparado com os arquivos SQL já existentes. Não criar nem migrar tabelas nesta etapa.

Oferecer criarConexao, encerrarConexao, pingConexao, getPassword, getPort e query. Cada uma das oito entidades ganha métodos explícitos para criar, ler, atualizar e deletar, delegando para CRUD. Model continua responsável pelo SQL do CRUD, pelas validações e pelas entidades; as futuras rotas usarão MySQL.

query recebe uma string e a passa sem filtros para execute. O servidor decide se a instrução é válida, e o retorno mantém resultado e metadados do mysql2. Não dividir instruções nem restringir comandos SQL.

Manter uma conexão por instância e uma fila de operações completas. A exclusão do CRUD usa vários comandos na mesma transação; a fila evita que outra chamada entre no meio. Erros chegam ao chamador e não travam as próximas operações. Abrir uma conexão já aberta ou encerrar uma já fechada não repete a ação. Uma conexão perdida exige nova abertura explícita, sem repetir gravações automaticamente.

## Consequências

As rotas poderão usar, por exemplo, criarMaterial(dados) sem conhecer a classe da entidade nem receber uma conexão. Os retornos e as regras do CRUD permanecem iguais. A leitura aceita colunas e limite opcionais.

O `.env` fica só no backend. A API, os fetchers e a interface ainda não são integrados nesta etapa. A aplicação não instala, inicia ou encerra o serviço MySQL; encerrarConexao fecha apenas sua conexão.

A fila pertence à instância, não a todas as conexões do servidor. Transações abertas manualmente entre chamadas de query ainda exigem uso exclusivo dessa instância até terminar. As tabelas intermediárias continuam sem métodos próprios porque o CRUD atual cobre apenas as oito entidades principais.

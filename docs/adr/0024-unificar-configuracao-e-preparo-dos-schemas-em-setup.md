# 24. Unificar configuracao e preparo dos schemas em setup

Data: 2026-12-01

## Status

Aceito. Atualiza a localização das funcionalidades descritas nos ADRs 20, 21 e 23.

## Contexto

O cliente pediu para juntar controller/config.js e controller/setupSchemas.js em um único arquivo, mantendo a configuração e a preparação do banco no mesmo lugar.

## Decisão

Criar controller/setup.js com a leitura do .env, a validação das portas e da chave da API e a função setupDatabaseSchema. Preservar as exportações portaAPI, portaView, chaveAPI e setupDatabaseSchema.

Atualizar os imports da API, do middleware de acesso, de MySQL e da configuração do Vite. Remover os dois arquivos antigos e a leitura duplicada do .env em MySQL.

## Consequências

Os consumidores passam a importar setup.js. A leitura e a validação do ambiente acontecem na importação; os scripts SQL só são executados quando MySQL chama setupDatabaseSchema, depois de conectar. Importar a configuração pelo Vite não abre conexão nem prepara o banco.

A ordem dos scripts, as validações e o tratamento dos erros permanecem iguais. Não foram criados nem executados testes, conforme solicitado pelo cliente.

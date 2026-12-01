# 20. Preparar schemas com funcao explicita no Controller

Data: 2026-12-01

## Status

Aceito.

## Contexto

O cliente pediu controller/setupSchemas.js para preparar o banco usando uma conexão recebida. Os scripts têm dependências entre tabelas e não podem ser executados em ordem alfabética.

## Decisão

Exportar setupDatabaseSchema(conexao), com uma lista explícita dos 15 arquivos na ordem das dependências. Separar a leitura dos arquivos da execução e resolver os caminhos a partir do próprio módulo.

Ler todos os arquivos antes de iniciar. Enviar cada comando isoladamente por CRUD.executar(), reaproveitando a adaptação para promises e a impressão de erros com console.log(). Interromper ao primeiro erro, preservando a falha para o chamador.

## Consequências

O chamador decide quando preparar o banco. A função não abre nem encerra a conexão e não modifica a inicialização do singleton MySQL.

A separação de comandos atende os schemas simples atuais, sem ser um parser SQL completo. A criação não é uma migração e não tem rollback global: uma falha pode deixar parte da estrutura criada. Os testes usam os arquivos reais com conexão simulada.

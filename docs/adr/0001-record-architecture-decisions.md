# 1. Registrar decisões de arquitetura

Data: 2026-11-27

## Status

Aceito.

## Contexto

Precisamos guardar as escolhas que definem como o catálogo é organizado e por que elas foram feitas. Assim, quem chegar depois consegue entender o projeto sem depender de uma conversa antiga.

## Decisão

Vamos usar registros de decisão de arquitetura (ADRs) em `docs/adr`, criados com o CLI `adr`, conforme o `AGENTS.md`. Cada registro explica o contexto, a decisão e suas consequências em português simples.

Para registrar uma nova decisão, rode `adr new Titulo da decisao` na raiz do projeto e preencha o arquivo gerado. Os registros entram no Git junto com o projeto.

## Consequências

As decisões ficam fáceis de consultar e revisar. Quando uma decisão mudar, será necessário criar outro registro explicando a mudança e relacionando a decisão anterior.

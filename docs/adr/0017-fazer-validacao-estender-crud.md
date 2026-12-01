# 17. Fazer Validacao estender CRUD

Data: 2026-12-01

## Status

Aceito. Altera apenas a organização de Validacao descrita no ADR 16.

## Contexto

O cliente pediu que model/entity/Validacao.js seja uma subclasse de CRUD.

## Decisão

Validacao usa extends CRUD, mantendo suas checagens estáticas. Após o ajuste solicitado pelo cliente, fica definida apenas dentro de model/CRUD.js, depois da classe base, sem exportação. O arquivo model/entity/Validacao.js foi removido. As entidades acessam as checagens básicas pelos métodos validarInteiro e validarTexto de CRUD; somente esse módulo utiliza a classe Validacao diretamente. Não são necessários imports dinâmicos.

## Consequências

As oito entidades continuam sem herança e sem conexão. Não mudam as regras de validação, consultas ou transações. A herança e os comportamentos existentes são cobertos pelos testes.

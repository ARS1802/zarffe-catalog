# 16. Separar persistencia CRUD das entidades

Data: 2026-12-01

## Status

Aceito, com a herança de Validacao ajustada pelo [ADR 17](0017-fazer-validacao-estender-crud.md). Substitui o ADR 15 e altera a localização do CRUD descrita no ADR 14.

## Contexto

O cliente quer que as entidades representem registros, sem responsabilidade de consultar o MySQL. A classe base Entity misturava essas responsabilidades.

## Decisão

Remover model/entity/Entity.js e mover a persistência para model/CRUD.js. Seus métodos estáticos recebem a classe da entidade, a conexão e os dados da operação. CRUD mantém execute(), parâmetros, checagem de referências, exclusões, transações e console.log() dos erros.

As oito entidades ficam sem herança e sem conexão. Seus construtores recebem apenas o registro. Preservar atributos, toRegistro, fromRegistro, toJSON e validarTipos. Validacao passa a ser uma classe independente. Tamanho e Genero são importados diretamente pelas entidades que os utilizam.

## Consequências

A chamada Bolsa.create(conexao, dados) passa a ser CRUD.create(Bolsa, conexao, dados). Uma instância de Bolsa pode ser construída e convertida sem banco. Database ainda ficará responsável por abrir e gerenciar a conexão; CRUD não a fecha.

Não mudam os schemas nem as regras de exclusão. Os testes de comportamento foram adaptados e a documentação mostra o contrato atualizado.

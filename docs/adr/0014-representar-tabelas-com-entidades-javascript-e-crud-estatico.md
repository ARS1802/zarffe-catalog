# 14. Representar tabelas com entidades JavaScript e CRUD estatico

Data: 2026-12-01

## Status

Aceito, com a organização dos métodos alterada pelo [ADR 15](0015-centralizar-entidades-e-validacao-na-classe-entity.md).

## Contexto

Já temos schemas e consultas SQL. O cliente pediu classes legíveis que representem cada tabela principal, convertam registros e façam CRUD. A conexão continuará sendo responsabilidade da futura Database, que ainda não será implementada.

## Decisão

Criar oito classes em model/entity com os atributos das colunas. Seus construtores recebem a conexão e um registro opcional. Os métodos estáticos create, read, update e delete recebem explicitamente a conexão, pois métodos estáticos não usam os dados de uma instância.

Usar funções compartilhadas em operacoes.js e validacao.js para evitar repetir a execução de SQL e as checagens básicas nas oito classes. Cada entidade declara suas colunas, tipos e referências. Não criar herança, interfaces ou dependências novas. Tamanho e Genero centralizam apenas as categorias.

Usar execute com valores parametrizados e uma lista de colunas permitidas. Checar tipos e referências em métodos separados. Reaproveitar os scripts existentes para exclusões de componentes em cascata, um comando por chamada, fazendo rollback em caso de falha. A exclusão de produtos remove seus vínculos e preserva os componentes.

As conversões fromRegistro, toRegistro e toJSON mantêm a conexão fora dos dados serializados. Update imprime e devolve conflitos como objeto; falhas operacionais continuam sendo lançadas.

## Consequências

Database poderá gerenciar as conexões e chamar as entidades sem duplicar o CRUD. O chamador deverá selecionar o banco e executar as operações em sequência na conexão, sem envolver delete em outra transação. As entidades nunca fecham a conexão.

A criação de vínculos entre produtos e componentes ainda não faz parte deste CRUD. A regra de zíper obrigatório na mochila continua dependendo desse cadastro complementar. Os testes com conexões simuladas verificam o comportamento JavaScript; a integração com MySQL ainda precisa de validação própria.

O contrato de uso está em [Entidades JavaScript](../entidades.md).

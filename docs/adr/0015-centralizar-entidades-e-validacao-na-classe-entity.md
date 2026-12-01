# 15. Centralizar entidades e validacao na classe Entity

Data: 2026-12-01

## Status

Substituído pelo [ADR 16](0016-separar-persistencia-crud-das-entidades.md). A decisão original altera a organização descrita no ADR 14, mantendo os contratos de CRUD.

## Contexto

O cliente pediu uma classe base para evitar vários imports por entidade e uma subclasse para reunir as validações. Também pediu nomes em português para os métodos que convertem registros.

## Decisão

Mover as funções de operacoes.js para métodos estáticos de Entity.js. Alca, Bolsa, Carteira, Cinto, Ferragem, Material, Mochila e Ziper estendem Entity e importam somente essa classe. Os métodos herdados usam this para identificar a entidade que recebeu a chamada.

Encapsular as funções de validacao.js na subclasse Validacao, definida no mesmo arquivo e disponibilizada em Entity.Validacao. Manter as duas classes no mesmo módulo evita uma dependência circular. Tamanho e Genero continuam como classes de categorias e são disponibilizadas por Entity para evitar imports adicionais nas entidades.

Usar fromRegistro e toRegistro. Preservar toJSON, pois esse nome é reconhecido por JSON.stringify. O construtor e o getter da conexão ficam na classe base; os atributos específicos continuam em cada entidade.

## Consequências

As entidades mantêm apenas seus dados e regras específicas, incluindo a escolha do tipo de exclusão. Não há mudanças no SQL, no ciclo de vida da conexão ou nas transações.

Chamadores devem usar fromRegistro e toRegistro. Os módulos operacoes.js e validacao.js foram removidos, pois seus métodos agora pertencem às classes. Validacao é usada apenas para suas checagens estáticas; não representa uma tabela.

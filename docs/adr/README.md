# Decisões de arquitetura

[Voltar ao início](../../README.md)

Um ADR é um registro de decisão de arquitetura: explica o problema, a escolha feita e suas consequências. Para conhecer o estado atual do código, comece pela [organização do projeto](../arquitetura.md). Os ADRs preservam o contexto da época em que foram escritos.

## Decisões em vigor

| Registro | Decisão |
| --- | --- |
| [ADR 1](0001-record-architecture-decisions.md) | Guardar as decisões de arquitetura em arquivos versionados. |
| [ADR 2](0002-adotar-arquitetura-mvc-para-o-catalogo.md) | Organizar o catálogo em Model, View e Controller. A implementação continua parcial. |
| [ADR 12](0012-usar-servidor-mysql-existente-e-abandonar-provisionamento-automatico.md) | Usar um MySQL existente, sem instalar ou controlar o servidor pela aplicação. |
| [ADR 13](0013-modelar-o-catalogo-com-tabelas-sql-e-relacoes-compartilhadas.md) | Modelar produtos e componentes compartilhados em tabelas SQL. |
| [ADR 14](0014-representar-tabelas-com-entidades-javascript-e-crud-estatico.md) | Representar as tabelas com entidades JavaScript, CRUD estático e conexão recebida de fora. |
| [ADR 15](0015-centralizar-entidades-e-validacao-na-classe-entity.md) | Histórico da classe Entity, substituído pelo ADR 16. |
| [ADR 16](0016-separar-persistencia-crud-das-entidades.md) | Separar consultas em CRUD e manter entidades sem conexão ou herança. |
| [ADR 17](0017-fazer-validacao-estender-crud.md) | Fazer Validacao estender CRUD, evitando ciclo de inicialização. |
| [ADR 18](0018-gerenciar-conexao-e-acesso-ao-crud-em-controller-mysql.md) | Gerenciar a conexão e delegar operações ao CRUD pela classe MySQL no Controller. |
| [ADR 19](0019-exportar-singleton-mysql-com-conexao-inicial.md) | Exportar um objeto MySQL único e aguardar sua conexão inicial. |
| [ADR 20](0020-preparar-schemas-com-funcao-explicita-no-controller.md) | Preparar os schemas por uma função explícita que recebe a conexão. |
| [ADR 21](0021-preparar-schemas-ao-iniciar-o-singleton-mysql.md) | Preparar os schemas após a conexão inicial do singleton. |
| [ADR 22](0022-encapsular-crud-em-api-express-local-com-fetchers.md) | Encapsular o CRUD em uma API Express local e padronizar seus fetchers. |
| [ADR 23](0023-centralizar-a-configuracao-do-vite-na-view.md) | Manter uma única configuração do Vite em view/vite.config.js. |
| [ADR 24](0024-unificar-configuracao-e-preparo-dos-schemas-em-setup.md) | Reunir configuração e preparo dos schemas em controller/setup.js. |
| [ADR 26](0026-integrar-telas-react-aos-fetchers-do-catalogo.md) | Integrar telas React aos fetchers, com navegação por hash, modal e paginação pelo limite disponível. |
| [ADR 28](0028-referenciar-componentes-diretamente-nos-produtos.md) | Usar IDs explícitos nos produtos, sem tabelas intermediárias. |
| [ADR 29](0029-criar-o-banco-diretamente-pelos-schemas-completos.md) | Criar a estrutura completa pelos schemas, sem migrations nem limpeza ao iniciar. |

## Histórico substituído

Os ADRs 3 a 11 registram tentativas de preparar e controlar o MySQL pela aplicação. Todos foram substituídos pelo ADR 12 e não orientam a configuração atual:

- [ADR 3 — Encapsular o servidor em uma classe](0003-encapsular-o-servidor-mysql-local-na-classe-server.md)
- [ADR 4 — Usar o diretório padrão do MySQL](0004-usar-o-diret-rio-padr-o-da-instala-o-do-mysql.md)
- [ADR 5 — Elevar o Node pelos scripts de boot](0005-elevar-o-node-pelos-scripts-de-boot-do-servidor.md)
- [ADR 6 — Validar root por TCP no boot](0006-validar-o-acesso-root-por-tcp-no-boot-do-mysql.md)
- [ADR 7 — Usar uma única instância com senha configurada](0007-usar-uma-unica-instancia-mysql-com-senha-ja-configurada.md)
- [ADR 8 — Criar instâncias isoladas](0008-inicializar-o-mysql-por-um-fluxo-deterministico-e-criar-instancias-isoladas.md)
- [ADR 9 — Delegar ao mysqld a criação do diretório de dados](0009-delegar-ao-mysqld-a-criacao-do-diretorio-de-dados.md)
- [ADR 10 — Transferir o ciclo do MySQL para scripts](0010-transferir-o-ciclo-do-mysql-para-bash-e-powershell.md)
- [ADR 11 — Executar a instância diretamente pelos scripts](0011-executar-instancia-mysql-local-diretamente-pelos-scripts-de-boot.md)

## Registrar uma nova decisão

Quando uma mudança afetar a arquitetura, use o CLI `adr` na raiz do projeto:

```bash
adr new Titulo da decisao
```

Preencha contexto, decisão e consequências em português simples, usando um título sem acentos para o nome do arquivo. Se a escolha substituir uma anterior, relacione os registros e atualize este índice. Uma decisão registrada pode ter implementação pendente; deixe isso explícito.

[ADR 27 — Gerar dados mock em lotes no setup](0027-gerar-dados-mock-em-lotes-no-setup.md).

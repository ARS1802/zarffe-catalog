# 28. Referenciar componentes diretamente nos produtos

Data: 2026-12-02

## Status

Aceito. Substitui a parte de tabelas intermediárias do ADR 13 e atualiza os ADRs 22, 26 e 27.

## Contexto

O cliente quer enxergar os IDs dos componentes na própria linha do produto, como já acontece com cinto. Isso afeta o cadastro, as consultas, as exclusões, os mocks e o modal. Os dados atuais são fictícios e podem ser descartados. O cliente confirmou que mochila continua sem alça.

## Decisão

Bolsa recebe alca_id, ferragem_id e ziper_id opcionais. Carteira recebe ziper_id opcional. Mochila recebe ferragem_id opcional e ziper_id obrigatório. Cinto mantém seus campos. Cada referência possui uma chave estrangeira; material_id continua obrigatório em todos os produtos. Um componente pode continuar sendo compartilhado, mas cada produto aponta para no máximo um modelo por campo.

Remover os seis schemas intermediários. Disponibilizar uma migração SQL explícita que apaga as tabelas de produtos e as associações antigas; o setup cria os novos schemas no início seguinte. A migração preserva os componentes e não é executada automaticamente ao iniciar a API.

Atualizar entidades, JSON e validação de referências. Manter os fetchers e o contrato de PUT completo. Consultas por ID usam WHERE id = ? em vez de carregar toda a tabela. O modal já usa os campos de ID para consultar os componentes, e passa a recebê-los nas listagens de produtos.

Gerar os mocks com IDs na própria linha, preservando 10 milhões por tabela, nomes de até 200 caracteres, lotes de 1.000 e MYSQL_MOCK_DATA=1. Não inserir vínculos separados.

Nas exclusões, manter a regra de remover os produtos que dependem direta ou indiretamente do componente excluído. Os scripts usam as novas colunas e dispensam tabelas temporárias. Comandos de transação usam query(); as consultas parametrizadas continuam com execute(). O MySQL local rejeitou START TRANSACTION pelo protocolo de prepared statements durante o teste de integração.

## Consequências

A API aceita e devolve os IDs explícitos, e o modal mostra os componentes preenchidos. Mochila sem ziper_id é recusada na API e no banco. Os campos opcionais aceitam null.

A migração descarta os produtos fictícios antigos, que podem ser gerados novamente. Uma inicialização normal não apaga produtos. A modelagem deixa de representar vários modelos diferentes do mesmo componente em um único produto.

A validação inclui contratos de entidades, geração em lotes, HTTP e MySQL em banco separado, exclusões diretas e indiretas, rollback, recriação dos schemas e conferência do modal no navegador.

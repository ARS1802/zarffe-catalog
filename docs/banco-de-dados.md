# Banco de dados

[Início](../README.md) · Anterior: [Organização do projeto](arquitetura.md) · Próxima leitura: [Desenvolvimento local](desenvolvimento.md)

A estrutura do banco `zarffe_catalog` está definida em [model/schemes](../model/schemes): um arquivo cria o banco e oito criam suas tabelas. O Controller executa esses schemas depois de abrir a conexão. A API devolve os IDs dos componentes, e o modal da View consulta seus detalhes pelos fetchers.

## Produtos e componentes

Um **material** descreve de que o produto é feito e sua cor. Uma **ferragem** descreve uma peça metálica e seu **banho**, a cor metálica da superfície. Alças e zíperes também têm cadastros próprios. Esses componentes representam modelos reutilizáveis em vários produtos.

| Cadastro | O que guarda | Arquivo |
| --- | --- | --- |
| Material | Cor e descrição obrigatórias. | [material.sql](../model/schemes/material.sql) |
| Ferragem | Banho obrigatório; nome (até 255 caracteres) e metal opcionais. | [ferragem.sql](../model/schemes/ferragem.sql) |
| Alça | Material, tipo e comprimento obrigatórios; ferragem opcional. | [alca.sql](../model/schemes/alca.sql) |
| Zíper | Ferragem e comprimento obrigatórios. | [ziper.sql](../model/schemes/ziper.sql) |

Todos os produtos têm um nome obrigatório, um material obrigatório e dimensões opcionais, escritas como texto, por exemplo `30 x 20 x 10 cm`.

Em `bolsa`, `mochila`, `cinto` e `carteira`, o campo `nome` usa `VARCHAR(200) NOT NULL`: aceita até 200 caracteres, não aceita `NULL` e permite nomes repetidos, inclusive dentro da mesma tabela.

| Produto | Características próprias | Componentes associados | Arquivo |
| --- | --- | --- | --- |
| Bolsa | Tamanho e gênero obrigatórios. | Uma alça, uma ferragem e um zíper opcionais, cada um em sua coluna de ID. | [bolsa.sql](../model/schemes/bolsa.sql) |
| Mochila | Tamanho e indicação de compartimento para notebook obrigatórios. | Uma ferragem opcional e exatamente um zíper obrigatório. Não possui vínculo com alças. | [mochila.sql](../model/schemes/mochila.sql) |
| Cinto | Tamanho e gênero obrigatórios. | Exatamente uma alça e uma ferragem. | [cinto.sql](../model/schemes/cinto.sql) |
| Carteira | Gênero opcional; não tem campo de tamanho. | Um zíper opcional. | [carteira.sql](../model/schemes/carteira.sql) |

Os tamanhos aceitos são `PP`, `P`, `M`, `G` e `GG`. Os gêneros aceitos são `feminino`, `masculino` e `unissex`. O campo `notebookSleeve` da mochila usa `0` para não e `1` para sim. Comprimentos de alças e zíperes são números inteiros positivos em centímetros.

## Como os vínculos funcionam

Cada cadastro tem um `id`, seu identificador único. Um campo como `material_id` aponta para um material já cadastrado. Essa ligação é uma **chave estrangeira**: o banco exige que o registro apontado exista.

Cada produto guarda diretamente seus componentes, como já acontecia com cinto. Não existem tabelas intermediárias:

| Produto | IDs de componentes além de `material_id` |
| --- | --- |
| Bolsa | `alca_id`, `ferragem_id`, `ziper_id`: opcionais. |
| Carteira | `ziper_id`: opcional. |
| Mochila | `ferragem_id`: opcional; `ziper_id`: obrigatório. Sem alça. |
| Cinto | `alca_id`, `ferragem_id`: obrigatórios. |

Um ID opcional pode ser `NULL`. Cada coluna aponta para no máximo um modelo de componente, que pode ser compartilhado entre vários produtos. As colunas não registram quantidade de peças.

## Limites que precisam ser respeitados

- **Toda mochila tem um zíper.** A entidade exige `ziper_id`, e o banco exige `NOT NULL` e uma chave estrangeira válida.
- **Exclusões não se propagam automaticamente pelo banco.** Os scripts do CRUD removem primeiro os produtos dependentes e depois os componentes.
- **Reexecutar os schemas não atualiza tabelas existentes.** A troca do modelo antigo requer a recriação descrita abaixo.

## Ordem de criação

Para criar a estrutura manualmente, use um servidor MySQL já configurado e uma conta com permissão para criar o banco e suas tabelas. A modelagem requer MySQL 8.0.16 ou posterior para aplicar as verificações `CHECK`, conforme o [ADR 13](adr/0013-modelar-o-catalogo-com-tabelas-sql-e-relacoes-compartilhadas.md).

Execute os arquivos de `model/schemes` nesta ordem, para que cada tabela referenciada já exista:

1. `banco.sql`.
2. `material.sql` e `ferragem.sql`.
3. `alca.sql` e `ziper.sql`.
4. `carteira.sql`, `bolsa.sql`, `mochila.sql` e `cinto.sql`.

Dentro de cada etapa, a ordem é livre. Cada arquivo de tabela contém `USE zarffe_catalog` para selecionar o banco. A criação usa InnoDB para as relações e `utf8mb4` para os textos.

O [ADR 28](adr/0028-referenciar-componentes-diretamente-nos-produtos.md) registra a substituição das tabelas intermediárias pelos IDs explícitos. Os componentes continuam compartilhados.

## Consultas básicas

Os arquivos em [model/queries](../model/queries) podem ser executados manualmente. A [classe CRUD](entidades.md) reaproveita os quatro arquivos de exclusão de componentes, executando um comando por vez. Consultas de dados usam `execute()`; comandos de transação usam `query()`.

| Operação | Arquivo |
| --- | --- |
| Listar todas as bolsas | [selecionar_bolsa.sql](../model/queries/selecionar_bolsa.sql) |
| Listar todos os cintos | [selecionar_cinto.sql](../model/queries/selecionar_cinto.sql) |
| Listar todas as carteiras | [selecionar_carteira.sql](../model/queries/selecionar_carteira.sql) |
| Listar todas as mochilas | [selecionar_mochila.sql](../model/queries/selecionar_mochila.sql) |
| Excluir um material e seus produtos | [deletar_material.sql](../model/queries/deletar_material.sql) |
| Excluir um zíper e seus produtos | [deletar_ziper.sql](../model/queries/deletar_ziper.sql) |
| Excluir uma alça e seus produtos | [deletar_alca.sql](../model/queries/deletar_alca.sql) |
| Excluir uma ferragem e seus produtos | [deletar_ferragem.sql](../model/queries/deletar_ferragem.sql) |

As seleções usam `SELECT *` e retornam as colunas da própria tabela de produto, incluindo `nome` e os IDs dos componentes, em ordem de ID. Os detalhes dos componentes continuam em suas tabelas.

Para excluir, troque `NULL` na linha `SET` do arquivo pelo ID desejado. Por exemplo, no arquivo de material, use `SET @material_id = 7;` para excluir o material 7. Com `NULL` ou um ID inexistente, nenhum registro é excluído.

Os usos indiretos também contam: excluir um material remove as alças feitas dele e os produtos que usam essas alças; excluir uma ferragem remove as alças e os zíperes que usam essa ferragem, além dos produtos relacionados. O produto inteiro é excluído mesmo que tenha outros componentes. Os demais modelos de componentes são preservados, assim como os produtos sem relação com o componente escolhido.

Os scripts bloqueiam os componentes com `FOR UPDATE`, removem os produtos pelas referências diretas e indiretas e depois removem os componentes. Não usam tabelas temporárias nem desativam as chaves estrangeiras.

Execute cada arquivo inteiro na mesma conexão e sem outra transação já aberta. Os comandos entre `START TRANSACTION` e `COMMIT` formam a operação de exclusão. Se qualquer comando falhar, interrompa a execução e execute `ROLLBACK` nessa conexão; não continue até o `COMMIT`. Configure o cliente para parar no primeiro erro, sem opções que forcem a continuação. Na classe CRUD, esse rollback já é feito pelo método delete() quando há falha durante a transação.

## Preparar os schemas pela conexão

`controller/setup.js` importa o singleton MySQL, aguarda a conexão e chama `setupDatabaseSchema()`, que lê os arquivos antes de executar seus comandos por `banco.query()`. A carga mock opcional vem depois. Se o preparo falhar, a conexão é fechada e a inicialização falha. Os caminhos são relativos ao módulo, sem depender da pasta onde Node foi iniciado.

O setup não apaga tabelas automaticamente. Comandos DDL já concluídos podem permanecer após uma falha; não existe rollback global da criação.

## Trocar o modelo antigo pelos IDs explícitos

A migração deste experimento descarta os produtos antigos e suas associações, preservando material, ferragem, alça e zíper. Pare a API e execute [recriar_produtos_com_ids.sql](../model/migrations/recriar_produtos_com_ids.sql) uma única vez. Exemplo no Bash, ajustando a porta ao seu `.env`:

```bash
mysql --host=127.0.0.1 --port=3306 --user=root --password < model/migrations/recriar_produtos_com_ids.sql
```

Depois inicie a API para criar as quatro tabelas de produtos no formato novo. Com `MYSQL_MOCK_DATA=1`, serão gerados novamente 10 milhões de produtos por tabela; com `0`, ficam vazias. O arquivo de migração não faz parte da inicialização normal.

## Verificar a integração

`npm run test:model` verifica as entidades e o contrato de IDs; `npm run test:mock` verifica composição e lotes sem acessar o banco. `npm run test:integration` usa as credenciais locais do `.env` para criar um banco separado chamado `zarffe_catalog_test_<PID>`, testa schemas, API, exclusões, rollback, carga pequena e migração, e remove esse banco ao terminar. Não executa os testes no catálogo real.

## Nome da ferragem

Ferragem possui `nome VARCHAR(255) NULL`, sem unicidade. A entidade e a API aceitam o nome como texto de até 255 caracteres; quando omitido ou enviado como null, fica null.

Para bancos novos, o campo já está em `model/schemes/ferragem.sql`. Para uma tabela existente que ainda não tenha essa coluna, execute uma única vez [adicionar_nome_ferragem.sql](../model/migrations/adicionar_nome_ferragem.sql). O script preserva os registros e deixa o nome deles inicialmente null. Ele não deve ser executado se a coluna já existir. Com mock ativo, o setup também adiciona essa coluna quando ausente.

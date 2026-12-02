# Banco de dados

[Início](../README.md) · Anterior: [Organização do projeto](arquitetura.md) · Próxima leitura: [Desenvolvimento local](desenvolvimento.md)

A estrutura do banco `zarffe_catalog` está definida em [model/schemes](../model/schemes): um arquivo cria o banco e outros 14 criam suas tabelas. Esses arquivos descrevem a modelagem e são executados automaticamente pelo singleton MySQL depois de abrir a conexão. A [classe CRUD](entidades.md) já opera sobre as entidades JavaScript com uma conexão fornecida pelo chamador, mas ainda não estão integradas à interface.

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
| Bolsa | Tamanho e gênero obrigatórios. | Nenhuma ou várias alças, ferragens e zíperes. | [bolsa.sql](../model/schemes/bolsa.sql) |
| Mochila | Tamanho e indicação de compartimento para notebook obrigatórios. | Nenhuma ou várias ferragens; deve ter pelo menos um zíper. Não possui vínculo com alças. | [mochila.sql](../model/schemes/mochila.sql) |
| Cinto | Tamanho e gênero obrigatórios. | Exatamente uma alça e uma ferragem. | [cinto.sql](../model/schemes/cinto.sql) |
| Carteira | Gênero opcional; não tem campo de tamanho. | Nenhum ou vários zíperes. | [carteira.sql](../model/schemes/carteira.sql) |

Os tamanhos aceitos são `PP`, `P`, `M`, `G` e `GG`. Os gêneros aceitos são `feminino`, `masculino` e `unissex`. O campo `notebookSleeve` da mochila usa `0` para não e `1` para sim. Comprimentos de alças e zíperes são números inteiros positivos em centímetros.

## Como os vínculos funcionam

Cada cadastro tem um `id`, seu identificador único. Um campo como `material_id` aponta para um material já cadastrado. Essa ligação é uma **chave estrangeira**: o banco exige que o registro apontado exista.

Quando um produto pode ter vários componentes, usamos uma **tabela intermediária**. Por exemplo, uma bolsa com dois modelos de zíper terá duas linhas em `bolsa_ziper`. Uma bolsa sem zíper não terá linhas nessa tabela.

| Vínculo | Tabela intermediária |
| --- | --- |
| Bolsa → alças | [bolsa_alca](../model/schemes/bolsa_alca.sql) |
| Bolsa → ferragens | [bolsa_ferragem](../model/schemes/bolsa_ferragem.sql) |
| Bolsa → zíperes | [bolsa_ziper](../model/schemes/bolsa_ziper.sql) |
| Mochila → ferragens | [mochila_ferragem](../model/schemes/mochila_ferragem.sql) |
| Mochila → zíperes | [mochila_ziper](../model/schemes/mochila_ziper.sql) |
| Carteira → zíperes | [carteira_ziper](../model/schemes/carteira_ziper.sql) |

O mesmo modelo de componente pode aparecer em vários produtos. Cada par de identificadores só pode aparecer uma vez na tabela intermediária; esses vínculos não registram quantidade de peças.

## Limites que precisam ser respeitados

- **Toda mochila deve ter pelo menos um zíper.** A aplicação ainda precisará validar isso, inclusive ao remover vínculos. As chaves estrangeiras de [mochila_ziper.sql](../model/schemes/mochila_ziper.sql) não garantem esse mínimo.
- **Exclusões não se propagam automaticamente.** Antes de excluir um registro referenciado, é preciso remover ou ajustar os vínculos que apontam para ele.
- **Reexecutar os arquivos não atualiza tabelas existentes.** `IF NOT EXISTS` evita recriar uma tabela, mas mudanças posteriores em sua estrutura precisarão de comandos como `ALTER TABLE`.

Se as tabelas já existirem sem `nome`, será necessário adicionar a coluna por uma alteração separada. Havendo produtos cadastrados, preencha seus nomes antes de aplicar `NOT NULL`. Os arquivos de criação não fazem essa migração.

## Ordem de criação

Para criar a estrutura manualmente, use um servidor MySQL já configurado e uma conta com permissão para criar o banco e suas tabelas. A modelagem requer MySQL 8.0.16 ou posterior para aplicar as verificações `CHECK`, conforme o [ADR 13](adr/0013-modelar-o-catalogo-com-tabelas-sql-e-relacoes-compartilhadas.md).

Execute os arquivos de `model/schemes` nesta ordem, para que cada tabela referenciada já exista:

1. `banco.sql`.
2. `material.sql` e `ferragem.sql`.
3. `alca.sql` e `ziper.sql`.
4. `carteira.sql`, `bolsa.sql`, `mochila.sql` e `cinto.sql`.
5. `bolsa_alca.sql`, `bolsa_ferragem.sql`, `bolsa_ziper.sql`, `mochila_ferragem.sql`, `mochila_ziper.sql` e `carteira_ziper.sql`.

Dentro de cada etapa, a ordem é livre. Cada arquivo de tabela contém `USE zarffe_catalog` para selecionar o banco. A criação usa InnoDB para as relações e `utf8mb4` para os textos.

O [ADR 13 — Modelagem do catálogo](adr/0013-modelar-o-catalogo-com-tabelas-sql-e-relacoes-compartilhadas.md) explica por que os componentes são compartilhados e por que foram criadas tabelas intermediárias.

## Consultas básicas

Os arquivos em [model/queries](../model/queries) podem ser executados manualmente. A [classe CRUD](entidades.md) reaproveita os quatro arquivos de exclusão de componentes, executando um comando por vez com execute().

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

As seleções usam `SELECT *` e retornam as colunas da própria tabela de produto, incluindo `nome`, em ordem de ID. Os detalhes dos componentes continuam em suas tabelas.

Para excluir, troque `NULL` na linha `SET` do arquivo pelo ID desejado. Por exemplo, no arquivo de material, use `SET @material_id = 7;` para excluir o material 7. Com `NULL` ou um ID inexistente, nenhum registro é excluído.

Os usos indiretos também contam: excluir um material remove as alças feitas dele e os produtos que usam essas alças; excluir uma ferragem remove as alças e os zíperes que usam essa ferragem, além dos produtos relacionados. O produto inteiro é excluído mesmo que tenha outros componentes. Os demais modelos de componentes são preservados, assim como os produtos sem relação com o componente escolhido.

As tabelas temporárias guardam quais produtos serão excluídos. Em seguida, o script remove seus vínculos, os próprios produtos e os componentes afetados. Isso respeita as chaves estrangeiras existentes sem alterar os schemes ou desativar suas verificações.

Execute cada arquivo inteiro na mesma conexão e sem outra transação já aberta. A conta precisa poder criar tabelas temporárias. Os comandos entre `START TRANSACTION` e `COMMIT` formam a operação de exclusão. Se qualquer comando falhar, interrompa a execução e execute `ROLLBACK` nessa conexão; não continue até o `COMMIT`. Configure o cliente para parar no primeiro erro, sem opções que forcem a continuação. Na classe CRUD, esse rollback já é feito pelo método delete() quando há falha durante a transação.

## Preparar os schemas pela conexão

A função exportada por [controller/setup.js](../controller/setup.js) lê os arquivos em model/schemes e executa os comandos na ordem acima. Ela recebe uma conexão mysql2 já aberta, tradicional ou com promises:

```js
import { setupDatabaseSchema } from '../controller/setup.js';

await setupDatabaseSchema(conexao);
```

A conexão deve estar aberta sem exigir um banco que ainda não existe. A função cria zarffe_catalog e executa os USE presentes nos scripts, deixando esse banco selecionado. Todos os arquivos são lidos antes de iniciar as consultas; os caminhos são relativos ao módulo, independentemente da pasta onde o Node foi iniciado.

Cada comando é enviado separadamente por execute(), sem habilitar multipleStatements. Os arquivos atuais usam comandos simples e comentários de linha; procedimentos, delimitadores especiais ou ponto e vírgula dentro de textos SQL exigirão adaptar a separação de comandos.

A função não abre nem fecha conexões. O construtor do singleton MySQL a chama depois da conexão e aguarda sua conclusão antes de disponibilizar o objeto. Se o preparo falhar, MySQL fecha a conexão e rejeita a inicialização. Execute-a sem outras operações concorrentes na mesma conexão e fora de uma transação. Erros do MySQL são impressos com console.log() e relançados, interrompendo o preparo. Comandos de criação já concluídos podem permanecer no banco: não há rollback global de DDL. Reexecutar os scripts não migra tabelas existentes, pois eles usam IF NOT EXISTS.

Verificação: `node --test controller/MySQL.test.js`. Os testes leem os schemas reais e simulam a conexão; não criam o banco no servidor.

## Nome da ferragem

Ferragem possui `nome VARCHAR(255) NULL`, sem unicidade. A entidade e a API aceitam o nome como texto de até 255 caracteres; quando omitido ou enviado como null, fica null.

Para bancos novos, o campo já está em `model/schemes/ferragem.sql`. Para uma tabela existente que ainda não tenha essa coluna, execute uma única vez [adicionar_nome_ferragem.sql](../model/migrations/adicionar_nome_ferragem.sql). O script preserva os registros e deixa o nome deles inicialmente null. Ele não deve ser executado se a coluna já existir e não é executado automaticamente pelo setup.

# Banco de dados

[Início](../README.md) · Anterior: [Organização do projeto](arquitetura.md) · Próxima leitura: [Desenvolvimento local](desenvolvimento.md)

A estrutura do banco `zarffe_catalog` está definida em [model/schemes](../model/schemes): um arquivo cria o banco e outros 14 criam suas tabelas. Esses arquivos descrevem a modelagem; a aplicação ainda não os executa automaticamente nem consulta os produtos.

## Produtos e componentes

Um **material** descreve de que o produto é feito e sua cor. Uma **ferragem** descreve uma peça metálica e seu **banho**, a cor metálica da superfície. Alças e zíperes também têm cadastros próprios. Esses componentes representam modelos reutilizáveis em vários produtos.

| Cadastro | O que guarda | Arquivo |
| --- | --- | --- |
| Material | Cor e descrição obrigatórias. | [material.sql](../model/schemes/material.sql) |
| Ferragem | Banho obrigatório e metal opcional. | [ferragem.sql](../model/schemes/ferragem.sql) |
| Alça | Material, tipo e comprimento obrigatórios; ferragem opcional. | [alca.sql](../model/schemes/alca.sql) |
| Zíper | Ferragem e comprimento obrigatórios. | [ziper.sql](../model/schemes/ziper.sql) |

Todos os produtos têm um material obrigatório e dimensões opcionais, escritas como texto, por exemplo `30 x 20 x 10 cm`.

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

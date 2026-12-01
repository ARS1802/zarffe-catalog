# 13. Modelar o catalogo com tabelas SQL e relacoes compartilhadas

Data: 2026-11-30

## Status

Aceito.

## Contexto

O arquivo DER-MER.drawio.xml descreve materiais, alças, ferragens, zíperes, carteiras, bolsas, mochilas e cintos. Alguns produtos podem ter vários componentes, mas o MER coloca apenas um campo para cada componente. Um único ziper_id, por exemplo, não guarda os vários zíperes de uma bolsa.

O cliente confirmou que os componentes são modelos reutilizáveis em vários produtos. Também corrigiu o cinto: ele precisa de uma alça e uma ferragem obrigatórias. Mochilas não precisam de alças cadastradas, e comprimentos usam centímetros inteiros.

## Decisão

Guardar os comandos de criação em model/schemes, com um arquivo para o banco zarffe_catalog e um por tabela. Os arquivos usam o nome da tabela, sem prefixos numéricos. O [guia do banco de dados](../banco-de-dados.md#ordem-de-criação) descreve a ordem de execução, começando pelas tabelas que não dependem de outras. Cada arquivo de tabela seleciona explicitamente esse banco.

Manter as oito tabelas do diagrama e adicionar seis tabelas intermediárias: bolsa_alca, bolsa_ferragem, bolsa_ziper, mochila_ferragem, mochila_ziper e carteira_ziper. Cada linha associa um produto a um componente. A chave primária formada pelos dois identificadores impede repetir a mesma associação; ela não representa a quantidade de peças usadas.

Cada produto e cada alça têm um material obrigatório. Uma alça pode ter uma ferragem, e cada zíper precisa de uma ferragem. Cintos precisam de uma alça e uma ferragem. Esses vínculos usam chaves estrangeiras, que exigem que o registro relacionado exista.

Usar ENUM para os tamanhos PP, P, M, G e GG e para os gêneros feminino, masculino e unissex. Preservar os demais campos e sua obrigatoriedade conforme o MER, incluindo o gênero opcional de carteiras e notebookSleeve em mochilas. Nomes com acentos passam a ser escritos sem acentos no SQL.

Atualização em 2026-12-01: a pedido do cliente, acrescentar nome VARCHAR(50) NOT NULL em bolsa, mochila, cinto e carteira. Cada produto precisa de um nome de até 50 caracteres, permitindo nomes repetidos dentro de sua tabela. Essa inclusão complementa o MER original e mantém os identificadores e relacionamentos existentes.

Usar InnoDB para as relações e utf8mb4 para os textos. Os CHECKs exigem comprimentos positivos e notebookSleeve igual a 0 ou 1; precisam de MySQL 8.0.16 ou posterior. Não incluir exclusão em cascata: antes de apagar um registro referenciado, é preciso remover seus vínculos.

## Consequências

Os componentes podem ser compartilhados sem repetir seus dados. Bolsas podem ficar sem alças, ferragens ou zíperes; carteiras podem ficar sem zíperes; mochilas podem ficar sem ferragens.

O DER exige pelo menos um zíper por mochila. Uma chave estrangeira não exige que a mochila tenha linhas na tabela intermediária, então a aplicação deverá validar esse mínimo ao cadastrar ou alterar o conjunto. Evitamos triggers e procedimentos para manter o começo do projeto simples.

Os arquivos usam IF NOT EXISTS, que permite repetir a criação, mas não atualiza a estrutura de tabelas existentes. Mudanças futuras em tabelas já criadas precisarão de ALTER TABLE.

Esta entrega contém apenas os arquivos de criação e a documentação. Não executamos SQL no servidor nem implementamos conexão, carregamento automático ou validações na aplicação.

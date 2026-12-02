# 29. Criar o banco diretamente pelos schemas completos

Data: 2026-12-02

## Status

Aceito. Substitui os ajustes de estrutura e migrations descritos nos ADRs 27 e 28. Os relacionamentos e a geração de dados continuam como definidos nesses registros.

## Contexto

O projeto é um experimento que parte de um banco novo. A estrutura precisa ser criada uma vez, sem manter compatibilidade com bancos antigos e sem apagar dados a cada npm start.

## Decisão

Concentrar a estrutura inicial nos nove arquivos de model/schemes. Criar o banco e as oito tabelas com IF NOT EXISTS, preservando os registros quando os scripts forem executados novamente.

Os schemas já definem ferragem.nome, nomes de produtos com até 200 caracteres, IDs explícitos dos componentes, chaves estrangeiras e verificações de valores. Mochila continua sem alça e com zíper obrigatório.

Remover model/migrations e os ALTER TABLE da carga mock em controller/setup.js. O setup continua lendo todos os schemas antes de executá-los, na ordem das dependências. Depois, insere os dados fictícios somente se MYSQL_MOCK_DATA for 1.

## Consequências

O primeiro início cria a estrutura completa. Os seguintes não apagam nem recriam tabelas existentes. Não há suporte a atualizar modelos antigos, pois eles não fazem parte do fluxo deste experimento.

MYSQL_MOCK_DATA=1 continua acrescentando uma nova carga a cada início. Depois de gerar os dados, usar 0 evita novas inserções e preserva o conteúdo já criado.

Os testes de integração criam um banco separado a partir dos schemas, inserem dados, reexecutam todos os schemas e verificam que os registros continuam iguais.

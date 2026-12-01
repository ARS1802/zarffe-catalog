# 25. Preparar schemas depois de importar o singleton MySQL

Data: 2026-12-01

## Status

Aceito. Atualiza os ADRs 21 e 24.

## Contexto

O setup precisa carregar as variáveis do .env antes de importar o singleton MySQL e só então preparar os schemas. O singleton não pode depender do setup, pois isso criaria um ciclo na inicialização.

## Decisão

A leitura e a validação do ambiente ficam em controller/config.js. O setup.js reexporta portaAPI, portaView e chaveAPI, importa o singleton com await import() e executa os schemas por banco.query(). Se o preparo falhar, fecha a conexão e propaga o erro.

MySQL carrega config.js e abre a conexão, sem preparar schemas no construtor. A API continua importando setup.js antes de começar a escutar. O Vite e o middleware de acesso importam apenas config.js.

## Consequências

Importar setup.js agora prepara o banco. Importar MySQL.js sozinho abre a conexão, mas não cria nem seleciona o banco. Importar config.js não abre conexão.

MySQL.query(sql, valores) chama query() da conexão e MySQL.execute(sql, valores) chama execute(), ambos diretamente. O setup usa query() para aceitar comandos como USE. A seleção do banco antes do CRUD também usa query(); as consultas parametrizadas do CRUD continuam usando execute().

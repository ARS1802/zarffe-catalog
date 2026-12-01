# 21. Preparar schemas ao iniciar o singleton MySQL

Data: 2026-12-01

## Status

Aceito. Complementa o ADR 19 e altera o momento de execução definido no ADR 20.

## Contexto

O cliente quer que MySQL entregue o banco pronto para uso, além de cuidar da conexão e do CRUD. A função setupDatabaseSchema já executa os scripts na ordem das dependências e imprime os erros do MySQL.

## Decisão

No construtor, encadear a abertura da conexão e a chamada de setupDatabaseSchema na promessa pronta. O módulo aguarda ambas antes de exportar o singleton. Reutilizar controller/setupSchemas.js, sem adicionar consultas de verificação, comparação de schemas ou migrações.

Os erros dos comandos continuam sendo impressos uma vez com console.log por CRUD.executar. Na falha, interromper a inicialização, fechar a conexão e preservar o erro original. Não entregar um objeto cujo preparo falhou.

## Consequências

Não é mais necessário criar o banco e as tabelas manualmente antes de importar o singleton. A conta configurada precisa ter permissão para executar os scripts de criação. Chamadas posteriores de criarConexao apenas reabrem a conexão; o preparo faz parte da inicialização do objeto.

IF NOT EXISTS evita recriar estruturas existentes, mas não corrige diferenças em tabelas antigas. Uma falha pode deixar estruturas já criadas, pois não existe rollback global dos comandos de criação. O serviço MySQL continua sendo administrado pelo usuário.

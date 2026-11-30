# 6. Validar o acesso root por TCP no boot do MySQL

Data: 2026-11-28

## Status

Substituído pelo [ADR 12](0012-usar-servidor-mysql-existente-e-abandonar-provisionamento-automatico.md). Mantido como histórico das tentativas anteriores.

## Contexto

O boot tratava acesso negado como prova de que o root estava pronto. Mas isso não garante que a senha do `.env` funciona. No Ubuntu, o root também pode usar `auth_socket`, que depende do usuário do sistema e não permite o acesso TCP esperado pela aplicação.

## Decisão

Manter o fluxo npm → script de boot → Server.js → mysqld. Primeiro testar a senha do `.env` por TCP. Se a autenticação falhar, tentar o root sem senha para instalações novas. No Linux com Node elevado, também permitir a configuração inicial pelo socket local autenticado.

Quando essa configuração for necessária, definir a senha usando `caching_sha2_password` e testar novamente por TCP. Só então marcar o root como pronto. Uma senha já válida não será alterada.

Antes de iniciar outro processo, conferir se a porta está ocupada e informar o problema. Não encerrar automaticamente uma instância já existente.

## Consequências

O boot deixa de anunciar sucesso quando a aplicação não consegue autenticar. Se o root usava autenticação pelo socket, passa a usar a senha do `.env`; outros clientes locais desse root também precisarão dela. Os dados existentes não são recriados.

O teste simples usa `mysql2/promise`, executa cinco consultas na mesma conexão e fecha a conexão no final. Isso verifica alguns segundos de funcionamento, sem prometer estabilidade indefinida.

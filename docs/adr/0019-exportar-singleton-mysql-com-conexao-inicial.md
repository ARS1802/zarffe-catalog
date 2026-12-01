# 19. Exportar singleton MySQL com conexao inicial

Data: 2026-12-01

## Status

Aceito. Complementa o ADR 18, mudando a forma de obter a conexão compartilhada.

## Contexto

O cliente pediu um objeto único de MySQL, com criarConexao chamado no construtor. As rotas devem importar esse objeto, sem criar uma conexão por requisição.

## Decisão

Manter a classe interna ao módulo e exportar uma única instância como exportação padrão. O construtor chama criarConexao e guarda a promessa em pronta. O módulo aguarda essa promessa antes de concluir a importação, pois construtores JavaScript não podem ser assíncronos.

A fila existente faz as operações aguardarem a abertura. Uma falha inicial rejeita a importação com o erro original. Depois de uma conexão bem-sucedida, criarConexao e encerrarConexao continuam disponíveis para gerenciar seu ciclo de vida.

## Consequências

Os consumidores passam a usar `import banco from './controller/MySQL.js'`, sem `new MySQL()`. Importações do mesmo módulo compartilham a conexão no processo. O servidor precisa estar disponível no carregamento do backend; uma falha inicial exige corrigir a configuração e reiniciar o processo.

A futura API deve fechar a conexão ao desligar, não depois de cada requisição. Não mudam os métodos CRUD nem o envio direto de SQL por query.

# 7. Usar uma unica instancia MySQL com senha ja configurada

Data: 2026-11-28

## Status

Substituído pelo [ADR 12](0012-usar-servidor-mysql-existente-e-abandonar-provisionamento-automatico.md). Mantido como histórico das tentativas anteriores.

## Contexto

O root já estava funcionando com a senha do `.env` na porta 3307. Ao mudar a porta para 3308, o boot tentou iniciar outro MySQL usando a mesma pasta de dados. O erro real era `Unable to lock ./ibdata1`: trocar a porta não separa os arquivos dos bancos.

As tentativas de criar o banco, configurar o root e iniciar processos no mesmo fluxo deixaram a classe difícil de acompanhar. A conta `mysql` do Linux executa o processo; ela não é uma conta do banco para usar no `createConnection`.

## Decisão

Manter o fluxo npm → boot → Server.js, usando a instalação existente e o root com senha já configurada. A porta e a senha continuam no `.env`.

`startServer()` primeiro tenta conectar por TCP. Se conseguir, devolve essa conexão sem criar outro processo. Se a conexão for recusada porque não há servidor disponível, inicia o mysqld e aguarda a autenticação. Outros erros, inclusive senha incorreta, são devolvidos sem tentar outras senhas ou alterar usuários.

No Linux, o Node roda como o usuário comum. O sudo é usado apenas para iniciar mysqld como a conta de serviço mysql e, se necessário, criar a pasta temporária do socket. Um socket já existente impede uma segunda partida em outra porta. Um socket antigo também pode bloquear o boot; a mensagem orienta conferir a instância, sem apagar arquivos automaticamente.

Removemos `createServer()`, `setRootUser()` e `hasRootUser`. Preparar uma instalação nova ou mudar a senha é uma tarefa administrativa separada, não uma ação automática a cada boot. Não há outros chamadores desses métodos no projeto.

## Consequências

O comando npm pode terminar com sucesso quando apenas reutiliza uma instância existente. Quando inicia um processo novo, o processo filho mantém o terminal ocupado. O chamador de `startServer()` recebe uma conexão mysql2/promise e deve encerrá-la com `end()` quando terminar.

O banco continua no diretório padrão da instalação; não recriamos nem apagamos seus dados. Para mudar a porta, é preciso encerrar a instância atual antes. A senha do `.env` precisa corresponder à senha real do root.

O AppArmor e as permissões do sistema continuam valendo. Neste ambiente de automação, `sudo` é bloqueado por `no new privileges`; a partida com o banco desligado precisa ser validada no terminal do sistema. O boot do Windows continua usando UAC e não foi validado nesta máquina Linux.

## Verificação

Na máquina atual, `npm run server:linux` reutilizou o MySQL na porta 3307 e confirmou a autenticação. `node teste.js` executou cinco consultas na mesma conexão. Os testes automatizados verificam reutilização, rejeição de credenciais, conflito de socket, partida simulada e saída prematura do processo. A partida real com o banco desligado ainda não foi validada nesta revisão.

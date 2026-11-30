# 8. Inicializar o MySQL por um fluxo deterministico e criar instancias isoladas

Data: 2026-11-29

## Status

Substituído pelo [ADR 12](0012-usar-servidor-mysql-existente-e-abandonar-provisionamento-automatico.md). Mantido como histórico das tentativas anteriores.

## Contexto

Trocar só a porta não separa dois bancos: se ambos usarem a mesma pasta, eles vão disputar os mesmos arquivos. Um socket encontrado na máquina também não prova que aquele servidor é do catálogo.

Precisamos tentar a porta e a senha do `.env` antes de fazer qualquer coisa com serviços. O MySQL deve estar instalado; o catálogo não instala pacotes nem muda a senha de uma instância existente.

## Decisão

`Server.js` continua no Model. Ele carrega `MYSQL_PORT` e `MYSQL_ROOT_PASSWORD` do `.env` na raiz, valida esses valores e mantém o seguinte ciclo em `startServer()`:

1. `attemptConnection()` tenta uma conexão MySQL por TCP em `127.0.0.1`, com até 60 segundos para o handshake e a autenticação.
2. Se conectar, imprime que encontrou o servidor e devolve a conexão. Quem chamou deve fechá-la com `end()`; a execução direta do arquivo já faz isso.
3. Se a autenticação for recusada, informa que o servidor não pertence à aplicação e termina sem iniciar, criar ou alterar serviços. O retorno é `null` e o comando termina com código 1.
4. Se não houver resposta, verifica se `mysqld` está no PATH e chama `bootService()`. A verificação usa `which` no Linux e `Get-Command` no Windows. Se faltar o binário, informa o problema e pede instalação manual.
5. Se `bootService()` retornar `started`, volta direto à tentativa de conexão. Se retornar `already-active`, chama `createService()` e também volta à tentativa de conexão.

Erros inesperados de protocolo, permissão ou partida são falhas, e não autorização para criar outro banco. Não anunciamos sucesso só porque um comando de partida terminou.

### Serviço existente

Damos preferência ao serviço `zarffe-mysql-<porta>`, conferindo se seu arquivo de configuração corresponde ao que a classe espera. Sem esse serviço, consultamos `mysql` e `mysqld` no systemd; no Windows, consultamos os serviços cujo comando executa `mysqld.exe`, ordenados por nome.

Também reconhecemos um MySQL iniciado manualmente: conferimos o executável do processo contra o binário encontrado no PATH. Essa consulta serve para reconhecer um servidor já ativo e permitir a criação da instância dedicada. Nenhum socket existente é procurado ou usado para autenticar.

Se não existir serviço nem processo MySQL em execução, o boot informa que falta configurar o serviço da instalação. Não fingimos que ele está ativo para pular à criação. A instância dedicada offline sempre tem prioridade sobre processos de outras instâncias.

### Instância nova

`createService()` cria uma instância separada por porta:

- Linux: `/var/lib/zarffe-catalog/zarffe-mysql-<porta>/`, com uma unidade em `/etc/systemd/system/zarffe-mysql-<porta>.service`.
- Windows: `%ProgramData%\Zarffe\mysql\zarffe-mysql-<porta>\`, com um serviço manual chamado `zarffe-mysql-<porta>`.

Cada instância tem sua própria pasta `data`, configuração `my.cnf`, PID e log. No Linux, também recebe seu próprio socket dentro de `data`. Isso é um caminho definido para o novo banco; não é descoberta de sockets existentes. O endereço fica em `127.0.0.1`, a porta vem do `.env` e o protocolo MySQL X fica desativado para não disputar a porta 33060.

Primeiro usamos `mysqld --no-defaults --initialize` somente na pasta recém-criada. Em seguida, iniciamos esse banco com TCP desligado e um arquivo SQL temporário que define a senha do `.env` e pede `SHUTDOWN`. Assim, nenhuma conexão sem senha é tentada em um servidor desconhecido. O arquivo temporário é removido mesmo se essa etapa falhar; a senha não é passada na linha de comando.

No Windows, essa preparação habilita memória compartilhada com o nome da própria instância: o MySQL exige um transporte local quando TCP está desligado. Esse recurso fica restrito à preparação e não é usado para procurar ou autenticar outros servidores. A exigência e as opções estão na [documentação das variáveis do MySQL](https://docs.oracle.com/cd/E17952_01/mysql-8.0-en/server-system-variables.html#sysvar_shared_memory).

Só depois registramos e iniciamos o serviço com a configuração exclusiva. No Linux, o MySQL roda como `mysql`; no Windows, a pasta permite acesso apenas a Administradores e SYSTEM. A pasta com a configuração fica fora do repositório. O serviço permanece em execução depois que o Node termina e não é habilitado para iniciar automaticamente junto com o sistema.

Arquivos ou serviços já existentes nunca são sobrescritos por `createService()`. Uma preparação incompleta precisa ser examinada pelo desenvolvedor; o boot preserva seus dados e informa o caminho do log. Mudar a porta pode criar um banco novo e vazio; isso não migra os produtos da porta anterior. Mudar só a senha no `.env` também não troca a senha de um banco existente.

### Scripts

Os scripts continuam na mesma estrutura e só localizam o projeto e o Node, elevam os privilégios quando necessário e executam `Server.js`.

O Bash usa `sudo` quando não está como root. O PowerShell usa `Start-Process -Verb RunAs` quando não está como administrador; se já estiver elevado, chama o Node diretamente. Ambos preservam caminhos com espaços e o código de saída. Os comandos continuam sendo `npm run server:linux` e `npm run server:windows`.

## Consequências e verificação

O suporte de serviços é Linux com systemd e Windows. No Linux, a instalação precisa fornecer a conta `mysql`. Permissões, AppArmor e SELinux continuam valendo; se uma política bloquear a nova pasta, a partida falha e precisa de ajuste administrativo. A classe não altera essas políticas.

`npm test` passou com 41 testes cobrindo a ordem do ciclo, os estados de conexão e serviços, processos iniciados manualmente, caminhos Windows, isolamento dos dados, remoção do SQL temporário, falhas e o lançador Bash. Também passaram o lint dos arquivos JavaScript, a sintaxe Bash e `git diff --check`.

Um teste isolado com MySQL 8.0.46 criou um banco temporário, configurou uma senha com aspas, barra invertida, quebra de linha e acento, confirmou a conexão TCP, recusou uma senha errada e preservou um registro depois de reiniciar. O arquivo de unidade gerado passou em `systemd-analyze verify`. Nesse teste, o registro do serviço e a mudança de dono dos arquivos foram simulados; o mysqld real rodou com o usuário comum e os arquivos temporários foram removidos.

A partida elevada real pelo systemd, o UAC e a execução no Windows não foram validados neste ambiente. Os serviços e os dados já existentes na máquina não foram alterados pelos testes.

Referências: [inicialização dos dados](https://dev.mysql.com/doc/refman/8.0/en/data-directory-initialization.html), [configuração de senha com init-file](https://dev.mysql.com/doc/refman/8.0/en/resetting-permissions.html) e [serviços MySQL no Windows](https://dev.mysql.com/doc/refman/8.0/en/windows-start-service.html).

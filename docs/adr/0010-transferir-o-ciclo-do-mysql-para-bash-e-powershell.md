# 10. Transferir o ciclo do MySQL para Bash e PowerShell

Data: 2026-11-29

## Status

Substituído pelo [ADR 12](0012-usar-servidor-mysql-existente-e-abandonar-provisionamento-automatico.md). Mantido como histórico das tentativas anteriores.

## Contexto

A criação de uma instância e o controle dos serviços dependem das ferramentas do sistema operacional. Vamos concentrar essas operações nos scripts, removendo `Server.js` e seus testes.

## Decisão

Cada sistema tem dois arquivos: `boot.sh` ou `boot.ps1` cuida da elevação e do ambiente; `server.sh` ou `server.ps1` implementa `attemptConnection`, `bootService`, `createService` e o ciclo principal.

`model/server/setup.js` lê o `.env` da raiz, valida porta e senha e escreve somente os valores necessários na saída padrão. Não inicia nenhum script nem acessa o banco. Node não pode alterar o ambiente do shell pai; por isso, Bash consome registros separados por NUL e PowerShell consome JSON. Não usamos `eval` nem executamos o conteúdo do `.env` como código. O JSON usa escapes Unicode para evitar problemas de codificação no Windows PowerShell.

O lançador elevado executa o setup antes do fluxo. Bash mantém `exec sudo`; PowerShell mantém UAC (`Start-Process -Verb RunAs`) e `-ExecutionPolicy Bypass` apenas para o processo. O caminho do Node é encontrado antes da elevação. A senha não é passada nos argumentos de sudo, UAC ou mysql.

`server:linux` chama o lançador Bash. `server:powershell` mantém a chamada ao PowerShell com Execution Policy. Os aliases `server:bash` e `server:windows` continuam disponíveis.

O teste da conexão agora usa o cliente `mysql` com TCP, porta do `.env`, root e `SELECT 1`. A senha é fornecida no ambiente do processo cliente (`MYSQL_PWD`). O arquivo pessoal `.mylogin.cnf` é ignorado com `MYSQL_TEST_LOGIN_FILE` apontando para `/dev/null` ou `NUL`, para que suas credenciais não substituam a senha do `.env`. O timeout de conexão é de 60 segundos e a operação inteira tem limite de 75 segundos. Bash usa `timeout`; PowerShell usa `System.Diagnostics.Process`.

O ciclo continua: tentar conexão; se não houver resposta, iniciar o serviço; se ele já estiver ativo, criar a instância dedicada; voltar à conexão depois de qualquer partida. Senha negada encerra sem alterações. Outros erros não autorizam provisionamento. Damos preferência ao serviço dedicado e conferimos sua configuração antes de iniciá-lo.

O mysqld continua criando os dados, com diretórios separados por porta fora do projeto. A senha inicial é configurada por um SQL temporário protegido, com TCP desligado. Os scripts removem esse arquivo ao terminar ou falhar. Dados existentes ou preparação parcial não são apagados nem recriados. No Linux registramos uma unidade systemd; no Windows, um serviço manual.

## Consequências

Não existe mais código JavaScript controlando processos ou conexões no boot. A lógica específica de cada sistema fica em seu shell. Agora o cliente `mysql` também precisa estar no PATH, além do `mysqld`; Linux precisa de systemd, sudo, timeout e da conta mysql.

A troca de linguagem não libera diretórios no AppArmor. O bloqueio já observado em `/var/lib/zarffe-catalog` precisa ser resolvido na política do sistema antes de provisionar ali. Os scripts não alteram essa política automaticamente nem removem os arquivos da tentativa anterior.

## Execução e verificação

Os dois arquivos Bash têm permissão de execução. O comando direto recomendado, a partir da raiz do projeto, é:

```bash
./model/server/bash/boot.sh
```

O lançador carrega o setup depois da elevação. `server.sh` também pode ser executado diretamente quando as variáveis já estiverem exportadas; ele valida o ambiente antes de começar. No Windows, use:

```powershell
powershell.exe -NoProfile -ExecutionPolicy Bypass -File model/server/powershell/boot.ps1
```

`server.ps1` também aceita execução direta com o ambiente preparado. Importar os arquivos de funções com `source` ou dot-sourcing não inicia o fluxo automaticamente.

A verificação independe do npm:

```bash
node --test model/server/scripts.test.js
bash -n model/server/bash/boot.sh model/server/bash/server.sh
```

```powershell
powershell.exe -NoProfile -ExecutionPolicy Bypass -File model/server/powershell/server.test.ps1
```

Passaram 17 testes de setup/Bash e sete cenários de fluxo PowerShell. Os testes exercitam execução direta pelo shebang, argumentos do sudo, exportação de caracteres especiais, ordem das etapas, recusa de senha, erro de partida e preservação dos dados.

O Bash também criou uma instância MySQL real em diretório temporário. Executamos `server.sh` diretamente contra ela e confirmamos a autenticação e a recusa de senha incorreta. O PowerShell portátil no Linux analisou os arquivos e executou `server.ps1` contra essa mesma instância usando o cliente nativo. Os testes de provisionamento simularam apenas a mudança de dono e o registro no gerenciador de serviços. Os processos e dados temporários foram removidos.

A execução direta de `boot.sh` chegou ao sudo, mas o ambiente do agente bloqueou a elevação com `no new privileges`. A execução com UAC, o registro de serviços e as permissões reais do Windows ainda precisam ser validados nesse sistema. A cópia portátil do PowerShell usada nos testes ficou fora do repositório e não virou dependência do projeto.

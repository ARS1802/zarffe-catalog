# 11. Executar instancia MySQL local diretamente pelos scripts de boot

Data: 2026-11-29

## Status

Substituído pelo [ADR 12](0012-usar-servidor-mysql-existente-e-abandonar-provisionamento-automatico.md). Mantido como histórico das tentativas anteriores.

## Contexto

Precisamos de uma instância independente do MySQL dentro do projeto, que pertença à pessoa que executou o script. O boot não deve cadastrar serviços, procurar outra conta do sistema nem configurar a senha SQL. Essa última tarefa fica para outro componente.

## Decisão

`model/server/bash/boot.sh` e `model/server/powershell/boot.ps1` passam a cuidar de todo o boot diretamente. Os comandos npm existentes continuam apontando para esses arquivos. Os antigos `server.sh`, `server.ps1` e `setup.js`, junto dos testes do fluxo anterior, foram removidos. Os testes dos novos lançadores ficam em `model/server/boot.test.js`.

Os scripts calculam os caminhos a partir da própria localização. Usam `model/server/data` para os dados, PID e log; Linux também guarda o socket ali. O `.env` da raiz já usa `MYSQL_PORT`, então mantemos essa variável e seu valor atual. O arquivo é lido como texto, sem executar seu conteúdo e sem carregar senhas. Porta ausente, repetida ou fora de 1 a 65535 encerra o boot.

O arquivo compartilhado `model/server/my.cnf` guarda só os valores estáticos: interface `127.0.0.1`, protocolo X desligado e InnoDB. Caminhos e porta ficam nos argumentos, com `--defaults-file` sempre na primeira posição. O suporte é explícito para MySQL 8.x e 9.x; versões anteriores e MariaDB são recusadas, pois as opções e estruturas internas podem ser diferentes.

No Linux, o script usa `exec sudo --` e recupera a conta original pelos dados do sudo. Uma sessão root sem essa conta é recusada. `data` fica com modo 700 e `mysqld --user` usa o usuário original. No Windows, o UAC usa `Start-Process -Verb RunAs -Wait`. A conta é conferida pelo SID antes e depois da elevação; credenciais de outra pessoa encerram o fluxo. A ACL de `data` concede controle total apenas à conta original, com herança para os arquivos internos. O proprietário dos arquivos gerados também é ajustado para essa conta.

Um lock em `model/server/.boot.lock` impede dois boots simultâneos. Um marcador `.initializing` registra uma inicialização em andamento e só é removido após sucesso. Os dois arquivos ficam fora de `data`, para não preencher o diretório antes do MySQL. Dados e arquivos de controle são ignorados pelo Git.

Uma pasta vazia recebe `--initialize-insecure`, que cria `root@localhost` sem senha. Dados existentes precisam ter `mysql/`, `mysql.ibd`, `ibdata1` e `auto.cnf`; uma preparação incompleta é preservada e gera erro. Isso detecta estruturas ausentes, mas não substitui uma verificação de integridade do banco. Nenhuma senha ou conta SQL é alterada pelo script.

Para reconhecer uma instância ativa, conferimos PID, executável, conta do sistema, argumentos do processo e o processo que escuta a porta. Uma porta ocupada sozinha não prova que o servidor é nosso. O teste final usa `mysqladmin ping`, que confirma uma resposta do MySQL mesmo quando a autenticação é negada; assim uma senha configurada depois não impede o boot.

Linux usa `mysqld --daemonize`. No Windows, `Win32_Process.Create`, acessado pelo CIM nativo, inicia o executável fora da árvore aguardada pelo UAC. Isso evita que `Start-Process -Wait` espere o servidor encerrar para devolver o terminal. Não há registro de serviço em nenhum dos sistemas. A disponibilidade é checada em até 30 tentativas, com pausas de um segundo e limite por chamada do cliente.

## Consequências

O boot não depende mais de Node, senha no `.env`, systemd ou Windows Services. É necessário ter `mysqld` e `mysqladmin` no PATH; Linux também usa ferramentas comuns como `sudo`, `ss`, `flock` e `timeout`. Os scripts informam dependências ausentes, sem instalar nada.

Uma nova execução reconhece o servidor existente ou inicia os dados já preparados. Porta ocupada, PID incompatível, outro dono ou inicialização parcial encerram com erro, sem apagar bancos ou encerrar processos. Se a disponibilidade não for confirmada, o processo iniciado é preservado e o caminho do log é informado.

Permissões do sistema, como AppArmor no Linux, ainda podem bloquear um MySQL instalado pelo sistema ao acessar uma pasta do projeto. Os scripts não alteram essas políticas. Após uma falha de inicialização, é preciso investigar o log e os dados antes de qualquer recuperação manual; não basta apagar o marcador e tentar inicializar novamente.

## Execução

Na raiz do projeto, Linux:

```bash
./model/server/bash/boot.sh
```

Windows:

```powershell
powershell.exe -NoProfile -ExecutionPolicy Bypass -File .\model\server\powershell\boot.ps1
```

Os caminhos também podem ser absolutos quando o terminal estiver em outra pasta. Os aliases `npm run server:linux` e `npm run server:windows` continuam disponíveis.

## Verificação

`npm test` exercita o boot Linux com comandos simulados e dados em pastas temporárias, incluindo caminhos com espaços. A cópia de teste ignora apenas a exigência de UID 0 e troca `/proc` por uma pasta de processos simulados. Os testes cobrem preservação de argumentos na elevação, configuração inválida, dependência ausente, porta ocupada, falha de inicialização, PID incompatível ou antigo, concorrência, repetição do boot e limite da espera por disponibilidade.

Também verificamos a sintaxe Bash com `bash -n`, a sintaxe dos testes com `node --check` e a formatação do diff com `git diff --check`. Nenhum teste solicita elevação nem inicia um MySQL real. O PowerShell recebeu revisão estática, mas não há PowerShell instalado neste ambiente: a análise pelo parser, o UAC, as ACLs e a execução efetiva ainda precisam ser validados no Windows.

## Referências

- [Inicialização do diretório de dados](https://dev.mysql.com/doc/refman/8.4/en/data-directory-initialization.html).
- [Opções do mysqld, incluindo daemonize](https://dev.mysql.com/doc/refman/8.4/en/server-options.html).
- [Comportamento de mysqladmin ping](https://dev.mysql.com/doc/refman/8.4/en/mysqladmin.html).
- [Start-Process e a espera pelos processos filhos](https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.management/start-process).

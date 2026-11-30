# 12. Usar servidor MySQL existente e abandonar provisionamento automatico

Data: 2026-11-29

## Status

Aceito. Substitui as decisões de provisionamento e controle do servidor dos ADRs 3 a 11. Esses registros ficam como histórico.

## Contexto

Tentamos fazer o catálogo criar e iniciar uma instância MySQL separada. O fluxo passou por JavaScript, serviços do sistema e scripts Bash/PowerShell que executavam o mysqld diretamente, com dados dentro do projeto.

Na execução real em Ubuntu, o AppArmor bloqueou a leitura de `model/server/my.cnf` pelo `/usr/sbin/mysqld`. O log do kernel registrou `apparmor="DENIED"` na operação de leitura, mesmo com UID 0. As permissões comuns do arquivo estavam corretas. O perfil instalado autorizava caminhos convencionais, como `/etc/mysql/**` e `/var/lib/mysql/**`, mas não a pasta do projeto.

Mudar apenas o datadir não resolveria a leitura da configuração. Usar os dados da instalação existente com a conta pessoal também encontrava as permissões do Linux: `/var/lib/mysql` pertencia a mysql, com modo 700. Colocar outra instância dentro dessa pasta misturaria estruturas de servidores diferentes.

No Windows, a automação também precisava tratar UAC, troca de conta administrativa, ACLs e processos independentes. O esforço deixou de compensar para um catálogo desenvolvido por estudantes. Alterar a política do AppArmor foi descartado pelo responsável pelo projeto. Isso não significa que criar outra instância seja impossível; significa que administrar o sistema operacional ficou fora do escopo do catálogo.

## Decisão

O usuário deverá instalar, configurar e manter um servidor MySQL em execução. O README explica a preparação manual e os comandos de serviço para Ubuntu com Bash e Windows com PowerShell.

O `.env` continuará usando `MYSQL_PORT` e `MYSQL_ROOT_PASSWORD`. Esses valores deverão corresponder à porta e à senha já configuradas no servidor. Escrever no `.env` não muda a porta do MySQL nem redefine uma senha. O exemplo passa a usar 3306, porta convencional; o `.env` pessoal existente é preservado.

A futura implementação em Model abrirá uma conexão com esse servidor e criará o banco do catálogo. Conexão de produção, criação do banco e suas tabelas não são implementadas nesta mudança. O teste manual de conexão já existente em `teste.js` é preservado porque não provisiona nem controla servidores.

Removemos `model/server`, seus scripts, configuração, testes e arquivos locais de controle, além dos comandos npm relacionados. A pasta data estava vazia. Os ADRs anteriores permanecem com status de substituídos, para explicar por que as soluções foram abandonadas.

## Consequências

O catálogo deixa de pedir elevação, criar processos mysqld, cadastrar serviços e administrar permissões do sistema. A instalação padrão pode usar a conta mysql no Linux ou a conta do serviço no Windows; a aplicação acessa o servidor por credenciais SQL.

O usuário fica responsável por iniciar o serviço e informar credenciais válidas. Futuramente, falhas de conexão deverão ser informadas sem tentar criar outra instância. O usuário SQL usado pela aplicação precisará ter permissão para criar o banco.

Não desinstalamos MySQL, não paramos serviços nem apagamos dados externos ao projeto. Os comandos do README são instruções para execução manual, não um novo mecanismo de provisionamento do catálogo.

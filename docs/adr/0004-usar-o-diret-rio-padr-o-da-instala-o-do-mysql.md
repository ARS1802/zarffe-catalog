# 4. Usar o diretório padrão da instalação do MySQL

Data: 2026-11-28

## Status

Substituído pelo [ADR 12](0012-usar-servidor-mysql-existente-e-abandonar-provisionamento-automatico.md). Mantido como histórico das tentativas anteriores.

## Contexto

O servidor deve usar os caminhos da instalação do MySQL. A aplicação precisa saber o endereço da pasta dos dados, mas não precisa criar, listar ou ajustar permissões dessa pasta.

## Decisão

A classe mantém `dataDir` como informação. O construtor chama `mysqld --verbose --help` e pega o valor de `datadir`. Esse comando informa as opções sem iniciar o servidor. O caminho precisa ser absoluto e é normalizado usando as regras do Windows ou do Unix. Não fixamos caminhos por versão: a instalação pode estar em locais diferentes mesmo no mesmo sistema operacional.

Removemos `--datadir`, `--socket`, `--pid-file` e `--no-defaults`. Assim, o MySQL usa sua configuração padrão, inclusive os arquivos de opções que ele normalmente procura. Os mesmos padrões valem na consulta da configuração, na preparação e na execução. A porta e o endereço local continuam nos argumentos da aplicação.

`createServer()` executa `mysqld --initialize-insecure` para preparar uma instalação nova e, se funcionar, chama `startServer()`. Não tenta descobrir se a pasta está vazia. O próprio MySQL recusa a preparação se já houver dados incompatíveis com a inicialização. Uma falha não é tratada como autorização para iniciar ou apagar o banco.

`startServer()` inicia um banco já preparado. Executar `node model/Server.js` chama esse método. Importar a classe não inicia o servidor. A primeira conexão usa TCP em `127.0.0.1` nos dois sistemas, sem depender de um socket criado pelo projeto.

O nome continua sendo `zarffe_catalog_server`, conforme o construtor atual. O atributo identifica a instância na aplicação; não determina mais os nomes de arquivos do MySQL.

## Consequências

O construtor precisa encontrar `mysqld` no PATH e conseguir consultar sua configuração. Se o executável não informar um caminho absoluto, a classe informa um erro em vez de inventar um endereço. A consulta é síncrona e tem limite de dez segundos.

Os dados existentes em `model/server` são preservados, mas não são migrados nem usados pela nova implementação. A classe também não muda configurações do sistema.

O caminho padrão não substitui permissões do sistema operacional. Nesta máquina, `/var/lib/mysql/` pertence ao usuário `mysql` e tem permissão `700`. Um processo iniciado por `arthur` não ganha acesso só por usar esse caminho. O usuário que executar o servidor precisa já ter as permissões adequadas. Também não se deve iniciar dois processos MySQL usando o mesmo diretório.

Instalações que executam o serviço com um arquivo de configuração informado explicitamente podem ter opções diferentes de uma chamada simples de `mysqld`. `dataDir` representa a instalação consultada pela classe, não qualquer serviço independente da máquina.

Referência: [consulta dos caminhos padrão na documentação do MySQL](https://dev.mysql.com/doc/refman/8.0/en/starting-server-troubleshooting.html).

# 5. Elevar o Node pelos scripts de boot do servidor

Data: 2026-11-28

## Status

Substituído pelo [ADR 12](0012-usar-servidor-mysql-existente-e-abandonar-provisionamento-automatico.md). Mantido como histórico das tentativas anteriores.

## Contexto

Iniciar o MySQL local pode exigir permissão de administrador. Essa autorização precisa acontecer antes de o Node executar o Server.js, usando o mecanismo do sistema operacional.

## Decisão

`model/server` passa a ser um módulo com três itens: `Server.js`, `bash/` e `powershell/`. Os scripts são `bash/boot.sh` e `powershell/boot.ps1`. Usamos o nome boot pedido para o módulo; eles cumprem o papel de start.sh e start.ps1 nos exemplos do fluxo.

No Linux, `npm run server:linux` chama `server:bash`, que executa o boot com Bash. O script encontra o caminho do Node antes da elevação e chama `sudo -- node /caminho/do/projeto/model/server/Server.js`. O sudo cuida da autorização. O arquivo também fica executável para permitir a chamada direta (`chmod +x model/server/bash/boot.sh`). O npm chama bash explicitamente, então não depende desse bit.

No Windows, `npm run server:windows` chama `server:powershell`. O PowerShell executa o boot com `-NoProfile -ExecutionPolicy Bypass`; essa opção vale só para esse processo, sem mudar a política salva no computador. Políticas impostas pela organização ainda podem impedir a execução. O boot usa `Start-Process -Verb RunAs` para abrir o Node com UAC, espera o encerramento e devolve seu código de saída. Se o usuário cancelar a autorização, o comando falha.

Os dois scripts usam caminhos absolutos e a raiz do projeto como pasta de trabalho. O Server.js carrega o `.env` da raiz e usa `spawn()` para iniciar `mysqld` no Linux ou `mysqld.exe` no Windows. Importar a classe continua sem iniciar o banco.

No Linux, quando o Node está como root, passamos `--user=mysql` ao mysqld, inclusive na preparação de uma instalação nova. O Node continua elevado, mas o MySQL usa a conta de serviço porque normalmente recusa rodar como root do sistema. Essa conta é diferente do usuário root do banco.

Antes do spawn no Linux elevado, o Server.js consulta o caminho do socket informado pelo mysqld. Se a pasta não existir, cria com `install -d`, dono e grupo mysql e modo 755. Essa pasta temporária pode desaparecer após reiniciar o computador e normalmente seria preparada pelo serviço do sistema. Pastas existentes não têm suas permissões alteradas. Isso não inicializa nem modifica os dados do banco.

## Como usar

Configure `MYSQL_ROOT_PASSWORD` e `MYSQL_PORT` no `.env` da raiz. O MySQL precisa estar instalado e o banco já preparado, como no ADR 4. Os comandos de boot chamam `startServer()`, sem inicializar nem apagar dados.

- Linux: instale sudo, mantenha node no PATH do usuário e mysqld no PATH usado pelo sudo. A conta de serviço mysql precisa existir. Execute `npm run server:linux` ou `npm run server:bash`.
- Windows: mantenha node.exe e mysqld.exe no PATH disponível ao processo elevado. Execute `npm run server:windows` ou `npm run server:powershell` e aprove o UAC.

## Consequências

A autorização fica nos scripts do sistema operacional. Não é preciso executar npm inteiro como administrador. O processo Node do servidor e suas dependências terão permissões administrativas; no Windows, o mysqld também herda essas permissões.

A pasta model/server agora contém código versionado, por isso saiu do .gitignore. Os dados continuam no diretório padrão da instalação do MySQL. Os testes ficam fora do módulo, em model.

O boot Bash usa sudo, sem fallback para pkexec. Os testes automatizados simulam a chamada do sudo sem pedir senha nem iniciar o banco. A aprovação real do sudo e do UAC precisa ser validada no respectivo sistema.

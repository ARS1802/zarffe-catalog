# Zarffe Catalog

Catálogo web de cintos, mochilas e bolsas da Zarffe, organizado em MVC com JavaScript, React/Vite, Express e MySQL.

## MySQL é um pré-requisito

O usuário deve ter um servidor MySQL configurado e em execução. O catálogo não instala, inicializa ou controla servidores. A abertura da conexão e a criação do banco do catálogo serão implementadas futuramente em Model.

Abandonamos o provisionamento de uma instância separada por causa dos bloqueios de AppArmor, das permissões de arquivos e da complexidade de administrar Linux e Windows. O motivo completo está no [ADR 12](docs/adr/0012-usar-servidor-mysql-existente-e-abandonar-provisionamento-automatico.md).

Os comandos abaixo são executados manualmente. Instalar prepara os programas; inicializar cria os arquivos internos do servidor; iniciar coloca o processo em execução. Nenhuma dessas etapas cria ainda o banco específico do catálogo. Se você já possui um servidor, pule a instalação e a inicialização e confira apenas o serviço e a conexão.

## Linux — Bash no Ubuntu com systemd

### Instalar e preparar o servidor

```bash
sudo apt update
sudo apt install mysql-server
sudo systemctl start mysql
```

O pacote do Ubuntu prepara o diretório de dados e registra o serviço `mysql`. Não execute `mysqld --initialize` sobre essa instalação. Outras distribuições podem usar pacotes e nomes de serviço diferentes. [Guia oficial do Ubuntu](https://ubuntu.com/server/docs/how-to/databases/install-mysql/).

Em uma instalação nova do Ubuntu, root costuma autenticar pelo socket do sistema. Para configurar a autenticação por senha usada pela conexão TCP do projeto, entre no cliente:

```bash
sudo mysql
```

No prompt `mysql>`, substitua a senha de exemplo pela sua:

```sql
ALTER USER 'root'@'localhost' IDENTIFIED WITH caching_sha2_password BY 'SUBSTITUA_PELA_SUA_SENHA';
SELECT @@port;
EXIT;
```

Faça essa alteração somente ao configurar sua instalação. Em um servidor existente, utilize a senha já definida e coordene qualquer alteração com quem o administra. Depois da troca, use `mysql -u root -p` para entrar. [Autenticação caching_sha2_password](https://dev.mysql.com/doc/refman/8.4/en/caching-sha2-pluggable-authentication.html).

### Iniciar, parar e consultar o serviço

Execute cada comando conforme a operação desejada:

| Operação | Comando Bash |
|---|---|
| Iniciar agora | `sudo systemctl start mysql` |
| Parar agora | `sudo systemctl stop mysql` |
| Reiniciar | `sudo systemctl restart mysql` |
| Ver detalhes | `systemctl status mysql --no-pager` |
| Conferir se está rodando | `systemctl is-active mysql` |
| Habilitar ao ligar o computador | `sudo systemctl enable mysql` |
| Desabilitar a partida automática | `sudo systemctl disable mysql` |
| Conferir a partida automática | `systemctl is-enabled mysql` |
| Habilitar e iniciar agora | `sudo systemctl enable --now mysql` |
| Desabilitar e parar agora | `sudo systemctl disable --now mysql` |

`active` indica serviço em execução. `enable` e `disable`, sem `--now`, alteram a partida automática e não iniciam nem param o processo atual.

Para investigar uma falha:

```bash
journalctl -u mysql -n 50 --no-pager
```

### Escolher a porta

Para usar uma porta diferente de 3306, edite a configuração da instalação Ubuntu:

```bash
sudoedit /etc/mysql/mysql.conf.d/mysqld.cnf
```

Na seção `[mysqld]`, ajuste as entradas existentes, sem duplicá-las:

```ini
[mysqld]
port=3306
bind-address=127.0.0.1
```

Substitua 3306 pela porta desejada e disponível. Aplique com `sudo systemctl restart mysql`. Mantenha os diretórios padrão da instalação; estes passos não exigem alterações no AppArmor.

Teste porta, senha e consulta SQL, trocando 3306 se necessário:

```bash
mysql --protocol=TCP --host=127.0.0.1 --port=3306 --user=root --password --execute="SELECT 1 AS ok, @@port AS porta;"
```

## Windows — PowerShell como Administrador

### Instalar o MySQL

Use Windows com WinGet disponível. O exemplo fixa a versão 8.4.9 da linha LTS para manter os caminhos abaixo consistentes:

```powershell
winget show --id Oracle.MySQL --exact --source winget --versions
winget install --id Oracle.MySQL --exact --source winget --version 8.4.9
```

O pacote está no [catálogo do WinGet](https://github.com/microsoft/winget-pkgs/tree/master/manifests/o/Oracle/MySQL/8.4.9). Se instalar outra linha de versão ou mudar o destino, ajuste o caminho de instalação usado a seguir.

Confira primeiro se o instalador ou uma instalação anterior já configurou um serviço:

```powershell
Get-Service -Name '*MySQL*' -ErrorAction SilentlyContinue
```

Se já houver servidor configurado, pule a criação abaixo. Use o nome real do serviço na seção de controle, por exemplo `MySQL80` ou `MySQL84`.

### Criar o servidor e registrar o serviço — somente na instalação nova

Este procedimento manual é para uma instalação sem dados, configuração ou serviço existentes. Execute os blocos na mesma sessão e interrompa se algum comando falhar. O diretório convencional do instalador é usado, fora do repositório. [Estrutura da instalação Windows](https://dev.mysql.com/doc/refman/8.4/en/windows-installation.html).

```powershell
$ErrorActionPreference = 'Stop'
$mysqlBase = Join-Path $env:ProgramFiles 'MySQL\MySQL Server 8.4'
$mysqlDir = Join-Path $env:ProgramData 'MySQL\MySQL Server 8.4'
$mysqlData = Join-Path $mysqlDir 'Data'
$mysqlConfig = Join-Path $mysqlDir 'my.ini'
$mysqlService = 'MySQL84'
$mysqld = Join-Path $mysqlBase 'bin\mysqld.exe'
$mysqlClient = Join-Path $mysqlBase 'bin\mysql.exe'

if (!(Test-Path -LiteralPath $mysqld)) { throw 'Confira o caminho da instalação do MySQL.' }
if ((Get-Service -Name $mysqlService -ErrorAction SilentlyContinue) -or (Test-Path -LiteralPath $mysqlData) -or (Test-Path -LiteralPath $mysqlConfig)) {
    throw 'Há serviço, dados ou configuração existentes. Use a instalação existente; não reinicialize.'
}
New-Item -ItemType Directory -Path $mysqlDir -Force | Out-Null
New-Item -ItemType Directory -Path $mysqlData | Out-Null
$mysqlDataConfig = $mysqlData.Replace('\', '/')
@"
[mysqld]
datadir="$mysqlDataConfig"
port=3306
bind-address=127.0.0.1
mysqlx=OFF
log-error="$mysqlDataConfig/mysql.err"
"@ | Set-Content -LiteralPath $mysqlConfig -Encoding ASCII

& $mysqld "--defaults-file=$mysqlConfig" --initialize --console
if ($LASTEXITCODE -ne 0) { throw 'Inicialização falhou. Preserve os arquivos e examine a mensagem de erro.' }
```

`--initialize` gera uma senha temporária para `root@localhost`. Anote-a a partir da saída ou consulte o arquivo `mysql.err` dentro de `Data`. Não repita a inicialização sobre os dados criados. [Inicialização no Windows](https://dev.mysql.com/doc/refman/8.4/en/windows-initialize-data-directory.html).

Registre e inicie o serviço. Na operação de registro, `--install` precisa vir antes de `--defaults-file`:

```powershell
& $mysqld --install $mysqlService "--defaults-file=$mysqlConfig"
if ($LASTEXITCODE -ne 0) { throw 'Não foi possível registrar o serviço.' }
Start-Service -Name $mysqlService
& $mysqlClient --protocol=TCP --host=127.0.0.1 --port=3306 --user=root --password --connect-expired-password
```

O serviço registrado dessa maneira usa a conta padrão do serviço, LocalSystem. Ela precisa de acesso aos arquivos da instalação; não é necessário usar sua conta pessoal. [Serviços MySQL no Windows](https://dev.mysql.com/doc/refman/8.4/en/windows-start-service.html).

Digite a senha temporária quando solicitada. No prompt `mysql>`, defina a senha definitiva:

```sql
ALTER USER 'root'@'localhost' IDENTIFIED BY 'SUBSTITUA_PELA_SUA_SENHA';
SELECT @@port;
EXIT;
```

### Iniciar, parar, habilitar e desabilitar

Em uma nova sessão PowerShell, defina o nome do seu serviço:

```powershell
$mysqlService = 'MySQL84'
```

Execute cada comando conforme a operação desejada:

| Operação | Comando PowerShell |
|---|---|
| Iniciar agora | `Start-Service -Name $mysqlService` |
| Parar agora | `Stop-Service -Name $mysqlService` |
| Reiniciar | `Restart-Service -Name $mysqlService` |
| Ver estado e partida automática | `Get-Service -Name $mysqlService \| Select-Object Name, Status, StartType` |
| Habilitar ao ligar o computador | `Set-Service -Name $mysqlService -StartupType Automatic` |
| Permitir apenas partida manual | `Set-Service -Name $mysqlService -StartupType Manual` |
| Desabilitar a partida do serviço | `Set-Service -Name $mysqlService -StartupType Disabled` |

`Running` indica que o serviço está ativo. Alterar `StartupType` não para o processo atual: para desativá-lo por completo, execute `Stop-Service` e depois defina `Disabled`. Para reativar, defina `Manual` ou `Automatic` antes de executar `Start-Service`. [Referência de Set-Service](https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.management/set-service).

Para trocar a porta, edite `my.ini`, ajuste `port` na seção `[mysqld]` e reinicie o serviço. No exemplo acima, esse arquivo fica em `%ProgramData%\MySQL\MySQL Server 8.4\my.ini`.

Teste a conexão usando a senha definitiva e a porta configurada:

```powershell
$mysqlClient = Join-Path $env:ProgramFiles 'MySQL\MySQL Server 8.4\bin\mysql.exe'
& $mysqlClient --protocol=TCP --host=127.0.0.1 --port=3306 --user=root --password --execute="SELECT 1 AS ok, @@port AS porta;"
```

## Configurar o projeto

Na raiz do repositório, crie `.env` a partir de `.env.example` somente se ainda não existir:

```bash
# Bash
test -e .env || cp .env.example .env
```

```powershell
# PowerShell
if (!(Test-Path -LiteralPath '.env')) { Copy-Item .env.example .env }
```

Preencha com os valores do servidor já configurado:

```dotenv
MYSQL_ROOT_PASSWORD='sua_senha_definitiva'
MYSQL_PORT=3306
```

O `.env` informa como conectar; ele não muda a porta nem a senha do servidor. Use a porta que você configurou, que pode ser diferente de 3306. O arquivo é ignorado pelo Git. O usuário SQL deverá ter permissão para criar o banco quando essa funcionalidade for implementada.

Para iniciar a interface do catálogo, com Node.js e npm instalados:

```bash
npm install
npm run dev
```

Os antigos comandos `server:bash`, `server:powershell`, `server:linux` e `server:windows` foram removidos. A criação do banco do catálogo ainda não está implementada.

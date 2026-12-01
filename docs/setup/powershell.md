# Preparar o MySQL pelo PowerShell

[Desenvolvimento local](../desenvolvimento.md) · [Bash no Ubuntu](bash.md)

Este guia usa **Windows com PowerShell** e MySQL Community Server 8.4 LTS. Execute os blocos um por vez. Se aparecer um erro, resolva antes de continuar.

Você é responsável por instalar, iniciar e manter o MySQL em execução, além de informar porta e senha no `.env`. A aplicação não gerencia o servidor, conforme o [ADR 12](../adr/0012-usar-servidor-mysql-existente-e-abandonar-provisionamento-automatico.md).

## 1. Verificar se já está instalado

```powershell
Get-Command mysql.exe, mysqld.exe -ErrorAction SilentlyContinue
Get-Service -Name '*mysql*' -ErrorAction SilentlyContinue
Get-ChildItem 'C:\Program Files\MySQL' -ErrorAction SilentlyContinue
```

`mysql.exe` é o cliente de terminal; `mysqld.exe` é o servidor. A ausência no `PATH` não prova que o MySQL não está instalado. Confira também a pasta em que você o instalou e os aplicativos instalados do Windows.

Se já houver servidor configurado, siga a seção 2. Se não estiver instalado, vá para a seção 3.

## 2. Usar o servidor existente

Abra um PowerShell **como administrador** para iniciar o serviço. Troque `MySQL84` pelo nome encontrado na seção 1:

```powershell
Start-Service -Name 'MySQL84'
Get-Service -Name 'MySQL84'
```

O estado esperado é `Running`. Se a instalação for manual e não houver serviço, use seu comando de início e seu diretório de dados.

Em um PowerShell comum, ajuste o caminho abaixo para a instalação encontrada:

```powershell
$mysqlBin = 'C:\Program Files\MySQL\MySQL Server 8.4\bin'
& "$mysqlBin\mysql.exe" --version
& "$mysqlBin\mysql.exe" --no-defaults --protocol=TCP --host=127.0.0.1 --port=3306 --user=root --password
```

Use a porta configurada no servidor, que pode ser diferente de 3306. `--password` solicita a senha sem colocá-la no comando. É sua obrigação informar essa senha e a porta real no `.env`.

Se já tem senha, não precisa alterá-la: execute `SELECT @@port;`, saia com `exit` e vá para a seção 5. Para trocar a senha conhecida, use o SQL da seção 4. **Não inicialize novamente um diretório de dados existente.**

## 3. Instalar e criar um servidor novo

Na [página oficial de downloads](https://dev.mysql.com/downloads/mysql/), selecione MySQL 8.4 LTS e o **ZIP Archive para Windows x86, 64-bit**. Este fluxo usa o ZIP para criar o servidor manualmente. Se você já usou um instalador e configurou um serviço, siga a seção 2.

Instale também o Microsoft Visual C++ Redistributable x64 exigido pelo MySQL, disponível na [documentação da Microsoft](https://learn.microsoft.com/en-us/cpp/windows/latest-supported-vc-redist). A [documentação de instalação manual do MySQL](https://dev.mysql.com/doc/refman/8.4/en/windows-install-archive.html) descreve esse formato de instalação.

No PowerShell comum, substitua o caminho de `$arquivoMysql` pelo ZIP baixado:

```powershell
$arquivoMysql = "$env:USERPROFILE\Downloads\NOME-DO-ARQUIVO-MYSQL.zip"
$pastaMysql = "$env:LOCALAPPDATA\mysql-zarffe"
New-Item -ItemType Directory -Path $pastaMysql -ErrorAction Stop
Expand-Archive -LiteralPath $arquivoMysql -DestinationPath $pastaMysql -ErrorAction Stop
Get-ChildItem $pastaMysql
```

Se a pasta já existir, pare e confira seu conteúdo; não a apague para repetir o guia. A extração cria uma subpasta cujo nome contém a versão. Substitua `NOME-DA-PASTA-EXTRAIDA` pelo nome listado:

```powershell
$instalacaoMysql = "$pastaMysql\NOME-DA-PASTA-EXTRAIDA"
$mysqlBin = "$instalacaoMysql\bin"
& "$mysqlBin\mysqld.exe" --version
& "$mysqlBin\mysql.exe" --version
```

Se faltar alguma DLL ou o executável não funcionar, resolva a instalação antes de continuar.

Crie os arquivos internos **uma única vez**, em um diretório `data` novo:

```powershell
& "$mysqlBin\mysqld.exe" --no-defaults --initialize-insecure --console --basedir="$instalacaoMysql" --datadir="$instalacaoMysql\data"
```

`--initialize-insecure` cria `root` sem senha e encerra a inicialização. A porta é definida na execução seguinte. Consulte a [documentação de inicialização](https://dev.mysql.com/doc/refman/8.4/en/data-directory-initialization.html).

Inicie na porta 3306, aceitando conexões somente da própria máquina:

```powershell
& "$mysqlBin\mysqld.exe" --no-defaults --console --basedir="$instalacaoMysql" --datadir="$instalacaoMysql\data" --port=3306 --bind-address=127.0.0.1 --mysqlx=OFF
```

Espere `ready for connections`. O terminal ficará ocupado. Se a porta estiver em uso, escolha outra, como 3307, e repita esse número nas conexões e no `.env`. Se houver erro, não tente se conectar antes de resolvê-lo: pode haver outro servidor naquela porta.

## 4. Entrar pelo terminal e definir a senha

Abra outro PowerShell. Variáveis não são compartilhadas entre terminais, então ajuste novamente o caminho da pasta extraída:

```powershell
$mysqlBin = "$env:LOCALAPPDATA\mysql-zarffe\NOME-DA-PASTA-EXTRAIDA\bin"
& "$mysqlBin\mysql.exe" --no-defaults --protocol=TCP --host=127.0.0.1 --port=3306 --user=root --skip-password
```

No prompt `mysql>`, substitua a senha abaixo por uma sua e execute:

```sql
ALTER USER 'root'@'localhost' IDENTIFIED WITH caching_sha2_password BY 'Troque_por_uma_senha_forte_123!';
SELECT @@port;
exit
```

Defina a senha logo após iniciar o servidor. Para trocar uma senha existente, entre com `--password` em vez de `--skip-password` e use o mesmo SQL.

Teste uma nova conexão com senha:

```powershell
& "$mysqlBin\mysql.exe" --no-defaults --protocol=TCP --host=127.0.0.1 --port=3306 --user=root --password --execute="SELECT CURRENT_USER(), @@port;"
```

O teste deve retornar a conta autenticada e a porta escolhida.

## 5. Preencher o `.env` do projeto

No PowerShell, entre na raiz do repositório. Copie o exemplo somente se ainda não houver `.env`:

```powershell
if (-not (Test-Path .env)) {
    Copy-Item .env.example .env
}
notepad .env
```

Preencha com a senha definida e a porta retornada pelo MySQL:

```dotenv
MYSQL_ROOT_PASSWORD='Troque_por_uma_senha_forte_123!'
MYSQL_PORT=3306
```

Editar o `.env` não muda a senha nem a porta do servidor. Não publique esse arquivo. A classe `controller/MySQL.js` usa essas variáveis. Ao iniciar, o singleton cria o banco e suas tabelas pelos scripts do projeto, conforme o guia de [desenvolvimento local](../desenvolvimento.md#usar-a-classe-mysql).

A instalação manual não cadastra um serviço. Para usar o catálogo depois, defina novamente `$instalacaoMysql` e `$mysqlBin` com os caminhos da seção 3 e repita apenas o comando de início. Nunca repita `--initialize-insecure`. Para desligar normalmente, use outro PowerShell com `$mysqlBin` definido:

```powershell
& "$mysqlBin\mysqladmin.exe" --no-defaults --protocol=TCP --host=127.0.0.1 --port=3306 --user=root --password shutdown
```

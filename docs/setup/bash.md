# Preparar o MySQL pelo Bash

[Desenvolvimento local](../desenvolvimento.md) · [PowerShell no Windows](powershell.md)

Este guia usa **Ubuntu 22.04 com Bash e systemd** e MySQL Community Server 8.4 LTS. Bash também existe em outros sistemas, mas os pacotes e comandos de serviço variam. Execute os blocos um por vez e só continue se o comando anterior terminar sem erro.

Você é responsável por instalar, iniciar e manter o MySQL em execução, além de informar a porta e a senha no `.env`. A aplicação não gerencia o servidor, conforme o [ADR 12](../adr/0012-usar-servidor-mysql-existente-e-abandonar-provisionamento-automatico.md).

## 1. Verificar se já está instalado

```bash
command -v mysql
command -v mysqld
mysql --version
systemctl list-unit-files 'mysql*' 'mysqld*'
```

`mysql` é o cliente de terminal; `mysqld` é o servidor. Ter apenas o cliente não significa ter um servidor instalado. Se um comando não for encontrado, confira também instalações fora do `PATH`, como `/usr/local/mysql/bin`. A versão deve indicar MySQL, não MariaDB.

Se já houver servidor configurado, siga a seção 2. Se não houver instalação, vá para a seção 3.

## 2. Usar o servidor existente

Para um serviço chamado `mysql.service`:

```bash
sudo systemctl start mysql
sudo systemctl status mysql --no-pager
```

Se a listagem anterior mostrar outro nome, use esse nome. Se a instalação for manual e não houver serviço, use o comando de inicialização e o diretório de dados dessa instalação.

Conecte usando a porta configurada no seu servidor; aqui, o exemplo é 3306. `--password` solicita a senha sem colocá-la no comando:

```bash
mysql --no-defaults --protocol=TCP --host=127.0.0.1 --port=3306 --user=root --password
```

Se a instalação do Ubuntu autenticar `root` pelo usuário do sistema (`auth_socket`), entre com `sudo mysql` e execute o `ALTER USER` da seção 4 para habilitar a autenticação por senha. Isso muda a forma de acesso dessa conta; depois, use a senha também para administrar o servidor.

É sua obrigação informar a senha válida e a porta real no `.env`. Se já tiver uma senha configurada, não precisa alterá-la: consulte `SELECT @@port;`, saia com `exit` e vá para a seção 5. **Não inicialize novamente um diretório de dados existente.**

## 3. Instalar e criar um servidor novo

Para controlar a criação do `root` sem senha, usaremos o pacote binário `.tar.xz`. A instalação por `apt install mysql-server` pode inicializar um servidor automaticamente; nesse caso, siga a seção 2 em vez de repetir a inicialização.

Na [página oficial de downloads](https://dev.mysql.com/downloads/mysql/), selecione MySQL 8.4 LTS, Linux Generic e um arquivo `.tar.xz` compatível com sua arquitetura e versão da glibc. Confira a máquina com:

```bash
uname -m
ldd --version
```

Instale as bibliotecas para o Ubuntu 22.04:

```bash
sudo apt update
sudo apt install libaio1 libnuma1 libtinfo5 xz-utils
```

Depois do download, substitua o caminho de `arquivo_mysql` pelo arquivo baixado. Os comandos abaixo extraem os programas para sua pasta pessoal, sem executar o servidor como usuário Linux `root`. O usuário SQL `root` será criado pelo MySQL.

```bash
arquivo_mysql="$HOME/Downloads/NOME-DO-ARQUIVO-MYSQL.tar.xz"
instalacao_mysql="$HOME/mysql-zarffe"
mkdir "$instalacao_mysql"
tar -xJf "$arquivo_mysql" -C "$instalacao_mysql" --strip-components=1
export PATH="$instalacao_mysql/bin:$PATH"
mysqld --version
mysql --version
```

Se a pasta já existir, pare e confira seu conteúdo; não a apague para repetir o guia. O mesmo vale se faltarem bibliotecas ou o binário for incompatível: resolva o erro antes de continuar. A [documentação de instalação por binários](https://dev.mysql.com/doc/refman/8.4/en/binary-installation.html) detalha os requisitos.

Crie os arquivos internos do servidor **uma única vez**. O diretório `data` deve ser novo:

```bash
mysqld --no-defaults --initialize-insecure --basedir="$instalacao_mysql" --datadir="$instalacao_mysql/data"
```

`--initialize-insecure` cria `root` sem senha e encerra o processo de inicialização. A porta é definida ao iniciar o servidor, não nessa etapa. Veja a [documentação de inicialização](https://dev.mysql.com/doc/refman/8.4/en/data-directory-initialization.html).

Inicie na porta 3306, aceitando conexões apenas da própria máquina:

```bash
mysqld --no-defaults --basedir="$instalacao_mysql" --datadir="$instalacao_mysql/data" --port=3306 --bind-address=127.0.0.1 --mysqlx=OFF --socket="$instalacao_mysql/mysql.sock" --pid-file="$instalacao_mysql/mysql.pid"
```

Espere a mensagem `ready for connections`. Esse terminal ficará ocupado. Se a porta estiver em uso, escolha outra, como 3307, e use esse mesmo número nos comandos seguintes e no `.env`. Se houver erro, não prossiga tentando se conectar: você poderia acessar outro servidor.

## 4. Entrar pelo terminal e definir a senha

Com o servidor novo rodando, abra outro Bash e entre sem senha:

```bash
"$HOME/mysql-zarffe/bin/mysql" --no-defaults --protocol=TCP --host=127.0.0.1 --port=3306 --user=root --skip-password
```

No prompt `mysql>`, substitua a senha abaixo por uma sua e execute:

```sql
ALTER USER 'root'@'localhost' IDENTIFIED WITH caching_sha2_password BY 'Troque_por_uma_senha_forte_123!';
SELECT @@port;
exit
```

Defina a senha logo após iniciar o servidor. Para trocar uma senha existente, entre com `--password` em vez de `--skip-password` e use o mesmo SQL.

Teste uma nova conexão, agora com senha:

```bash
"$HOME/mysql-zarffe/bin/mysql" --no-defaults --protocol=TCP --host=127.0.0.1 --port=3306 --user=root --password --execute="SELECT CURRENT_USER(), @@port;"
```

Para uma instalação existente, use `mysql` ou seu caminho instalado. O teste deve retornar a conta autenticada e a porta escolhida.

## 5. Preencher o `.env` do projeto

No Bash, entre na raiz do repositório. Copie o exemplo apenas se ainda não houver `.env`:

```bash
if [ ! -e .env ]; then
  cp .env.example .env
fi
nano .env
```

Preencha com a senha que você definiu e a porta retornada pelo MySQL:

```dotenv
MYSQL_ROOT_PASSWORD='Troque_por_uma_senha_forte_123!'
MYSQL_PORT=3306
```

Editar o `.env` não altera a senha nem a porta do servidor. Não publique esse arquivo. A classe `controller/MySQL.js` usa essas variáveis. Ao iniciar, o singleton cria o banco e suas tabelas pelos scripts do projeto, conforme o guia de [desenvolvimento local](../desenvolvimento.md#usar-a-classe-mysql).

Na instalação manual, repita apenas o comando de início da seção 3 sempre que precisar usar o catálogo. Em um novo terminal, antes dele, defina `instalacao_mysql="$HOME/mysql-zarffe"` e execute `export PATH="$instalacao_mysql/bin:$PATH"`. Nunca repita `--initialize-insecure`. Para desligar normalmente, execute em outro terminal:

```bash
"$HOME/mysql-zarffe/bin/mysqladmin" --no-defaults --protocol=TCP --host=127.0.0.1 --port=3306 --user=root --password shutdown
```

# 3. Encapsular o servidor MySQL local na classe Server

Data: 2026-11-28

## Status

Substituído pelo [ADR 12](0012-usar-servidor-mysql-existente-e-abandonar-provisionamento-automatico.md). Mantido como histórico das tentativas anteriores.

## Contexto

O catálogo precisa iniciar seu próprio MySQL local. Essa tarefa fica no Model, mas não deve se misturar com as consultas dos produtos.

## Decisão

Vamos usar `model/Server.js` para guardar a configuração, preparar `model/server` quando estiver vazio e iniciar `mysqld` com `spawn`. O executável precisa estar instalado e disponível no PATH.

O construtor recebe o nome (`new Server('zarffe')`). A senha vem de `MYSQL_ROOT_PASSWORD` e a porta de `MYSQL_PORT`, no `.env` da raiz. O host fica em `127.0.0.1` e o usuário é sempre `root`. O caminho dos dados é resolvido a partir do arquivo da classe, sem depender da pasta onde o comando Node foi executado.

`await server.createServer()` prepara os dados, inicia o processo e configura a senha inicial. `await server.startServer()` inicia um banco já preparado. Ambos devolvem o processo filho depois da configuração inicial. Quem chamou pode solicitar o encerramento com `kill()`, se o sistema permitir.

No Windows usamos named pipe e os argumentos pedidos para esse sistema. Nos demais sistemas usamos um socket dentro da pasta de dados. A conexão inicial usa esse socket no Unix e TCP local no Windows. A classe tenta conectar novamente enquanto o MySQL ainda está iniciando, com um número limitado de tentativas.

`setRootUser()` usa uma conexão temporária sem senha. Se conseguir conectar e `hasRootUser` for falso, define a senha com um parâmetro SQL e fecha a conexão. Se o MySQL negar a autenticação, considera que a senha já foi configurada e não a altera. Outros erros continuam sendo erros: servidor desligado não prova que o root tem senha. Aqui, `hasRootUser` indica que a configuração inicial já foi feita; o usuário root em si já é criado pelo `--initialize-insecure`.

Um diretório com pelo menos uma entrada conta como não vazio (`length > 0`). A classe nunca reinicializa esse diretório. Os arquivos do banco e o `.env` ficam fora do Git; `.env.example` mostra as variáveis sem guardar uma senha real.

## Consequências

O Model passa a cuidar também do processo local do MySQL. As conexões usadas para consultar produtos serão responsabilidade de outro código; `Server` só abre a conexão de configuração inicial.

Mudar a senha no `.env` não troca a senha de um banco já configurado. A recusa da conexão sem senha também não confirma que a senha atual coincide com o `.env`.

A inicialização precisa terminar antes de subir o servidor. Se ela falhar e deixar arquivos, é preciso conferir os logs e o diretório antes de tentar novamente; a classe não apaga dados automaticamente.

O fluxo segue a [inicialização documentada pelo MySQL](https://dev.mysql.com/doc/refman/8.0/en/data-directory-initialization.html), usando a [API de promises do mysql2](https://sidorares.github.io/node-mysql2/docs/documentation/promise-wrapper) para aguardar a consulta e fechar a conexão.

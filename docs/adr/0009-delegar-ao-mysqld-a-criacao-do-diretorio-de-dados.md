# 9. Delegar ao mysqld a criacao do diretorio de dados

Data: 2026-11-29

## Status

Substituído pelo [ADR 12](0012-usar-servidor-mysql-existente-e-abandonar-provisionamento-automatico.md). Mantido como histórico das tentativas anteriores.

## Contexto

Queremos deixar o MySQL cuidar da criação da pasta dos dados e manter o código do catálogo simples. Ainda precisamos criar outro servidor na porta do `.env` quando o fluxo encontrar um serviço já ativo.

Os dados já estavam fora do projeto. O trabalho desnecessário era o JavaScript criar a pasta `data`, buscar o UID da conta `mysql` e trocar o dono dessa pasta antes de chamar o mysqld.

O mysqld cria o diretório ausente com `--initialize`. No Linux, quando executado como root com `--user=mysql`, ele também ajusta o dono. Já a escolha de um caminho diferente para cada instância continua sendo necessária: trocar a porta não faz o MySQL escolher outra pasta automaticamente, e dois servidores simultâneos não podem compartilhar os mesmos dados.

## Decisão

`createService()` passa a entregar o diretório de dados ainda inexistente para `mysqld --initialize --datadir=...`. Removemos do JavaScript a criação e a troca de dono de `data`, junto com a consulta do UID. O MySQL cria a pasta e prepara seus próprios arquivos.

Mantemos os caminhos externos já usados pelo ADR 8:

- Linux: `/var/lib/zarffe-catalog/zarffe-mysql-<porta>/data`.
- Windows: `%ProgramData%\Zarffe\mysql\zarffe-mysql-<porta>\data`.

O `--datadir` permanece explícito para separar as instâncias. Isso delega a criação dos dados ao MySQL; não significa reutilizar o diretório padrão de outra instância.

A classe prepara somente a pasta que contém a configuração e protege seus arquivos. Essas permissões continuam necessárias porque o arquivo SQL temporário contém a senha inicial. No Windows, o diretório de dados criado pelo mysqld herda as permissões dessa pasta.

A ordem de execução continua igual: `attemptConnection()` → `bootService()` e, somente no estado `already-active`, `createService()`. Após iniciar ou criar o serviço, o fluxo volta a `attemptConnection()` para validar a porta e a senha. Os scripts continuam apenas elevando privilégios e chamando o Node.

## Consequências

A classe faz menos trabalho de sistema de arquivos, sem adicionar dependências ou opções de configuração. Cada nova instância continua com sua própria porta e seus próprios dados. Diretórios e serviços existentes são preservados; essa alteração não move bancos nem migra produtos.

Se a inicialização falhar, os arquivos parciais ficam disponíveis para diagnóstico. A classe não apaga nem reinicializa esses dados automaticamente.

## Verificação

Os 41 testes de `npm test` passaram, assim como o lint dos arquivos alterados e `git diff --check`. Os testes de criação agora verificam que `data` ainda não existe quando o mysqld recebe `--initialize`, que o JavaScript não troca seu dono e que uma falha preserva arquivos parciais. Os testes do fluxo obrigatório continuam passando.

Um teste temporário com MySQL real iniciou duas instâncias ao mesmo tempo em portas diferentes. Em ambas, o próprio mysqld criou o diretório ausente; a autenticação funcionou e bancos com o mesmo nome mantiveram registros independentes. Os processos foram encerrados e os arquivos temporários removidos ao final.

O teste real usou o usuário comum e simulou o registro dos serviços e as permissões administrativas. A elevação real, a troca de dono para `mysql` e a execução no Windows não foram testadas neste ambiente.

Referências: [inicialização do diretório de dados](https://dev.mysql.com/doc/refman/8.0/en/data-directory-initialization.html) e [múltiplas instâncias na mesma máquina](https://dev.mysql.com/doc/refman/8.0/en/multiple-servers.html).

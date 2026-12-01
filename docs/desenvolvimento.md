# Desenvolvimento local

[Início](../README.md) · Anterior: [Banco de dados](banco-de-dados.md)

Hoje é possível abrir a interface inicial. A API e a integração com o MySQL ainda não estão implementadas, então o banco não é necessário para visualizar essa tela.

## Abrir a interface

Com Node.js e npm instalados, execute na raiz do repositório:

```bash
npm install
npm run dev
```

Abra o endereço mostrado pelo Vite no terminal. O resultado esperado é uma página com o botão **Zarffe-Catalog**. Para encerrar o servidor de desenvolvimento, use `Ctrl+C`.

O comando `dev` está definido no [package.json](../package.json) e inicia apenas a View. Ainda não há comando para iniciar uma API ou carregar os arquivos SQL.

## Configuração do banco para a futura integração

O projeto usará um MySQL local já instalado, configurado e em execução. A aplicação não administra esse serviço, conforme o [ADR 12](adr/0012-usar-servidor-mysql-existente-e-abandonar-provisionamento-automatico.md).

Para preparar o servidor, siga o guia da sua shell: [Bash no Ubuntu](setup/bash.md) ou [PowerShell no Windows](setup/powershell.md). Eles mostram como verificar a instalação, iniciar o servidor e configurar a senha antes de preencher o `.env`.

Quando for preparar a integração, copie [.env.example](../.env.example) para `.env` na raiz, caso esse arquivo ainda não exista, e preencha os valores do seu servidor:

```dotenv
MYSQL_ROOT_PASSWORD='sua_senha_definitiva'
MYSQL_PORT=3306
```

Use a senha já configurada para o usuário `root` e a porta real do MySQL. O `.env` apenas informa esses valores à futura conexão: não muda a senha nem a porta do servidor. Esse arquivo é ignorado pelo Git; mantenha as credenciais fora do código da interface.

Essas variáveis ainda não são consumidas pela aplicação. As portas do Vite e do Express também ainda não estão configuradas por variáveis de ambiente.

A versão necessária do MySQL, a ordem dos arquivos SQL e os limites da criação estão no guia de [Banco de dados](banco-de-dados.md#ordem-de-criação).

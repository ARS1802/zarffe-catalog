# Zarffe Catalog

Catálogo web da Zarffe, uma loja de produtos de couro. A proposta é permitir que clientes explorem bolsas, mochilas, cintos e carteiras, conhecendo seus materiais, cores e componentes.

## Estado atual

A modelagem do banco está definida nos arquivos SQL de [model/schemes](model/schemes). A interface React apresenta a Home com quatro carrosséis, a grade de produtos com “Mostrar mais”, os detalhes em modal e a tela Contato. As consultas usam os fetchers do Controller, com notificações de sucesso e erro. A classe [MySQL](controller/MySQL.js) gerencia a conexão e oferece o CRUD das oito entidades pela API local.

Inicie a API com `node controller/index.js` e a interface com `npm run dev`, depois de configurar o `.env` e iniciar o MySQL. Veja o [guia de desenvolvimento](docs/desenvolvimento.md) para os comandos de validação e as limitações atuais da paginação e dos componentes dos produtos.

## Por onde começar

Para entender o projeto, siga esta ordem:

1. [Organização do projeto](docs/arquitetura.md) — o papel de cada camada e o que já existe.
2. [Banco de dados](docs/banco-de-dados.md) — produtos, componentes e regras da modelagem atual.
3. [Desenvolvimento local](docs/desenvolvimento.md) — como abrir a interface e configurar a conexão.
4. [API local e fetchers](docs/api.md) — como iniciar a API, consultar as rotas e usá-las na View.

Para entender **por que uma escolha foi feita**, consulte o [índice de decisões de arquitetura](docs/adr/README.md). Ele separa as decisões em vigor das tentativas anteriores.

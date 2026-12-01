# Zarffe Catalog

Catálogo web da Zarffe, uma loja de produtos de couro. A proposta é permitir que clientes explorem bolsas, mochilas, cintos e carteiras, conhecendo seus materiais, cores e componentes.

## Estado atual

A modelagem do banco está definida nos arquivos SQL de [model/schemes](model/schemes). A interface React ainda mostra apenas um botão de apresentação. A classe [MySQL](controller/MySQL.js) já gerencia a conexão e oferece o CRUD das oito entidades. A API local e os fetchers já estão implementados; a consulta de produtos pela interface ainda será integrada.

## Por onde começar

Para entender o projeto, siga esta ordem:

1. [Organização do projeto](docs/arquitetura.md) — o papel de cada camada e o que já existe.
2. [Banco de dados](docs/banco-de-dados.md) — produtos, componentes e regras da modelagem atual.
3. [Desenvolvimento local](docs/desenvolvimento.md) — como abrir a interface e configurar a conexão.
4. [API local e fetchers](docs/api.md) — como iniciar a API, consultar as rotas e usá-las na View.

Para entender **por que uma escolha foi feita**, consulte o [índice de decisões de arquitetura](docs/adr/README.md). Ele separa as decisões em vigor das tentativas anteriores.

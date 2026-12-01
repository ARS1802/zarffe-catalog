# Organização do projeto

[Início](../README.md) · Próxima leitura: [Banco de dados](banco-de-dados.md)

O catálogo usa JavaScript e segue a divisão MVC: Model cuida dos dados, View apresenta a interface e Controller recebe os pedidos da interface. Essa divisão permite mudar uma tela sem precisar reescrever as consultas ao banco.

## Responsabilidades e estado atual

| Parte | Responsabilidade prevista | O que existe hoje |
| --- | --- | --- |
| Model (`model/`) | Conectar ao MySQL com `mysql2`, consultar produtos e transformar registros em objetos JavaScript que possam virar JSON. | Arquivos SQL em [schemes](../model/schemes) e [queries](../model/queries), além das [entidades e da classe CRUD](entidades.md). A classe Database e a abertura da conexão ainda não existem. |
| View (`view/`) | Mostrar os produtos usando React, com Vite para desenvolvimento. | Uma [tela inicial](../view/src/App.jsx) com um botão. Ainda não consulta produtos. |
| Controller (`controller/`) | Receber requisições HTTP pelo Express, chamar Model e responder com JSON. | A API e suas rotas ainda não foram implementadas. |

As bibliotecas estão declaradas no [package.json](../package.json), mas ter uma dependência instalada não significa que sua integração já esteja pronta.

## Como uma consulta deverá funcionar

O fluxo abaixo é o planejado; ainda não funciona de ponta a ponta:

```text
Cliente abre a View
  → fetcher envia o pedido por HTTP
  → Controller recebe o pedido
  → Model consulta o MySQL local
  → os dados voltam pelo mesmo caminho até a tela
```

Um **fetcher** é uma função ou classe que reúne o código de uma requisição HTTP. Os fetchers ficarão em `controller/fetchers/` e serão usados pela View. Apesar dessa localização, eles executarão no navegador: não devem carregar código do servidor nem a senha do banco.

O SQL e as regras dos dados ficam no Model. O Controller trata os pedidos e as respostas HTTP. A View cuida da apresentação, do carregamento e das mensagens de erro.

## Configuração prevista

- O MySQL deve estar instalado e em execução fora da aplicação. O catálogo não instala nem inicia esse servidor.
- As portas do Vite e do Express deverão vir de variáveis de ambiente. Essa configuração ainda está pendente.
- A API deverá atender localmente e permitir, via CORS, a origem da View. CORS é a regra de acesso das páginas no navegador; sozinho, não bloqueia outros programas locais.
- As credenciais do MySQL ficarão no servidor, sem serem enviadas à View.

Hoje, [npm run dev](../package.json) inicia somente o Vite. A entrada da interface é [main.jsx](../view/src/main.jsx), que monta o componente [App.jsx](../view/src/App.jsx). Veja os passos em [Desenvolvimento local](desenvolvimento.md).

As razões dessa organização estão no [ADR 2 — MVC](adr/0002-adotar-arquitetura-mvc-para-o-catalogo.md) e no [ADR 12 — MySQL existente](adr/0012-usar-servidor-mysql-existente-e-abandonar-provisionamento-automatico.md). Os relatos de implementação nesses registros descrevem a época de cada decisão.

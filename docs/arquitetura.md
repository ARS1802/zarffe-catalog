# Organização do projeto

[Início](../README.md) · Próxima leitura: [Banco de dados](banco-de-dados.md)

O catálogo usa JavaScript e segue a divisão MVC: Model cuida dos dados, View apresenta a interface e Controller recebe os pedidos da interface. Essa divisão permite mudar uma tela sem precisar reescrever as consultas ao banco.

## Responsabilidades e estado atual

| Parte | Responsabilidade prevista | O que existe hoje |
| --- | --- | --- |
| Model (`model/`) | Consultar produtos com a conexão recebida do Controller e transformar registros em objetos JavaScript que possam virar JSON. | Arquivos SQL em [schemes](../model/schemes) e [queries](../model/queries), além das [entidades e da classe CRUD](entidades.md). |
| View (`view/`) | Mostrar os produtos usando React, com Vite para desenvolvimento. | [App.jsx](../view/src/App.jsx) organiza Home, listas, modal e Contato. Os componentes usam Bootstrap e consultam os fetchers existentes. |
| Controller (`controller/`) | Gerenciar a conexão, chamar Model, receber requisições HTTP pelo Express e responder com JSON. | A classe [MySQL](../controller/MySQL.js) conecta ao servidor e delega operações ao CRUD. A [API local e os fetchers](api.md) já estão implementados. |

As bibliotecas estão declaradas no [package.json](../package.json), mas ter uma dependência instalada não significa que sua integração já esteja pronta.

## Como uma consulta funciona

Com a API e o MySQL iniciados, a interface usa este fluxo:

```text
Cliente abre a View
  → fetcher envia o pedido por HTTP
  → Controller recebe o pedido
  → Model consulta o MySQL local
  → os dados voltam pelo mesmo caminho até a tela
```

Um **fetcher** é uma função ou classe que reúne o código de uma requisição HTTP. Os fetchers ficam em `controller/fetchers/` para uso pela View. Apesar dessa localização, executam no navegador: não devem carregar código do servidor nem a senha do banco.

O SQL e as regras dos dados ficam no Model. O Controller gerencia a conexão por meio de MySQL e trata os pedidos e as respostas HTTP. A View cuida da apresentação, do carregamento e das mensagens de erro.

## Configuração local

- O MySQL deve estar instalado e em execução fora da aplicação. O catálogo não instala nem inicia esse servidor.
- As portas vêm de `VITE_PORT` e `API_PORT` ao usar a [configuração de integração](api.md#iniciar).
- A API atende localmente e permite, via CORS, as origens locais da View configuradas. CORS é a regra de acesso das páginas no navegador; sozinho, não bloqueia outros programas locais.
- As credenciais do MySQL ficam no servidor, sem serem enviadas à View.

Hoje, [npm run dev](../package.json) inicia somente o Vite. A entrada da interface é [main.jsx](../view/src/main.jsx), que monta o componente [App.jsx](../view/src/App.jsx). Veja os passos em [Desenvolvimento local](desenvolvimento.md).

As razões dessa organização estão no [ADR 2 — MVC](adr/0002-adotar-arquitetura-mvc-para-o-catalogo.md) e no [ADR 12 — MySQL existente](adr/0012-usar-servidor-mysql-existente-e-abandonar-provisionamento-automatico.md). O [ADR 18](adr/0018-gerenciar-conexao-e-acesso-ao-crud-em-controller-mysql.md) registra a conexão no Controller. Os relatos de implementação nesses registros descrevem a época de cada decisão.

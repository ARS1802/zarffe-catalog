# AGENTS.md

## Contexto:

Há uma loja de produtos de couro chamada **Zarffe**.
São vendidos, **Cintos**, **Mochilas** e **Bolsas** de **Materiais** derivados do couro, **Ferragens** de _banhos_ (cor metálica da superfície) e **Alças** de diferentes tipos.
Clientes desta loja gostam de ver as opções através da estrutura de um catálogo navegavél.

O projeto **zarffe-catalog** é um catálogo web em que os clientes podem explorar pelas opções de produtos.
Informações dos produtos estão em um `MySQL Server` iniciado localmente a qual a aplicação tem acesso raíz (root).

## Arquitetura:

**MVC (Model-View-Controller)**:

- **Model:** Implementado em `JavaScript`, modela produtos e gerencia a isntância da conexão com o `MySQL Server` através da biblioteca mysql2, assim como realiza as consultas e retornas as informações para utilização no restante de aplicação.
- **View:** Utiliza a framework `Vite`, a biblioteca `React` e a linguagem `JavaScript`. Faz requisições `HTTP` para obter dados dos produtos a API `Express` instanciada localmente. As requisições são padronizadas e encapsuladas por `controller/fetchers/Fecther.js`
- **Controller:** desenvolvido com JavaScript e `Express`, responsável por receber requisições e - com base nelas - utilizar Model para responder.

**Architecture Decision Register:**

Mudanças que afetam a arquitetura devem ser registradas utilizando a ferramenta CLI `adr`.
Entretanto, há algumas observações que você deve seguir rigorosamente ao utilizar ela:

- A linguagem deve ser voltada para um desenvolvedor muito amador cuja experiência é menos de 10 meses.
- Português brasileiro 'abrasileirado', ou seja, não tão formal.
- Títulos dos arquivos não devem conter acentos. Se houver, troque pela letra correspondente sem acento.

## Regras de funcionamento:

- Apenas a instância localhost do `vite` em View tem acesso a API `Express` que encapsula o banco de dados.
- As portas em que o localhost do Vite e Express iniciam devem estar disponíveis em variavéis de ambiente.
- View deve utilizar as requisições previamente modeladas em controller/fetchers.
- Model deve ser capaz de encapsular e desestruturar registros do banco de dados para objetos JavaScript e JSON.

## Diretrizes de desenvolvimento

- Priorizar código simples, legível e de fácil manutenção.
- Respeitar rigorosamente as responsabilidades de cada camada MVC.
- Evitar abstrações, dependências e complexidades desnecessárias.
- Manter a implementação orientada às funcionalidades propostas pelo projeto.
- Utilizar JavaScript como linguagem principal.

## Se importe com os desenvolvedores

- Somos estudantes sem experiência com as ferramentas.
- Quando possível, mantenha o código imperativo.
- Comnetários, apenas quando necessário, em linhas que exigem entendimento de conceito da ferramenta.

## Terminologia:

- **"Banco de dados" =** A instância do MySQL Server.
- **"UI", "Interface", "Página Web" =** Módulo View.
- **"Produto", "Linha", "Registro" =** Bolsa, Cinto ou Mochila e sua respectiva representação no banco de dados.
- **"Aplicação", "Projeto", "Programa" =** A ferramenta zarffe-catalog como um todo.

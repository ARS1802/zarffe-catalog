# 2. Adotar arquitetura MVC para o catálogo

Data: 2026-11-27

## Status

Aceito como arquitetura definida pelo `AGENTS.md`. Implementação ainda parcial.

## Contexto

A Zarffe precisa de um catálogo navegável de cintos, mochilas e bolsas, com informações de materiais, ferragens e alças. Os dados ficarão em um MySQL local.

O projeto já tem pastas para Model, View e Controller, mas hoje só existe uma tela React básica. Este registro documenta a arquitetura que deve orientar o desenvolvimento e as diferenças encontradas no código. Ele não significa que a API e o banco já estejam integrados.

## Decisão

Vamos seguir MVC em JavaScript, com estas responsabilidades:

| Camada | Local | Responsabilidade |
| --- | --- | --- |
| Model | `model/`, incluindo `queries/` e `schemas/` | Gerenciar a conexão com MySQL usando `mysql2`, executar consultas e transformar registros em objetos JavaScript que possam virar JSON. Concentrar as regras dos dados dos produtos. Não conhecer componentes React nem `req` e `res` do Express. |
| Controller | `controller/routes/` e entrada da API a implementar | Iniciar o Express, receber requisições, validar parâmetros HTTP, chamar o Model e responder com JSON e códigos HTTP. Não colocar SQL nas rotas. |
| View | `view/src/` | Renderizar a interface com React, cuidar de carregamento e erros e solicitar os dados pelos fetchers. Vite cuida do desenvolvimento e da geração dos arquivos do frontend. A View não acessa MySQL. |
| Cliente HTTP da View | `controller/fetchers/` | Encapsular as requisições feitas pelo navegador. A localização é a definida pelo projeto, mas esses arquivos executam no frontend: não podem importar Express, `mysql2`, Model ou credenciais. |

O fluxo previsto de consulta é:

```text
View no navegador
  -> fetcher (HTTP)
  -> rota Express (Controller)
  -> Model (consulta com mysql2)
  -> MySQL local

MySQL -> Model (objetos JavaScript) -> Controller (JSON) -> fetcher -> View
```

O Controller decide como traduzir falhas para respostas HTTP, sem devolver detalhes internos do banco. O fetcher identifica respostas de erro e a View mostra uma mensagem adequada ao cliente. O formato exato das respostas ainda precisa ser definido junto com as rotas.

### Configuração local

- As portas do Vite e do Express devem vir de variáveis de ambiente. Os nomes ainda não existem no código; `VIEW_PORT` e `API_PORT` são sugestões para a implementação.
- A configuração do Vite deve ler sua porta explicitamente e usar `strictPort`, para não trocar de porta silenciosamente e deixar a origem permitida da API desatualizada.
- A API deve escutar na interface local e configurar CORS para a origem exata da View, incluindo protocolo e porta.
- As chamadas HTTP partem do navegador que abriu a View. CORS controla o acesso das páginas no navegador; não impede chamadas de outros programas locais. Se “só a View pode acessar” exigir esse bloqueio literal, será necessário definir um mecanismo adicional de controle de acesso. CORS sozinho não cumpre essa exigência.
- A conexão e as credenciais do MySQL ficam apenas no servidor. Variáveis com prefixo `VITE_` podem chegar ao navegador, então não devem guardar senha do banco. O acesso root descrito no projeto deve ficar restrito ao ambiente local; permissões para outros ambientes precisarão de uma decisão própria.
- Ao adicionar arquivos de ambiente, ignorar arquivos com segredos no Git e fornecer um exemplo sem credenciais reais.

### Situação encontrada na análise

Análise estática em modo ORIENT, profundidade working, em 2026-11-27. O repositório ainda não tem commit (`git rev-parse HEAD` falha), então a referência é o estado local dos arquivos nessa data. Já existiam arquivos não rastreados antes desta documentação; eles foram preservados.

| Achado | Evidência e classificação | Impacto e encaminhamento |
| --- | --- | --- |
| O fluxo MVC ainda está incompleto. | SOURCE: `model/queries/`, `model/schemas/`, `controller/routes/` e `controller/fetchers/` estão vazios; `view/src/App.jsx` só renderiza um botão. | Não há consulta de produtos nem transformação de registros para objetos. Implementar uma consulta completa passando pelas três camadas antes de expandir funcionalidades. É uma lacuna de implementação, não uma mistura de camadas já comprovada. |
| Não há inicialização da API. | SOURCE: `package.json`, em `scripts`, inicia somente Vite; `main` aponta para `index.js`, que não existe. | Falta uma entrada do Express e um comando para iniciá-la. O campo `main` não impede `npm run dev`, mas aponta para uma entrada inexistente. |
| Portas por ambiente não foram implementadas. | SOURCE: `view/vite.config.js` só configura o plugin React e não há configuração de servidor Express. | O requisito do `AGENTS.md` ainda não é atendido. Configurar as duas portas e alinhar a origem permitida. |
| Fetchers no diretório Controller podem confundir os limites entre frontend e backend. | INFERRED: a localização exigida é `controller/fetchers/`, mas os arquivos ainda não existem. | Manter essa localização e respeitar a fronteira de execução descrita acima; não importar módulos do servidor nos fetchers. Não há vazamento observado no código atual. |
| Testes estão excluídos do versionamento por regras amplas. | SOURCE: `.gitignore` contém `test` e `tests`; `package.json` tem apenas um comando de teste que termina com erro. | Futuras suítes nessas pastas podem ficar fora do Git, dificultando verificar os contratos MVC. Remover essas exclusões ao adicionar testes reais. |
| Ainda falta preparar a proteção dos arquivos de ambiente. | SOURCE: `.gitignore` ignora `*.local`, mas não `.env`; nenhum arquivo de ambiente foi encontrado na análise. | Ao configurar o MySQL, evitar versionar credenciais por acidente. Nenhuma credencial exposta foi identificada nesta análise. |

### Verificação e limites

- RUNTIME: `./node_modules/.bin/vite build view --outDir /tmp/zarffe-catalog-architecture-build` terminou com código 0. Isso confirma que a View atual compila, sem confirmar o fluxo MVC.
- SOURCE: o caminho atual é `view/index.html` -> `view/src/main.jsx` -> `view/src/App.jsx`. Não há chamadas HTTP nesse caminho.
- UNKNOWN: disponibilidade, esquema e permissões reais do MySQL. Não foi feita conexão com o banco.
- Não há implementação de API ou testes reais para validar integração, restrição de origem ou respostas de erro. Não foi executado o comando de teste placeholder.

Para entender o código atual, leia nesta ordem: `package.json` (inicialização), `view/vite.config.js` (configuração), `view/index.html` (entrada), `view/src/main.jsx` (montagem do React) e `view/src/App.jsx` (tela). As pastas vazias mostram apenas a intenção de organização.

## Consequências

Cada camada terá uma responsabilidade clara: mudanças no banco ficam no Model, mudanças HTTP no Controller e mudanças visuais na View. O projeto pode continuar com um único `package.json`; não há necessidade demonstrada de separar pacotes ou adicionar abstrações.

Será preciso manter o contrato JSON consistente entre Model, Controller e fetchers. A pasta compartilhada `controller/` exige cuidado com os imports para não levar código do servidor ao navegador.

O próximo passo recomendado é implementar uma listagem de produtos de ponta a ponta, com configuração das portas e verificação dos cenários de sucesso, lista vazia e falha do banco. Este registro não altera o código executável nem resolve as pendências identificadas.

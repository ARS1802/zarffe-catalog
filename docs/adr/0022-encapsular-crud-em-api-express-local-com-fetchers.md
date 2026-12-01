# 22. Encapsular CRUD em API Express local com fetchers

Data: 2026-12-01

## Status

Aceito, com a localização da configuração do Vite substituída pelo [ADR 23](0023-centralizar-a-configuracao-do-vite-na-view.md). Dá continuidade aos ADRs 18, 19 e 21, que definem o singleton MySQL e o preparo dos schemas.

## Contexto

A classe MySQL já oferece o CRUD das oito entidades. A próxima etapa é permitir que a View faça pedidos HTTP sem conhecer SQL ou detalhes da conexão. O cliente pediu Express, um arquivo de rota por entidade e um fetcher por operação, mantendo index.js curto e o código legível.

## Decisão

Criar a API em controller/index.js, escutando somente em 127.0.0.1 na porta API_PORT. Ela usa o singleton existente e começa a atender após seu preparo. As rotas ficam em controller/routes, com caminhos no singular: material, alca, ferragem, ziper, carteira, bolsa, mochila e cinto.

Cada arquivo associa os métodos de sua entidade ao fluxo comum de cinco handlers. Esse fluxo usa apenas os métodos CRUD já existentes de MySQL. A leitura por ID localiza o registro na lista, porque o CRUD ainda não oferece filtro por ID e consultas personalizadas estão fora do escopo desta etapa.

Usar GET para listagem e leitura por ID, POST para criação, PUT para a operação chamada UPDATE e DELETE para exclusão. Enviar limit pela query string, com padrão 50. POST e PUT exigem todos os campos obrigatórios e retornam 201. PUT substitui os dados: opcionais omitidos viram null. Registro ausente retorna 404 com Not Found no JSON; conflitos retornam 409 e dados inválidos retornam 422.

Reutilizar fromRegistro, validarTipos e toJSON no servidor. Os fetchers recebem e devolvem JSON, sem importar Model no navegador. O tratamento central de erros traduz falhas de conexão para 503. A espera por uma operação tem prazo de 180 segundos, incluindo a fila do singleton.

Proteger as rotas de dados com Origin da View local e header X-API-Key, comparado a API_KEY. O preflight OPTIONS é respondido antes de validar a chave, pois o navegador só informa quais headers enviará. Rotas futuras sem acesso aos dados podem ser registradas fora desse grupo. A escuta em loopback é o que impede o acesso direto por outros dispositivos; a chave presente no navegador não é um segredo de servidor.

Manter a configuração de integração do Vite em controller/vite.config.js, reaproveitando a configuração da View. Ela define somente API_PORT e API_KEY para os fetchers e a porta VITE_PORT, com padrão 5173 e sem troca automática de porta. Isso permite manter as mudanças de implementação em controller, sem editar View ou package.json. O comando de início está no [guia da API](../api.md#iniciar).

## Consequências

A View pode chamar getBolsa, postBolsa e os outros fetchers com argumentos simples. O endereço, os headers e a leitura das respostas ficam centralizados em Fetcher.js. Os campos, retornos e comandos de início estão no [guia da API](../api.md).

GET por ID ainda carrega a lista inteira. O timeout HTTP não cancela SQL já enfileirado ou enviado, portanto uma gravação pode terminar depois de um 503. Não há repetição automática. As associações entre entidades continuam fora destas rotas, e as exclusões mantêm as cascatas existentes no CRUD.

Nenhum teste é criado ou executado nesta etapa, por solicitação expressa do cliente. A integração da tela permanece para uma próxima etapa.

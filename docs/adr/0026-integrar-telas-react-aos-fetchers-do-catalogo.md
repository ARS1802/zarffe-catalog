# 26. Integrar telas React aos fetchers do catalogo

Data: 2026-12-02

## Status

Aceito.

## Contexto

A View só mostrava um botão. Precisamos navegar pelas quatro coleções, abrir os detalhes dos produtos e mostrar os contatos da Zarffe. Os fetchers já existem no Controller, e essa entrega não pode mudar o backend.

## Decisão

Montar as telas em `view/src/screen` e os componentes em `view/src/components`, com React e Bootstrap. `App.jsx` guarda a tela atual, o produto aberto e a fila de notificações.

Usar a parte da URL que começa com `#` para navegar: `#/`, `#/contato` e `#/produtos/bolsa`, por exemplo. Assim os botões de voltar e avançar do navegador funcionam sem instalar outra biblioteca nem criar rotas no servidor.

O arquivo `catalogo.js` reúne os nomes das coleções, suas imagens e os fetchers já existentes. O hook `useProdutos` cuida do estado de carregamento usado pelos carrosséis e pela grade. Ele não cria requisições: chama os fetchers do Controller, que usam `Fetcher.js`.

Pedir até 15 produtos por carrossel e 24 na grade. Como a API só aceita `limit`, cada clique em “Mostrar mais” aumenta o limite em 16 e substitui a lista pela resposta completa. Por exemplo: 24, 40 e 56. Isso evita repetir cards, mas ainda transfere os registros anteriores.

No modal, buscar Material, Alça, Ferragem e Zíper somente quando o produto trouxer o respectivo ID. Manter as notificações na ordem em que chegam, até o usuário fechar cada uma pelo X. A tela Contato usa os dados estáticos fornecidos pelo responsável pela loja.

## Consequências

O fluxo fica todo na View e reutiliza as dependências instaladas. O backend, o banco e as regras de acesso continuam iguais. As fotos são ilustrativas e vêm dos arquivos `.jpeg` disponíveis nos assets.

Quando a API oferecer paginação com deslocamento ou cursor, será possível pedir só os próximos 16 registros. Hoje, quando a última resposta tem exatamente o tamanho do limite, uma consulta extra é necessária para descobrir que a coleção terminou.

Os vínculos das tabelas intermediárias ainda não chegam pela API. Sem esses IDs, a View não tem como consultar os componentes correspondentes e não mostra seus accordions. Também não assume um gênero para mochilas, porque essa entidade não tem esse campo.

Respostas que chegam depois de sair de uma tela ou fechar o modal são ignoradas pela interface. Isso não cancela a requisição, pois os fetchers atuais não recebem um sinal de cancelamento. Em desenvolvimento, o StrictMode do React pode repetir as consultas iniciais, mas só o efeito ativo atualiza a tela e gera notificações.

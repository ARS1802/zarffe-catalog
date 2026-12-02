# 27. Gerar dados mock em lotes no setup

Data: 2026-12-02

## Status

Aceito. Complementa os ADRs 13 e 25.

## Contexto

O experimento precisa de 10 milhões de produtos em cada uma das quatro tabelas. Criar todos os objetos de uma vez gastaria muita memória. Os nomes vêm dos textos em mock e combinam nome, ocasião e estilo; 50 caracteres não bastam para várias combinações.

## Decisão

Manter leitura dos textos, sorteios e composição em mock/compose.js. O final de controller/setup.js chama a carga só quando MYSQL_MOCK_DATA é exatamente 1, depois de conectar e preparar os schemas. Usar a conexão existente e INSERT com vários registros por consulta, sem passar pelo CRUD de um registro por vez.

Criar os componentes primeiro e guardar seus IDs. Inserir produtos em lotes de até 1.000, cada lote com seus vínculos na mesma transação. Calcular os IDs reservados pelo INSERT simples usando o primeiro ID retornado e o auto_increment_increment da sessão. Não desativar chaves estrangeiras. A carga usa os schemas do projeto, sem triggers que alterem IDs.

Ampliar nome para VARCHAR(200) nos quatro schemas e nas validações das entidades. Durante a carga mock, consultar as colunas existentes e ampliar as menores que 200. Disponibilizar também um script SQL para quem quiser atualizar um banco existente sem carregar dados mock. Validar os textos antes da carga, sem cortar nomes.

## Consequências

A carga adiciona 40 milhões de produtos mais componentes e vínculos a cada início com a opção ativa. A API aguarda tudo terminar. O consumo de memória não cresce junto com a quantidade total de produtos, mas o banco precisa de espaço e tempo para armazená-los.

Uma falha desfaz o lote atual; os anteriores continuam gravados. Não há retomada nem remoção automática. Depois do experimento, mudar a opção para 0 evita uma nova carga. Com mock desativado, a inicialização segue o fluxo anterior.

Correção em 2026-12-02: antes da carga mock, verificar também se ferragem.nome existe e adicionar a coluna opcional VARCHAR(255) quando ausente. CREATE TABLE IF NOT EXISTS não atualiza tabelas antigas; a adição mantém os registros existentes e não se repete nas próximas cargas.

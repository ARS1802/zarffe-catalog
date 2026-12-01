/**
 * Envia uma requisição para a API local e devolve a resposta convertida de JSON
 * para JavaScript. O retorno é uma Promise: use await dentro de uma função async
 * para esperar pelos dados antes de trabalhar com eles.
 *
 * Os exemplos abaixo mostram as chamadas usadas pelos fetchers de cada entidade.
 * Na View, prefira os fetchers prontos, como getMaterial e postMaterial, em vez
 * de repetir essas chamadas. A API precisa estar iniciada e a View deve rodar
 * com npm run dev, com API_PORT e API_KEY preenchidos no .env.
 *
 * Argumentos:
 * - caminho: rota começando com "/", sem o endereço do servidor ou a porta.
 * - metodo: método HTTP. Quando omitido, usa "GET" para consultar dados.
 * - dados: objeto JavaScript enviado no corpo da requisição, usado em POST e
 *   PUT. Não use JSON.stringify aqui: requisitar já faz essa conversão e define
 *   o Content-Type. Para GET, passe filtros na URL e não envie esse argumento.
 *
 * Exemplo 1 — listar materiais com GET:
 *
 *   const materiais = await requisitar("/material");
 *   console.log(materiais);
 *
 * A resposta é um array de registros. Sem informar limit, a API retorna até
 * 50 materiais. Para pedir até dez, coloque o limite na query string, que é
 * a parte da URL depois do ponto de interrogação:
 *
 *   const limite = 10;
 *   const primeirosMateriais = await requisitar(
 *     `/material?limit=${encodeURIComponent(limite)}`
 *   );
 *
 * Exemplo 2 — buscar um material pelo ID:
 *
 *   const id = 1;
 *   const material = await requisitar(`/material/${encodeURIComponent(id)}`);
 *   console.log(material.cor);
 *
 * Nesse caso, a resposta é um objeto, não um array. O ID deve existir no banco;
 * caso contrário, a API responde com erro 404. encodeURIComponent prepara o
 * valor para entrar na URL, mas não verifica se ele é um ID válido.
 *
 * Exemplo 3 — criar um material com POST:
 *
 *   const novoMaterial = await requisitar("/material", "POST", {
 *     cor: "Marrom",
 *     descricao: "Couro liso",
 *   });
 *   console.log(novoMaterial.id);
 *
 * cor e descricao são campos obrigatórios de Material. O objeto vai diretamente
 * no terceiro argumento, sem embrulhar em { dados: ... }. Não envie id no corpo:
 * o banco gera esse valor, e a API devolve o registro criado com o ID.
 *
 * Exemplo 4 — atualizar o material criado no exemplo anterior com PUT:
 *
 *   const materialAtualizado = await requisitar(
 *     `/material/${encodeURIComponent(novoMaterial.id)}`,
 *     "PUT",
 *     { cor: "Preto", descricao: "Couro liso" }
 *   );
 *   console.log(materialAtualizado.cor);
 *
 * O ID fica na URL, e os dados ficam no corpo. Envie todos os campos obrigatórios,
 * mesmo que queira alterar apenas a cor. Nas entidades com campos opcionais,
 * omitir um desses campos no PUT substitui seu valor anterior por null.
 *
 * Exemplo 5 — excluir o material criado no exemplo 3 com DELETE:
 *
 *   const resultado = await requisitar(
 *     `/material/${encodeURIComponent(novoMaterial.id)}`,
 *     "DELETE"
 *   );
 *   console.log(resultado.excluido); // true quando a exclusão deu certo.
 *
 * DELETE não precisa do terceiro argumento. A resposta contém id e excluido.
 * Essa chamada exclui o registro do banco; não é só uma remoção da tela.
 *
 * Exemplo 6 — tratar uma falha sem interromper o restante da interação:
 *
 *   try {
 *     const material = await requisitar("/material/1");
 *     console.log(material);
 *   } catch (erro) {
 *     if (erro.status === 404) {
 *       console.log("Não encontramos esse material.");
 *     } else {
 *       console.error("Não foi possível consultar o material:", erro.message);
 *     }
 *   }
 *
 * Quando a API responde com erro em JSON, requisitar lança um Error com a
 * mensagem recebida e o status HTTP. erro.codigo também pode estar disponível,
 * se a API informar um código. Falhas de rede, configuração ou leitura do JSON
 * também chegam ao catch, mas não recebem status e codigo por esta função.
 * O retorno de sucesso já está convertido: não chame .json() nele novamente.
 */
export async function requisitar(caminho, metodo = "GET", dados) {
  const porta = import.meta.env.API_PORT;
  const chave = import.meta.env.API_KEY;
  if (!porta || !chave) {
    throw new Error("Confira API_PORT e API_KEY no .env e inicie a View com npm run dev.");
  }
  const opcoes = {
    method: metodo,
    headers: { Accept: "application/json", "X-API-Key": chave },
  };
  if (dados !== undefined) {
    opcoes.headers["Content-Type"] = "application/json";
    opcoes.body = JSON.stringify(dados);
  }
  const resposta = await fetch(`http://127.0.0.1:${porta}${caminho}`, opcoes);
  const resultado = await resposta.json();
  if (!resposta.ok) {
    const erro = new Error(resultado.erro ?? "Falha na requisição.");
    erro.status = resposta.status;
    erro.codigo = resultado.codigo;
    throw erro;
  }
  return resultado;
}

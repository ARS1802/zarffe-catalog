import { after, before, test } from "node:test";
import assert from "node:assert/strict";
import { fileURLToPath } from "node:url";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { createServer } from "vite";
import react from "@vitejs/plugin-react";

let vite;
let catalogo;
let ProdutoCard;
let Acordions;
let Toast;
let Contato;

before(async () => {
  vite = await createServer({
    root: fileURLToPath(new URL("../", import.meta.url)),
    configFile: false,
    cacheDir: "../node_modules/.vite-view-tests",
    plugins: [react()],
    server: { middlewareMode: true, watch: null },
    define: {
      "import.meta.env.API_PORT": '"3000"',
      "import.meta.env.API_KEY": '"chave-de-teste"',
    },
  });
  catalogo = await vite.ssrLoadModule("/src/catalogo.js");
  ProdutoCard = (await vite.ssrLoadModule("/src/components/ProdutoCard.jsx"))
    .default;
  Acordions = (await vite.ssrLoadModule("/src/components/Acordions.jsx"))
    .default;
  Toast = (await vite.ssrLoadModule("/src/components/Toast.jsx")).default;
  Contato = (await vite.ssrLoadModule("/src/screen/Contato.jsx")).default;
});

after(async () => {
  await vite?.close();
});

test("as quatro coleções usam os fetchers com limites de 15, 24 e 40", async (contexto) => {
  const chamadas = [];
  contexto.mock.method(globalThis, "fetch", async (url, opcoes) => {
    chamadas.push({ url, opcoes });
    return new Response(JSON.stringify([{ id: 1, nome: "Modelo de teste" }]));
  });
  for (const categoria of catalogo.categorias) {
    for (const limite of [15, 24, 40]) {
      const resposta = await categoria.buscar(limite);
      assert.equal(resposta[0].id, 1);
      assert.equal(
        chamadas.at(-1).url,
        `http://127.0.0.1:3000/${categoria.id}?limit=${limite}`,
      );
      assert.equal(chamadas.at(-1).opcoes.method, "GET");
    }
  }
  assert.equal(chamadas.length, 12);
});

test("erros do backend preservam a mensagem para a notificação", async (contexto) => {
  contexto.mock.method(
    globalThis,
    "fetch",
    async () =>
      new Response(JSON.stringify({ erro: "MySQL indisponível." }), {
        status: 503,
      }),
  );
  await assert.rejects(catalogo.categorias[0].buscar(15), {
    message: "MySQL indisponível.",
    status: 503,
  });
});

test("cards usam a imagem da coleção, escapam o nome e não inventam gênero", () => {
  for (const categoria of catalogo.categorias) {
    const html = renderToStaticMarkup(
      createElement(ProdutoCard, {
        categoria,
        produto: { id: 1, nome: "Modelo <especial>", genero: null },
        onSelecionar() {},
      }),
    );
    assert.ok(html.includes(categoria.imagem));
    assert.ok(html.includes("Modelo &lt;especial&gt;"));
    assert.ok(html.includes("Gênero não informado"));
    assert.ok(html.includes('type="button"'));
  }
});

test("accordions preservam campos vazios, zero e falso sem injetar HTML", () => {
  const html = renderToStaticMarkup(
    createElement(Acordions, {
      aspectos: [{ campo: "material_id", titulo: "Material" }],
      estados: {
        material_id: {
          dados: {
            id: 1,
            descricao: "<script>exemplo</script>",
            cor: null,
            quantidade: 0,
            disponivel: false,
          },
        },
      },
      onTentarNovamente() {},
    }),
  );
  assert.ok(html.includes("&lt;script&gt;exemplo&lt;/script&gt;"));
  assert.ok(html.includes("Não informado"));
  assert.ok(html.includes("<dd>0</dd>"));
  assert.ok(html.includes("<dd>Não</dd>"));
  assert.ok(!html.includes("Código da alça"));
});

test("notificações ficam na ordem de chegada e têm fechamento individual", () => {
  const html = renderToStaticMarkup(
    createElement(Toast, {
      avisos: [
        {
          id: 1,
          tipo: "sucesso",
          titulo: "Bolsas",
          mensagem: "Primeira resposta",
        },
        {
          id: 2,
          tipo: "erro",
          titulo: "Material",
          mensagem: "Segunda resposta",
        },
      ],
      onFechar() {},
    }),
  );
  assert.ok(
    html.indexOf("Primeira resposta") < html.indexOf("Segunda resposta"),
  );
  assert.ok(html.includes("Fechar notificação: Bolsas"));
  assert.ok(html.includes("Fechar notificação: Material"));
  assert.ok(html.includes('role="status"'));
  assert.ok(html.includes('role="alert"'));
});

test("Contato publica os links e o endereço fornecidos pela loja", () => {
  const html = renderToStaticMarkup(createElement(Contato));
  assert.ok(html.includes('href="https://wa.me/558597820948"'));
  assert.ok(html.includes('href="mailto:usezarffe@gmail.com"'));
  assert.ok(html.includes('href="https://www.instagram.com/zarffe_/"'));
  assert.ok(html.includes("Centro Fashion · Setor Azul"));
  assert.ok(html.includes("Rua 25 de Março, 1106"));
});

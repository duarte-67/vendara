# VENDARA — Inteligência que vende

Assistente de compras com IA. Site estático (GitHub Pages) com chat que indica produtos do
Mercado Livre, Shopee e Amazon usando links de afiliado.

## Arquivos que você edita
- `data/catalog.json` — produtos. Cole seu link de afiliado em `links.ml`, `links.shopee`, `links.amazon`.
  Sem link, o botão abre a busca da loja (sem comissão).
- `config.js` — WhatsApp, código de afiliado da Amazon e endereço do servidor de IA.

## Publicar no GitHub Pages
Settings > Pages > Source: "Deploy from a branch" > Branch: `main` / `(root)`.

## Testar no computador
Não abra o `index.html` com duplo clique (o catálogo não carrega). Rode `python3 -m http.server` na pasta e abra http://localhost:8000.

## Roadmap
1. Catálogo com links de afiliado reais (começar por 30–50 produtos mais procurados).
2. Servidor de IA (Cloudflare Worker) para o chat entender pedidos livres. Chave da IA fica só no servidor.
3. WhatsApp pela API oficial da Meta, usando o mesmo servidor.
4. Integrar APIs das lojas (Shopee, Amazon Creators API, Mercado Livre) para preço e estoque atuais.
5. Medir: cliques por loja, buscas sem resultado, conversas no WhatsApp.

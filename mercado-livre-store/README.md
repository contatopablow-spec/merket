# Mercado Livre Store Demo

Projeto full stack com vitrine estilo Mercado Livre, pagina de produto, checkout em etapas, painel admin e backend Express para configuracao da loja e integracao Pix via PortaPay.

## O que esta pronto

- Home/store com hero, categorias, secoes de produtos e ofertas.
- Pagina de produto com galeria, vendedor, frete, reviews, perguntas e CTA de compra.
- Checkout com entrega, data, pagamento, faturamento, revisao e etapa final de Pix.
- Painel admin para personalizar logo, banners, categorias, produtos, rodape e configuracoes de pagamento.
- API Express com busca de itens, detalhes de produto, uploads, configuracao da loja e endpoints de pagamento/postback.

## Estrutura

- `src/`: frontend React.
- `api/`: backend Express e armazenamento local.

## Como executar

```bash
npm install
npm run start:api
npm start
```

- Frontend: `http://localhost:3000`
- API: `http://localhost:8000`
- Admin: `http://localhost:3000/admin`

## Scripts

```bash
npm start
npm run start:api
npm run build
npm test -- --watchAll=false
```

## Observacoes

- O backend le a porta a partir de `api/.env`.
- Uploads e configuracoes persistidas localmente ficam fora do Git por padrao.
- Quando nao existe configuracao salva no backend, a loja carrega dados padrao de demonstracao.

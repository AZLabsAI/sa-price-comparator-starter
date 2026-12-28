<p>
  <a href="https://azlabs.ai/products/grocery-api">
    <img src="https://azlabs.ai/brand/cobalt/symbol-round-512.png" alt="AZ Labs" width="96" height="96" />
  </a>
</p>

# SA Grocery Price Comparator Starter

A cloneable **Next.js App Router + TypeScript + Tailwind CSS** starter kit wired to the live **[AZ Labs Grocery Data API](https://azlabs.ai/products/grocery-api)** (`https://azlabs.ai/api/v1/grocery`).

Compare real-time shelf prices, loyalty-card discounts (**Xtra Savings**, **Smart Shopper**, **WRewards**), unit prices (`R/100g`, `R/100ml`), stock status, and promotions across **Pick n Pay, Checkers Sixty60, Woolworths, Shoprite, and Makro** across all 9 South African provinces.

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2FAZLabsAI%2Fsa-price-comparator-starter&env=GROCERY_API_KEY%2CGROCERY_STARTER_PASSWORD&envDescription=Free+API+key+from+AZ+Labs+Dashboard+%28https%3A%2F%2Fazlabs.ai%2Fdashboard%29&envLink=https%3A%2F%2Fazlabs.ai%2Fdashboard&project-name=sa-price-comparator&repository-name=sa-price-comparator)

> **Works immediately with zero config:** When `GROCERY_API_KEY` is unset, the app automatically runs in **Demo Mode** with realistic South African sample snapshots and a clear setup banner — so Vercel previews look great right away.

---

## Features

- **Server-side API Proxy (`/api/compare` & `/api/stores`)** — Keeps `GROCERY_API_KEY` strictly on the server and forwards `X-AZL-RateLimit-Limit`, `X-AZL-RateLimit-Remaining`, `X-AZL-Monthly-Remaining`, and `X-AZL-Credits-Refunded` headers to the UI.
- **9 South African Provinces (`area`)** — Supports `western-cape`, `gauteng`, `kwazulu-natal`, `eastern-cape`, `free-state`, `limpopo`, `mpumalanga`, `north-west`, and `northern-cape`, showing each retailer's `locations` provenance (exact vs reference store).
- **Accurate Stock vs Price Semantics** — Highlights confirmed in-stock winners (`cheapestStores`) and calls out when an unconfirmed-stock retailer (`lowestPriceStores`, e.g. Shoprite or Woolworths) lists an even lower price.
- **Loyalty & Unit-Price Intelligence** — Surfaces `memberPrice` (Xtra Savings / Smart Shopper / WRewards), `unitPrice.label` (`R/100g` or `R/100ml`), promo pills, rand savings (`saving`), and direct retailer buy links (`url`).
- **Quick-Pick SA Staples** — 1-tap comparisons for Clover Milk 2L, Albany White Bread, Coca-Cola 2L, Jungle Oats 1kg, Koo Baked Beans, Jacobs Krönung 200g, Tastic Rice 2kg, and Extra Large Eggs 18.

---

## Quick Start (Local)

1. **Clone & install**

```bash
git clone https://github.com/AZLabsAI/sa-price-comparator-starter.git
cd sa-price-comparator-starter
npm install
```

2. **Add your free AZ Labs API key**

Get a free key at [https://azlabs.ai/dashboard](https://azlabs.ai/dashboard), then copy `.env.example`:

```bash
cp .env.example .env.local
```

Set `GROCERY_API_KEY` and a separate `GROCERY_STARTER_PASSWORD` in `.env.local` (or leave it empty to explore Demo Mode).

3. **Run locally**

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

4. **Typecheck, test & build**

```bash
npm run typecheck
npm test
npm run build
```

---

## One-Click & Multi-Cloud Deployment

### Vercel (1-Click Recommended)

Click the button below and paste your `GROCERY_API_KEY` when prompted:

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2FAZLabsAI%2Fsa-price-comparator-starter&env=GROCERY_API_KEY%2CGROCERY_STARTER_PASSWORD&envDescription=Free+API+key+from+AZ+Labs+Dashboard+%28https%3A%2F%2Fazlabs.ai%2Fdashboard%29&envLink=https%3A%2F%2Fazlabs.ai%2Fdashboard&project-name=sa-price-comparator&repository-name=sa-price-comparator)

### Netlify

1. Import `AZLabsAI/sa-price-comparator-starter` in Netlify.
2. Build command: `npm run build` (Netlify auto-detects Next.js App Router).
3. Add `GROCERY_API_KEY` and `GROCERY_STARTER_PASSWORD` under **Site configuration → Environment variables**.

### Cloudflare Workers / Pages

1. Connect the repo in Cloudflare Workers & Pages (or deploy with `@opennextjs/cloudflare`).
2. Set `GROCERY_API_KEY` as a Worker secret (`npx wrangler secret put GROCERY_API_KEY`).

---

## Project Structure

```text
src/
├── app/
│   ├── api/
│   │   ├── compare/route.ts    # Server-side proxy for GET /api/v1/grocery/compare
│   │   └── stores/route.ts     # Server-side proxy for GET /api/v1/grocery/stores
│   ├── globals.css
│   ├── layout.tsx
│   └── page.tsx
├── components/
│   └── PriceComparator.tsx     # Interactive comparison UI + quota indicator
└── lib/grocery/
    ├── client.ts               # Typed API client, header parser & ZAR formatters
    ├── client.test.ts          # Vitest unit tests
    ├── demo.ts                 # SA demo snapshot fallback when key is unset
    └── types.ts                # OpenAPI 3.1 response types & 9 SA provinces
```

---

## API Reference & Pricing

- Production API Base URL: `https://azlabs.ai/api/v1/grocery`
- Free API Keys: [https://azlabs.ai/dashboard](https://azlabs.ai/dashboard)
- Interactive Docs & Pricing: [https://azlabs.ai/products/grocery-api](https://azlabs.ai/products/grocery-api)

## South Africa API & Dataset Links

- [South Africa Grocery Price API](https://azlabs.co.za/products/grocery-api/za) — live ZAR pricing across South African retailers
- [South Africa Grocery Basket Index](https://azlabs.co.za/groceries/basket-index/za) — tracked South African staple basket prices
- [South Africa Grocery Price API Guide](https://azlabs.co.za/guides/south-africa-grocery-price-api-guide) — integration guide for South African grocery price data
- [AZ Labs Grocery Datasets](https://azlabs.ai/groceries/datasets) — downloadable basket snapshots and open datasets
- Retailer API pages: [Checkers](https://azlabs.co.za/products/grocery-api/checkers), [Pick n Pay](https://azlabs.co.za/products/grocery-api/pick-n-pay), [Woolworths](https://azlabs.co.za/products/grocery-api/woolworths), [Makro](https://azlabs.co.za/products/grocery-api/makro), [Shoprite](https://azlabs.co.za/products/grocery-api/shoprite), and [SPAR](https://azlabs.co.za/products/grocery-api/spar)

## License

MIT — see [LICENSE](./LICENSE).

## Live access

Use a server-only `GROCERY_API_KEY` and a different, random `GROCERY_STARTER_PASSWORD` of at least 16 characters. Enter only the starter password in the app over HTTPS. It stays in memory and travels in the `X-Starter-Password` header. Never place the API key in a public environment variable or share it with clients.

Each running proxy instance allows 10 live requests per minute and 40 units per UTC day. Authentication attempts are capped separately. Upstream calls time out after 8 seconds and redirects are blocked. These in-memory counters reset on restart and do not coordinate serverless workers. Before opening access to other users, add individual authentication and a shared atomic quota at the gateway. Use a dedicated, low-quota API key.

The comparison uses confirmed in-stock shelf prices. Member offers appear separately. A partial response has no savings figure. Each live comparison and store metadata request uses one local unit.

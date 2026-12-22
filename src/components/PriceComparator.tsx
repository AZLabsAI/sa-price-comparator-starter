"use client";

import { useCallback, useEffect, useMemo, useState, type FormEvent } from "react";
import {
  AlertCircle,
  Award,
  CheckCircle2,
  ExternalLink,
  Gauge,
  Info,
  MapPin,
  RefreshCw,
  Search,
  Sparkles,
  Store,
  Tag,
} from "lucide-react";
import {
  cheapestDiffersFromLowest,
  effectivePrice,
  formatZar,
  loyaltyProgramName,
  sortOffersByEffectivePrice,
  storeDisplayName,
} from "@/lib/grocery/client";
import {
  priceEvidence,
  AREAS,
  DEFAULT_AREA,
  QUICK_STAPLES,
  RETAILER_META,
  type AreaSlug,
  type CompareMatch,
  type CompareOffer,
  type ProxyComparePayload,
  type ProxyStoresPayload,
  type StoreSlug,
} from "@/lib/grocery/types";

interface PriceComparatorProps {
  initialApiKeyConfigured: boolean;
}

function stockBadge(offer: CompareOffer) {
  const state = offer.stockState ?? (offer.inStock ? "in_stock" : "unknown");
  if (state === "in_stock") {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-xs font-medium text-emerald-700 ring-1 ring-inset ring-emerald-600/20">
        <CheckCircle2 className="h-3 w-3" />
        In stock
      </span>
    );
  }
  if (state === "out_of_stock") {
    return (
      <span className="inline-flex items-center rounded-full bg-rose-50 px-2 py-0.5 text-xs font-medium text-rose-700 ring-1 ring-inset ring-rose-600/20">
        Out of stock
      </span>
    );
  }
  return (
    <span className="inline-flex items-center rounded-full bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-600 ring-1 ring-inset ring-slate-300/70">
      Stock unconfirmed
    </span>
  );
}

function MatchCard({
  match,
  locations,
}: {
  match: CompareMatch;
  locations?: ProxyComparePayload["data"]["locations"];
}) {
  const sortedOffers = useMemo(() => sortOffersByEffectivePrice(match.offers), [match.offers]);
  const cheapestSet = useMemo(() => new Set(match.cheapestStores), [match.cheapestStores]);
  const lowestSet = useMemo(() => new Set(match.lowestPriceStores), [match.lowestPriceStores]);
  const showLowestStockCaveat = cheapestDiffersFromLowest(match);

  const cheapestLabel =
    match.cheapestStores.length > 0
      ? match.cheapestStores.map((slug) => storeDisplayName(slug)).join(" & ")
      : "";

  return (
    <article className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-sm transition-shadow hover:shadow-md">
      <div className="flex flex-col gap-3 border-b border-slate-100 bg-slate-50/70 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0 space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-lg font-semibold tracking-tight text-slate-900">{match.name}</h2>
            {match.size && (
              <span className="rounded-md bg-white px-2 py-0.5 text-xs font-medium text-slate-600 ring-1 ring-slate-200">
                {match.size}
              </span>
            )}
            {match.matchedBy && (
              <span className="rounded-md bg-slate-900/5 px-2 py-0.5 text-[11px] font-medium text-slate-600">
                Matched by {match.matchedBy}
              </span>
            )}
          </div>
          {cheapestLabel && (
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-600">
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-600 px-2.5 py-0.5 font-semibold text-white">
                <Award className="h-3.5 w-3.5" />
                Cheapest confirmed: {cheapestLabel}
              </span>
              {showLowestStockCaveat && (
                <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-0.5 font-medium text-amber-800 ring-1 ring-amber-200">
                  <Info className="h-3 w-3" />
                  Lowest listed price includes unconfirmed stock at{" "}
                  {match.lowestPriceStores.map((slug) => storeDisplayName(slug)).join(", ")}
                </span>
              )}
            </div>
          )}
        </div>

        {typeof match.saving === "number" && match.saving > 0 && (
          <div className="shrink-0 rounded-xl bg-emerald-50 px-3.5 py-2 text-right ring-1 ring-inset ring-emerald-600/20">
            <div className="text-[11px] font-medium uppercase tracking-wider text-emerald-700">
              Max Saving
            </div>
            <div className="text-lg font-bold tabular-nums text-emerald-800">
              Save {formatZar(match.saving)}
            </div>
          </div>
        )}
      </div>

      <div className="divide-y divide-slate-100">
        {sortedOffers.map((offer) => {
          const meta = RETAILER_META[offer.store as StoreSlug];
          const isCheapestConfirmed = cheapestSet.has(offer.store);
          const isLowestUnconfirmed = !isCheapestConfirmed && lowestSet.has(offer.store);
          const effective = effectivePrice(offer);
          const hasMemberDiscount =
            typeof offer.memberPrice === "number" &&
            typeof offer.price === "number" &&
            offer.memberPrice < offer.price;
          const locationInfo = locations?.[offer.store];
          const buyHref = offer.url ?? offer.retailerUrl ?? null;

          return (
            <div
              key={`${offer.store}-${offer.productId}`}
              className={`flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center sm:justify-between ${
                isCheapestConfirmed ? "bg-emerald-50/40" : ""
              }`}
            >
              <div className="min-w-0 flex-1 space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
                      meta ? `${meta.badgeBg} ${meta.badgeText}` : "border-slate-200 bg-slate-100 text-slate-800"
                    }`}
                  >
                    <span className={`h-2 w-2 rounded-full ${meta?.dotColor ?? "bg-slate-500"}`} />
                    {offer.storeName || storeDisplayName(offer.store)}
                  </span>

                  {isCheapestConfirmed && (
                    <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[11px] font-semibold text-emerald-800">
                      Best in-stock price
                    </span>
                  )}
                  {isLowestUnconfirmed && (
                    <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[11px] font-semibold text-amber-800">
                      Lowest shelf price
                    </span>
                  )}
                  {stockBadge(offer)}
                </div>

                <p className="text-sm font-medium text-slate-800">{offer.name}</p>
                <p className="text-xs text-slate-600">{priceEvidence(offer, locationInfo)}</p>

                <div className="flex flex-wrap items-center gap-2">
                  {hasMemberDiscount && (
                    <span className="inline-flex items-center gap-1 rounded-md bg-violet-50 px-2 py-0.5 text-xs font-semibold text-violet-800 ring-1 ring-violet-200">
                      <Sparkles className="h-3 w-3" />
                      {loyaltyProgramName(offer.store)}: {formatZar(offer.memberPrice)}
                    </span>
                  )}

                  {offer.unitPrice?.label && (
                    <span className="rounded-md bg-slate-100 px-2 py-0.5 text-xs font-medium tabular-nums text-slate-600">
                      {offer.unitPrice.label}
                    </span>
                  )}

                  {offer.promotions.map((promo, index) => (
                    <span
                      key={`${promo}-${index}`}
                      className="inline-flex items-center gap-1 rounded-md bg-amber-50 px-2 py-0.5 text-xs font-medium text-amber-800 ring-1 ring-amber-200/80"
                    >
                      <Tag className="h-3 w-3" />
                      {promo}
                    </span>
                  ))}
                </div>

                {locationInfo && (
                  <p className="text-xs text-slate-500">
                    Priced at: {locationInfo.label}
                    {!locationInfo.exact && " · reference store"}
                  </p>
                )}
              </div>

              <div className="flex items-center justify-between gap-4 sm:flex-col sm:items-end sm:justify-center">
                <div className="text-left sm:text-right">
                  <div className="text-xl font-bold tabular-nums text-slate-900">
                    {formatZar(effective)}
                  </div>

                  {!hasMemberDiscount &&
                    typeof offer.oldPrice === "number" &&
                    typeof offer.price === "number" &&
                    offer.oldPrice > offer.price && (
                      <div className="text-xs tabular-nums text-slate-500 line-through">
                        Was {formatZar(offer.oldPrice)}
                      </div>
                    )}
                </div>

                {buyHref?.startsWith("https://") ? (
                  <a
                    href={buyHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-800 shadow-2xs transition hover:border-slate-400 hover:bg-slate-50"
                  >
                    Buy at {meta?.shortName ?? offer.storeName}
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                ) : (
                  <span className="text-xs text-slate-400">No direct link</span>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </article>
  );
}

export default function PriceComparator({ initialApiKeyConfigured }: PriceComparatorProps) {
  const [password, setPassword] = useState("");
  const [query, setQuery] = useState<string>(QUICK_STAPLES[0].query);
  const [area, setArea] = useState<AreaSlug>(DEFAULT_AREA);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<ProxyComparePayload | null>(null);
  const [storesInfo, setStoresInfo] = useState<ProxyStoresPayload | null>(null);

  const runSearch = useCallback(async (searchQuery: string, selectedArea: AreaSlug) => {
    const trimmed = searchQuery.trim();
    if (!trimmed) return;
    setResult(null);
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams({ q: trimmed, area: selectedArea, limit: "5" });
      const headers = { "X-Starter-Password": password };
      const res = await fetch(`/api/compare?${params.toString()}`, { headers });
      const json = (await res.json()) as ProxyComparePayload & {
        error?: { code?: string; message?: string };
      };
      if (!res.ok) {
        setError(json.error?.message ?? `Request failed with status ${res.status}`);
        return;
      }
      setResult(json);
      if (!json.demo && !storesInfo) {
        void fetch("/api/stores", { headers }).then(async (r) => {
          if (r.ok) setStoresInfo(await r.json());
        }).catch(() => {});
      }
    } catch {
      setError("Network error while fetching prices. Check your connection and try again.");
    } finally {
      setLoading(false);
    }
  }, [password, storesInfo]);

  useEffect(() => {
    if (initialApiKeyConfigured) return;
    void (async () => {
      try {
        const res = await fetch("/api/stores");
        if (res.ok) {
          setStoresInfo((await res.json()) as ProxyStoresPayload);
        }
      } catch {
        // Non-blocking retailer metadata strip
      }
    })();
    void runSearch(QUICK_STAPLES[0].query, DEFAULT_AREA);
  }, [initialApiKeyConfigured]);

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    void runSearch(query, area);
  }

  function handleQuickPick(stapleQuery: string) {
    setQuery(stapleQuery);
    void runSearch(stapleQuery, area);
  }

  function handleAreaChange(nextArea: AreaSlug) {
    setArea(nextArea);
    if (query.trim()) {
      void runSearch(query, nextArea);
    }
  }

  const isDemoMode = result?.demo ?? !initialApiKeyConfigured;
  const unmatchedGroups = Object.entries(result?.data.unmatched ?? {}).filter(([, list]) => list.length > 0);
  const retailerErrors = Object.entries(result?.data.errors ?? {});

  return (
    <div className="mx-auto flex min-h-screen max-w-5xl flex-col px-4 py-6 sm:px-6 lg:px-8">
      {isDemoMode && (
        <div className="mb-5 flex flex-col gap-2 rounded-2xl border border-amber-200 bg-amber-50/90 px-4 py-3 text-sm text-amber-950 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-2.5">
            <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
            <div>
              <span className="font-semibold">Demo Mode active</span> — <code className="rounded bg-amber-100 px-1 py-0.5 text-xs">GROCERY_API_KEY</code> is not set yet, so you are viewing realistic South African sample data. Configure the server key and starter password to query retailer catalogues.
            </div>
          </div>
          <a
            href="https://azlabs.ai/dashboard"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-amber-900 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-amber-800"
          >
            Get Free API Key
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>
      )}

      <header className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1.5">
          <div className="flex items-center gap-3">
            <img src="/azlabs-logo.png" alt="AZ Labs" width={44} height={44} className="h-11 w-11 shrink-0 rounded-full" />
            <div className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800">
              <Store className="h-3.5 w-3.5" />
              AZ Labs Grocery Data API · Starter Kit
            </div>
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl">
            South African Grocery Price Comparator
          </h1>
          <p className="max-w-2xl text-sm text-slate-600">
            Shelf and loyalty-card comparisons across Pick n Pay, Checkers Sixty60, Woolworths,
            Shoprite, and Makro — unit-price normalized in ZAR.
          </p>
        </div>

        {result && (
          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs shadow-2xs">
              <Gauge className="h-4 w-4 text-emerald-600" />
              <div>
                <div className="font-semibold text-slate-900">
                  {result.demo
                    ? "Demo quota"
                    : result.quota.dailyRemaining !== null
                      ? `${result.quota.dailyRemaining}${result.quota.dailyLimit ? ` / ${result.quota.dailyLimit}` : ""} left today`
                      : "Live API connected"}
                </div>
                {result.quota.monthlyRemaining !== null && !result.demo && (
                  <div className="text-[11px] text-slate-500">
                    {result.quota.monthlyRemaining.toLocaleString("en-ZA")} monthly remaining
                  </div>
                )}
              </div>
            </div>
            {result.quota.creditsRefunded && (
              <span className="rounded-lg bg-emerald-100 px-2.5 py-1.5 text-xs font-semibold text-emerald-800">
                Credit refunded (X-AZL-Credits-Refunded: 1)
              </span>
            )}
          </div>
        )}
      </header>

      <section className="mb-6 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
        {initialApiKeyConfigured && <label className="mb-3 block text-sm">Starter password
          <input type="password" value={password} onChange={(event) => setPassword(event.target.value)}
            className="ml-2 rounded border px-2 py-1" autoComplete="off" />
        </label>}
        <form onSubmit={handleSubmit} className="grid grid-cols-1 gap-3 sm:grid-cols-12">
          <div className="relative sm:col-span-7">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              maxLength={80}
              placeholder="Search any SA grocery item (e.g. Clover Milk 2L, Jungle Oats 1kg)..."
              className="w-full rounded-xl border border-slate-300 bg-slate-50/50 py-2.5 pr-4 pl-10 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-600 focus:bg-white focus:ring-2 focus:ring-emerald-600/20 focus:outline-none"
            />
          </div>

          <div className="relative sm:col-span-3">
            <MapPin className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <select
              aria-label="Province / Pricing Area"
              value={area}
              onChange={(event) => handleAreaChange(event.target.value as AreaSlug)}
              className="w-full appearance-none rounded-xl border border-slate-300 bg-slate-50/50 py-2.5 pr-8 pl-9 text-sm font-medium text-slate-800 focus:border-emerald-600 focus:bg-white focus:ring-2 focus:ring-emerald-600/20 focus:outline-none"
            >
              {AREAS.map((entry) => (
                <option key={entry.slug} value={entry.slug}>
                  {entry.province} ({entry.place})
                </option>
              ))}
            </select>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-slate-950 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:opacity-60 sm:col-span-2"
          >
            {loading ? <RefreshCw className="h-4 w-4 animate-spin" /> : <Search className="h-4 w-4" />}
            Compare
          </button>
        </form>

        <div className="mt-3.5 flex flex-wrap items-center gap-2">
          <span className="text-xs font-medium text-slate-500">SA Staples:</span>
          {QUICK_STAPLES.map((staple) => {
            const active = query.trim().toLowerCase() === staple.query.toLowerCase();
            return (
              <button
                key={staple.query}
                type="button"
                onClick={() => handleQuickPick(staple.query)}
                className={`rounded-full px-3 py-1 text-xs font-medium transition ${
                  active
                    ? "bg-emerald-600 text-white shadow-2xs"
                    : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                }`}
              >
                {staple.label}
              </button>
            );
          })}
        </div>

        {storesInfo && (
          <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-3 text-xs text-slate-500">
            <span className="font-medium text-slate-600">Retailers ({storesInfo.data.plan}):</span>
            {storesInfo.data.retailers.map((retailer) => {
              const meta = RETAILER_META[retailer.id as StoreSlug];
              return (
                <span
                  key={retailer.id}
                  title={retailer.pricingNote}
                  className="inline-flex items-center gap-1.5 rounded-full bg-slate-50 px-2.5 py-0.5 font-medium text-slate-700 ring-1 ring-slate-200"
                >
                  <span className={`h-1.5 w-1.5 rounded-full ${meta?.dotColor ?? "bg-slate-400"}`} />
                  {retailer.name}
                  {retailer.features?.liveStock && (
                    <span className="text-[10px] text-emerald-700">· stock</span>
                  )}
                </span>
              );
            })}
          </div>
        )}
      </section>

      {error && (
        <div className="mb-5 flex items-start gap-2.5 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {result?.data.notices && result.data.notices.length > 0 && (
        <div className="mb-5 space-y-2">
          {result.data.notices.map((notice, index) => (
            <div
              key={`${notice.code}-${index}`}
              className="flex items-start gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs text-slate-600"
            >
              <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-400" />
              <span>{notice.message}</span>
            </div>
          ))}
        </div>
      )}

      {retailerErrors.length > 0 && (
        <div className="mb-5 rounded-xl border border-amber-200 bg-amber-50/70 px-4 py-2.5 text-xs text-amber-900">
          Some retailers did not reply on this search:{" "}
          {retailerErrors.map(([store, msg]) => `${storeDisplayName(store)} (${msg})`).join(", ")}.
        </div>
      )}

      {result && <p className="mb-3 text-sm">{result.demo ? "Sample" : "API response"} · {result.data.area ?? "Area unknown"} · {result.data.fetchedAt ?? "Time unknown"}</p>}
      <main className="flex-1 space-y-5">
        {loading && !result && (
          <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500">
            Comparing prices across South African retailers…
          </div>
        )}

        {result && result.data.matches.length === 0 && (
          <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center">
            <p className="text-base font-semibold text-slate-800">
              {retailerErrors.length ? "Partial results. No verified comparison for" : "No cross-store matches found for"} &ldquo;{result.data.query}&rdquo;
            </p>
            <p className="mt-1 text-sm text-slate-500">
              Try including the brand and pack size (for example &ldquo;Clover Milk 2L&rdquo; or
              &ldquo;Jungle Oats 1kg&rdquo;).
            </p>
          </div>
        )}

        {result?.data.matches.map((match, index) => (
          <MatchCard
            key={`${match.name}-${match.size ?? index}`}
            match={match}
            locations={result.data.locations}
          />
        ))}

        {unmatchedGroups.length > 0 && (
          <details className="rounded-2xl border border-slate-200 bg-white p-4">
            <summary className="cursor-pointer text-sm font-semibold text-slate-800">
              Other single-store listings ({unmatchedGroups.reduce((acc, [, list]) => acc + list.length, 0)})
            </summary>
            <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
              {unmatchedGroups.map(([store, products]) =>
                products.slice(0, 4).map((product) => (
                  <div
                    key={`${store}-${product.productId}`}
                    className="flex items-center justify-between gap-3 rounded-xl border border-slate-100 bg-slate-50/70 px-3.5 py-2.5 text-xs"
                  >
                    <div className="min-w-0">
                      <div className="font-semibold text-slate-700">
                        {product.storeName || storeDisplayName(store)}
                      </div>
                      <div className="truncate text-slate-600">{product.name}</div>
                    </div>
                    <div className="shrink-0 text-right font-bold tabular-nums text-slate-900">
                      {product.priceFormatted || formatZar(product.price)}
                    </div>
                  </div>
                )),
              )}
            </div>
          </details>
        )}
      </main>

      <footer className="mt-10 flex flex-col items-center justify-between gap-2 border-t border-slate-200 pt-5 text-xs text-slate-500 sm:flex-row">
        <div className="flex items-center gap-2">
          <img src="/azlabs-logo.png" alt="AZ Labs" width={40} height={40} className="h-10 w-10 shrink-0 rounded-full" />
          <span>
          Powered by the{" "}
          <a
            href="https://azlabs.ai/products/grocery-api"
            target="_blank"
            rel="noopener noreferrer"
            className="font-semibold text-slate-700 underline decoration-slate-300 underline-offset-2 hover:text-emerald-700"
          >
            AZ Labs Grocery Data API
          </a>{" "}
          · Prices shown in ZAR. Verify stock and offer terms.
          </span>
        </div>
        <div className="flex items-center gap-3">
          <a
            href="https://azlabs.ai/dashboard"
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-slate-800"
          >
            Get API Key
          </a>
          <span>·</span>
          <a
            href="https://github.com/AZLabsAI/sa-price-comparator-starter"
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-slate-800"
          >
            GitHub Starter
          </a>
        </div>
      </footer>
    </div>
  );
}

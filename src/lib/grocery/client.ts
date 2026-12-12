import {
  AREAS,
  DEFAULT_AREA,
  RETAILER_META,
  type AreaSlug,
  type CompareMatch,
  type CompareOffer,
  type CompareResponse,
  type QuotaHeaders,
  type StoreSlug,
  type StoresResponse,
} from "./types";

export const DEFAULT_GROCERY_API_BASE_URL = "https://azlabs.ai/api/v1/grocery";

export function getApiBaseUrl(): string {
  const configured = process.env.GROCERY_API_BASE_URL?.trim();
  const base = (configured || DEFAULT_GROCERY_API_BASE_URL).replace(/\/+$/, "");
  if (new URL(base).protocol !== "https:") throw new Error("HTTPS required");
  return base;
}

export function isValidAreaSlug(value: string | null | undefined): value is AreaSlug {
  if (!value) return false;
  return AREAS.some((area) => area.slug === value);
}

export function normalizeArea(value: string | null | undefined): AreaSlug {
  const normalized = (value ?? "").trim().toLowerCase();
  return isValidAreaSlug(normalized) ? normalized : DEFAULT_AREA;
}

/** Member-only prices are shown separately. */
export function effectivePrice(offer: Pick<CompareOffer, "price" | "memberPrice">): number | null {
  return typeof offer.price === "number" && Number.isFinite(offer.price) && offer.price > 0 ? offer.price : null;
}

export function formatZar(amount: number | null | undefined): string {
  if (typeof amount !== "number" || !Number.isFinite(amount)) {
    return "Price unavailable";
  }
  return `R${amount.toFixed(2)}`;
}

export function loyaltyProgramName(store: string): string {
  const meta = RETAILER_META[store as StoreSlug];
  return meta?.loyaltyProgram ?? "Member Price";
}

export function storeDisplayName(store: string, fallback?: string): string {
  const meta = RETAILER_META[store as StoreSlug];
  return meta?.name ?? fallback ?? store;
}

export function sortOffersByEffectivePrice(offers: readonly CompareOffer[]): CompareOffer[] {
  return [...offers].sort((a, b) => {
    if (a.stockState !== b.stockState && (a.stockState === "in_stock" || b.stockState === "in_stock")) {
      return a.stockState === "in_stock" ? -1 : 1;
    }
    const aOut = a.stockState === "out_of_stock";
    const bOut = b.stockState === "out_of_stock";
    if (aOut !== bOut) return aOut ? 1 : -1;

    const aPrice = effectivePrice(a) ?? Number.POSITIVE_INFINITY;
    const bPrice = effectivePrice(b) ?? Number.POSITIVE_INFINITY;
    if (aPrice !== bPrice) return aPrice - bPrice;

    if (a.inStock !== b.inStock) return a.inStock ? -1 : 1;
    return a.store.localeCompare(b.store);
  });
}

/**
 * True when `lowestPriceStores` includes a retailer whose stock is unconfirmed
 * (such as Woolworths or Shoprite) at a lower price than `cheapestStores`.
 */
export function cheapestDiffersFromLowest(match: Pick<CompareMatch, "cheapestStores" | "lowestPriceStores">): boolean {
  if (match.lowestPriceStores.length === 0) return false;
  const cheapestSet = new Set(match.cheapestStores);
  return match.lowestPriceStores.some((store) => !cheapestSet.has(store));
}

function parseOptionalInt(value: string | null): number | null {
  if (value === null || value.trim() === "") return null;
  const parsed = Number.parseInt(value, 10);
  return Number.isFinite(parsed) ? parsed : null;
}

export function extractQuotaHeaders(headers: Headers): QuotaHeaders {
  return {
    dailyLimit: parseOptionalInt(headers.get("X-AZL-RateLimit-Limit")),
    dailyRemaining: parseOptionalInt(headers.get("X-AZL-RateLimit-Remaining")),
    monthlyRemaining: parseOptionalInt(headers.get("X-AZL-Monthly-Remaining")),
    creditsRefunded: headers.get("X-AZL-Credits-Refunded") === "1",
    retryAfter: parseOptionalInt(headers.get("Retry-After")),
  };
}

export interface CompareRequestParams {
  query: string;
  area?: AreaSlug;
  limit?: number;
  includeBarcodes?: boolean;
}

export function buildCompareUrl(params: CompareRequestParams, baseUrl = getApiBaseUrl()): string {
  const url = new URL(`${baseUrl}/compare`);
  url.searchParams.set("q", params.query.trim());
  url.searchParams.set("area", params.area ?? DEFAULT_AREA);
  if (params.limit !== undefined) {
    const clamped = Math.max(1, Math.min(20, Math.round(params.limit)));
    url.searchParams.set("limit", String(clamped));
  }
  if (params.includeBarcodes) {
    url.searchParams.set("include", "barcodes");
  }
  return url.toString();
}

export class GroceryApiError extends Error {
  status: number;
  code: string;
  quota: QuotaHeaders;

  constructor(message: string, status: number, code: string, quota: QuotaHeaders) {
    super(message);
    this.name = "GroceryApiError";
    this.status = status;
    this.code = code;
    this.quota = quota;
  }
}

export async function fetchCompareLive(
  apiKey: string,
  params: CompareRequestParams,
  fetchImpl: typeof fetch = fetch,
): Promise<{ data: CompareResponse; quota: QuotaHeaders }> {
  const url = buildCompareUrl(params);
  const response = await fetchImpl(url, {
    method: "GET",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      Accept: "application/json",
    },
    signal: AbortSignal.timeout(8000),
    redirect: "error",
    cache: "no-store",
  });

  const quota = extractQuotaHeaders(response.headers);
  const body = (await response.json().catch(() => null)) as
    | CompareResponse
    | { error?: { code?: string; message?: string } }
    | null;

  if (!response.ok) {
    const errObj = body && "error" in body ? body.error : undefined;
    throw new GroceryApiError(
      errObj?.message ?? `AZ Labs Grocery API returned HTTP ${response.status}.`,
      response.status,
      errObj?.code ?? "upstream_error",
      quota,
    );
  }

  if (!body || !("matches" in body) || !Array.isArray(body.matches) || !body.errors ||
    body.matches.some((match) => !Array.isArray(match?.offers))) throw new Error("Invalid comparison");
  return {
    data: body,
    quota,
  };
}

export async function fetchStoresLive(
  apiKey: string,
  fetchImpl: typeof fetch = fetch,
): Promise<StoresResponse> {
  const response = await fetchImpl(`${getApiBaseUrl()}/stores`, {
    method: "GET",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      Accept: "application/json",
    },
    signal: AbortSignal.timeout(8000),
    redirect: "error",
    cache: "no-store",
  });

  const body = (await response.json().catch(() => null)) as
    | StoresResponse
    | { error?: { code?: string; message?: string } }
    | null;

  if (!response.ok) {
    const errObj = body && "error" in body ? body.error : undefined;
    throw new GroceryApiError(
      errObj?.message ?? `AZ Labs Grocery API returned HTTP ${response.status}.`,
      response.status,
      errObj?.code ?? "upstream_error",
      extractQuotaHeaders(response.headers),
    );
  }

  if (!body || !("retailers" in body) || !Array.isArray(body.retailers)) throw new Error("Invalid stores");
  return body;
}

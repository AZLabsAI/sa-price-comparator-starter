export const AREAS = [
  { slug: "western-cape", province: "Western Cape", place: "Cape Town", suburb: "Claremont" },
  { slug: "gauteng", province: "Gauteng", place: "Johannesburg", suburb: "Sandton" },
  { slug: "kwazulu-natal", province: "KwaZulu-Natal", place: "Durban", suburb: "Umhlanga" },
  { slug: "eastern-cape", province: "Eastern Cape", place: "Gqeberha", suburb: "Walmer" },
  { slug: "free-state", province: "Free State", place: "Bloemfontein", suburb: "Brandwag" },
  { slug: "limpopo", province: "Limpopo", place: "Polokwane", suburb: "Polokwane Central" },
  { slug: "mpumalanga", province: "Mpumalanga", place: "Mbombela", suburb: "Nelspruit" },
  { slug: "north-west", province: "North West", place: "Rustenburg", suburb: "Rustenburg Central" },
  { slug: "northern-cape", province: "Northern Cape", place: "Kimberley", suburb: "Kimberley Central" },
] as const;

export type AreaSlug = (typeof AREAS)[number]["slug"];
export const DEFAULT_AREA: AreaSlug = "western-cape";

export type StoreSlug = "pnp" | "checkers" | "shoprite" | "woolworths" | "makro";

export const RETAILER_META: Record<
  StoreSlug,
  {
    name: string;
    shortName: string;
    loyaltyProgram: string | null;
    badgeBg: string;
    badgeText: string;
    dotColor: string;
  }
> = {
  pnp: {
    name: "Pick n Pay",
    shortName: "PnP",
    loyaltyProgram: "Smart Shopper",
    badgeBg: "bg-[#003366]/10 border-[#003366]/20",
    badgeText: "text-[#003366]",
    dotColor: "bg-[#003366]",
  },
  checkers: {
    name: "Checkers Sixty60",
    shortName: "Checkers",
    loyaltyProgram: "Xtra Savings",
    badgeBg: "bg-[#00A99D]/10 border-[#00A99D]/25",
    badgeText: "text-[#007A72]",
    dotColor: "bg-[#00A99D]",
  },
  woolworths: {
    name: "Woolworths",
    shortName: "Woolworths",
    loyaltyProgram: "WRewards",
    badgeBg: "bg-neutral-900/8 border-neutral-900/20",
    badgeText: "text-neutral-900",
    dotColor: "bg-neutral-900",
  },
  shoprite: {
    name: "Shoprite",
    shortName: "Shoprite",
    loyaltyProgram: "Xtra Savings",
    badgeBg: "bg-[#D91E2A]/10 border-[#D91E2A]/20",
    badgeText: "text-[#B51722]",
    dotColor: "bg-[#D91E2A]",
  },
  makro: {
    name: "Makro",
    shortName: "Makro",
    loyaltyProgram: "mCard",
    badgeBg: "bg-[#0052A5]/10 border-[#0052A5]/20",
    badgeText: "text-[#0052A5]",
    dotColor: "bg-[#0052A5]",
  },
};

export const QUICK_STAPLES = [
  { label: "Clover Milk 2L", query: "Clover Milk 2L" },
  { label: "Albany White Bread", query: "Albany White Bread 700g" },
  { label: "Coca-Cola 2L", query: "Coca-Cola 2L" },
  { label: "Jungle Oats 1kg", query: "Jungle Oats 1kg" },
  { label: "Koo Baked Beans", query: "Koo Baked Beans 400g" },
  { label: "Jacobs Krönung 200g", query: "Jacobs Kronung 200g" },
  { label: "Tastic Rice 2kg", query: "Tastic Rice 2kg" },
  { label: "Extra Large Eggs 18", query: "Extra Large Eggs 18" },
] as const;

export type GroceryStockState = "in_stock" | "out_of_stock" | "unknown";

export interface UnitPrice {
  value: number;
  per: "100g" | "100ml";
  label: string;
}

export interface RetailerLocation {
  label: string;
  exact: boolean;
  pricing: string;
  stock: string;
}

export interface ApiNotice {
  code: string;
  message: string;
  requiredPlan?: string;
}

export interface PriceEvidence {
  sourceKind?: "catalogue" | "promotion" | "observation" | "sample" | "unknown";
  observedAt?: string | null;
  fetchedAt?: string;
  cacheStatus?: "miss" | "cached" | "stale" | "unknown";
  cacheAgeSeconds?: number | null;
  priceLocation?: string;
  locationStatus?: "exact" | "reference" | "unsupported";
  offerTerms?: {
    requiresMembership?: boolean;
    minimumQuantity?: number;
    bundlePrice?: number;
    conditions?: string[];
    validFrom?: string;
    validTo?: string;
  };
}

export function priceEvidence(o: PriceEvidence, location?: RetailerLocation) {
  const terms = o.offerTerms;
  return [o.sourceKind ?? "Source unknown", o.observedAt && "Observed " + o.observedAt,
    o.fetchedAt && "Fetched " + o.fetchedAt, o.cacheStatus && "Cache " + o.cacheStatus,
    o.cacheAgeSeconds != null && o.cacheAgeSeconds + "s",
    o.priceLocation ?? location?.label, o.locationStatus ?? (location ? location.exact ? "exact" : "reference" : "location unknown"),
    terms?.requiresMembership && "Membership required", terms?.minimumQuantity && "Minimum " + terms.minimumQuantity,
    terms?.bundlePrice != null && "Bundle R" + terms.bundlePrice,
    terms?.validFrom && "From " + terms.validFrom, terms?.validTo && "Until " + terms.validTo,
    ...(terms?.conditions ?? [])].filter(Boolean).join(" · ");
}

export interface GroceryProduct extends PriceEvidence {
  store: string;
  storeName: string;
  productId: string;
  name: string;
  price: number | null;
  priceFormatted: string;
  memberPrice?: number | null;
  oldPrice?: number | null;
  oldPriceFormatted?: string | null;
  inStock: boolean;
  stockState?: GroceryStockState;
  availabilityNote?: string;
  promotions: string[];
  imageUrl?: string | null;
  url?: string | null;
  retailerUrl?: string;
  barcodes?: string[];
  size?: string | null;
  unitPrice?: UnitPrice | null;
}

export type CompareOffer = GroceryProduct;

export interface CompareMatch {
  name: string;
  size: string | null;
  offers: CompareOffer[];
  cheapestStores: string[];
  lowestPriceStores: string[];
  saving: number | null;
  matchedBy?: "barcode" | "name";
  barcodes?: string[];
}

export interface CompareResponse {
  query: string;
  matches: CompareMatch[];
  unmatched: Record<string, GroceryProduct[]>;
  errors: Record<string, string>;
  fetchedAt?: string;
  area?: AreaSlug | string;
  pricedAt?: Record<string, string>;
  locations?: Record<string, RetailerLocation>;
  notices?: ApiNotice[];
}


/** Include only confirmed shelf prices in comparisons. */
export function shelfComparison(match: CompareMatch, response: Pick<CompareResponse, "locations" | "errors">) {
  const offers = match.offers.map((o) => {
    const location = response.locations?.[o.store];
    const stockState = o.stockState === "in_stock" && o.inStock && o.cacheStatus !== "stale" &&
      o.sourceKind !== "promotion" && o.sourceKind !== "observation" &&
      (o.locationStatus ? o.locationStatus === "exact" : location?.exact !== false)
      ? "in_stock" : o.stockState === "out_of_stock" ? "out_of_stock" : "unknown";
    return { ...o, stockState, inStock: stockState === "in_stock" } as GroceryProduct;
  });
  const today = new Date().toISOString().slice(0, 10);
  const priced = offers.filter((o) => typeof o.price === "number" && o.price > 0 &&
    o.stockState !== "out_of_stock" && !o.offerTerms?.requiresMembership &&
    !(o.offerTerms?.minimumQuantity && o.offerTerms.minimumQuantity > 1) &&
    o.offerTerms?.bundlePrice == null && !o.offerTerms?.conditions?.length &&
    (!o.offerTerms?.validFrom || o.offerTerms.validFrom.slice(0, 10) <= today) &&
    (!o.offerTerms?.validTo || o.offerTerms.validTo.slice(0, 10) >= today));
  const confirmed = priced.filter((o) => o.stockState === "in_stock");
  function lowest(list: GroceryProduct[]) {
    const min = Math.min(...list.map((o) => o.price!));
    return list.filter((o) => o.price === min).map((o) => o.store);
  }
  const prices = confirmed.map((o) => Math.round(o.price! * 100));
  const saving = prices.length > 1 && !Object.keys(response.errors).length
    ? (Math.max(...prices) - Math.min(...prices)) / 100 : null;
  return { ...match, offers, saving, cheapestStores: lowest(confirmed), lowestPriceStores: lowest(priced) };
}

export interface RetailerSummary {
  id: string;
  name: string;
  displayName?: string;
  pricing?: string;
  pricingNote?: string;
  covered?: boolean;
  features?: {
    liveStock?: boolean;
    promotions?: boolean;
    productImages?: boolean;
    aisleInfo?: boolean;
    barcodes?: "yes" | "branded-only" | "no";
  };
}

export interface StoresResponse {
  country: "ZA";
  plan: string;
  count: number;
  retailers: RetailerSummary[];
}

export interface QuotaHeaders {
  dailyLimit: number | null;
  dailyRemaining: number | null;
  monthlyRemaining: number | null;
  creditsRefunded: boolean;
  retryAfter: number | null;
}

export interface ProxyComparePayload {
  demo: boolean;
  data: CompareResponse;
  quota: QuotaHeaders;
}

export interface ProxyStoresPayload {
  demo: boolean;
  data: StoresResponse;
}

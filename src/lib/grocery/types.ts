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

export interface GroceryProduct {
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
  fetchedAt?: string;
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

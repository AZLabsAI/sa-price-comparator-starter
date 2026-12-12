import { describe, expect, it } from "vitest";
import {
  buildCompareUrl,
  cheapestDiffersFromLowest,
  effectivePrice,
  extractQuotaHeaders,
  formatZar,
  loyaltyProgramName,
  normalizeArea,
  sortOffersByEffectivePrice,
} from "./client";
import { buildDemoCompareResponse, buildDemoStoresResponse } from "./demo";
import type { CompareOffer } from "./types";

describe("AZ Labs Grocery API helpers", () => {
  it("keeps member discounts separate from the shelf price", () => {
    expect(effectivePrice({ price: 209.99, memberPrice: 169.99 })).toBe(209.99);
    expect(effectivePrice({ price: 29.99, memberPrice: null })).toBe(29.99);
    expect(effectivePrice({ price: null, memberPrice: null })).toBeNull();
  });

  it("formats ZAR amounts consistently", () => {
    expect(formatZar(29.99)).toBe("R29.99");
    expect(formatZar(4)).toBe("R4.00");
    expect(formatZar(null)).toBe("Price unavailable");
  });

  it("maps retailer slugs to South African loyalty programme names", () => {
    expect(loyaltyProgramName("checkers")).toBe("Xtra Savings");
    expect(loyaltyProgramName("pnp")).toBe("Smart Shopper");
    expect(loyaltyProgramName("woolworths")).toBe("WRewards");
    expect(loyaltyProgramName("unknown-store")).toBe("Member Price");
  });

  it("validates and defaults province area slugs", () => {
    expect(normalizeArea("gauteng")).toBe("gauteng");
    expect(normalizeArea("KWAZULU-NATAL")).toBe("kwazulu-natal");
    expect(normalizeArea("invalid-province")).toBe("western-cape");
    expect(normalizeArea(undefined)).toBe("western-cape");
  });

  it("builds production /compare URLs with clamped limits", () => {
    const url = buildCompareUrl(
      { query: "Clover Milk 2L", area: "gauteng", limit: 99, includeBarcodes: true },
      "https://azlabs.ai/api/v1/grocery",
    );
    const parsed = new URL(url);
    expect(parsed.origin + parsed.pathname).toBe("https://azlabs.ai/api/v1/grocery/compare");
    expect(parsed.searchParams.get("q")).toBe("Clover Milk 2L");
    expect(parsed.searchParams.get("area")).toBe("gauteng");
    expect(parsed.searchParams.get("limit")).toBe("20");
    expect(parsed.searchParams.get("include")).toBe("barcodes");
  });

  it("parses AZ Labs rate-limit and refund headers accurately", () => {
    const headers = new Headers({
      "X-AZL-RateLimit-Limit": "50",
      "X-AZL-RateLimit-Remaining": "42",
      "X-AZL-Monthly-Remaining": "980",
      "X-AZL-Credits-Refunded": "1",
      "Retry-After": "60",
    });

    expect(extractQuotaHeaders(headers)).toEqual({
      dailyLimit: 50,
      dailyRemaining: 42,
      monthlyRemaining: 980,
      creditsRefunded: true,
      retryAfter: 60,
    });
  });

  it("detects when lowestPriceStores differs from confirmed-stock cheapestStores", () => {
    expect(
      cheapestDiffersFromLowest({ cheapestStores: ["pnp"], lowestPriceStores: ["shoprite"] }),
    ).toBe(true);
    expect(
      cheapestDiffersFromLowest({ cheapestStores: ["pnp"], lowestPriceStores: ["pnp"] }),
    ).toBe(false);
  });

  it("sorts offers by effective price while pushing out-of-stock offers last", () => {
    const offers: CompareOffer[] = [
      {
        store: "woolworths",
        storeName: "Woolworths",
        productId: "1",
        name: "Item",
        price: 50,
        priceFormatted: "R50.00",
        inStock: false,
        stockState: "unknown",
        promotions: [],
      },
      {
        store: "pnp",
        storeName: "Pick n Pay",
        productId: "2",
        name: "Item",
        price: 40,
        priceFormatted: "R40.00",
        inStock: false,
        stockState: "out_of_stock",
        promotions: [],
      },
      {
        store: "checkers",
        storeName: "Checkers Sixty60",
        productId: "3",
        name: "Item",
        price: 55,
        priceFormatted: "R55.00",
        memberPrice: 42,
        inStock: true,
        stockState: "in_stock",
        promotions: ["Xtra Savings: R42.00"],
      },
    ];

    const sorted = sortOffersByEffectivePrice(offers);
    expect(sorted.map((offer) => offer.store)).toEqual(["checkers", "woolworths", "pnp"]);
  });

  it("returns structured demo fallback responses for SA staples", () => {
    const compare = buildDemoCompareResponse("Coca-Cola 2L", "gauteng");
    expect(compare.data.matches[0]?.name).toContain("Coca-Cola");
    expect(compare.data.matches[0]?.offers.every((o) => o.sourceKind === "sample")).toBe(true);
    expect(buildDemoCompareResponse("zzznomatch", "gauteng").data.matches).toEqual([]);
    expect(compare.data.area).toBe("gauteng");

    const stores = buildDemoStoresResponse();
    expect(stores.country).toBe("ZA");
    expect(stores.retailers).toHaveLength(5);
  });
});

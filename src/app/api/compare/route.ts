import { authorize, denied } from "@/lib/guard";
import { shelfComparison } from "@/lib/grocery/types";
import { NextRequest, NextResponse } from "next/server";
import { fetchCompareLive, GroceryApiError, normalizeArea } from "@/lib/grocery/client";
import { buildDemoCompareResponse } from "@/lib/grocery/demo";
import type { ProxyComparePayload } from "@/lib/grocery/types";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const query = (searchParams.get("q") ?? "").trim();

  if (!query) {
    return NextResponse.json(
      { error: { code: "missing_query", message: "Please enter a product query (e.g. Clover Milk 2L)." } },
      { status: 400 },
    );
  }

  if (query.length > 80) {
    return NextResponse.json(
      { error: { code: "query_too_long", message: "Query must be 80 characters or fewer." } },
      { status: 400 },
    );
  }

  const area = normalizeArea(searchParams.get("area"));
  if (searchParams.has("area") && area !== searchParams.get("area")) {
    return NextResponse.json({ error: { message: "Invalid pricing area." } }, { status: 400 });
  }
  const rawLimit = searchParams.get("limit");
  const limit = rawLimit ? Math.max(1, Math.min(20, Number.parseInt(rawLimit, 10) || 5)) : 5;
  const includeBarcodes = searchParams.get("include") === "barcodes";

  const apiKey = process.env.GROCERY_API_KEY?.trim();
  if (!apiKey) {
    const demo = buildDemoCompareResponse(query, area);
    const payload: ProxyComparePayload = {
      demo: true,
      data: demo.data,
      quota: demo.quota,
    };
    return NextResponse.json(payload);
  }

  const access = authorize(request.headers.get("x-starter-password"));
  if (access !== 200) return NextResponse.json(denied(access), { status: access });
  try {
    const result = await fetchCompareLive(apiKey, { query, area, limit, includeBarcodes });
    const payload: ProxyComparePayload = {
      demo: false,
      data: { ...result.data, matches: result.data.matches.map((m) => shelfComparison(m, result.data)) },
      quota: result.quota,
    };

    const headers = new Headers();
    if (result.quota.dailyLimit !== null) headers.set("X-AZL-RateLimit-Limit", String(result.quota.dailyLimit));
    if (result.quota.dailyRemaining !== null) {
      headers.set("X-AZL-RateLimit-Remaining", String(result.quota.dailyRemaining));
    }
    if (result.quota.monthlyRemaining !== null) {
      headers.set("X-AZL-Monthly-Remaining", String(result.quota.monthlyRemaining));
    }
    if (result.quota.creditsRefunded) {
      headers.set("X-AZL-Credits-Refunded", "1");
    }

    return NextResponse.json(payload, { headers });
  } catch (error) {
    if (error instanceof GroceryApiError) {
      const headers = new Headers();
      if (error.quota.retryAfter !== null) headers.set("Retry-After", String(error.quota.retryAfter));
      return NextResponse.json(
        {
          error: { code: error.code, message: error.message },
          quota: error.quota,
        },
        { status: error.status, headers },
      );
    }

    return NextResponse.json(
      { error: { code: "network_error", message: "Could not reach the AZ Labs Grocery Data API." } },
      { status: 502 },
    );
  }
}

import { NextResponse } from "next/server";
import { fetchStoresLive, GroceryApiError } from "@/lib/grocery/client";
import { buildDemoStoresResponse } from "@/lib/grocery/demo";
import type { ProxyStoresPayload } from "@/lib/grocery/types";

export const dynamic = "force-dynamic";

export async function GET() {
  const apiKey = process.env.GROCERY_API_KEY?.trim();

  if (!apiKey) {
    const payload: ProxyStoresPayload = {
      demo: true,
      data: buildDemoStoresResponse(),
    };
    return NextResponse.json(payload);
  }

  try {
    const data = await fetchStoresLive(apiKey);
    const payload: ProxyStoresPayload = {
      demo: false,
      data,
    };
    return NextResponse.json(payload);
  } catch (error) {
    if (error instanceof GroceryApiError) {
      return NextResponse.json(
        { error: { code: error.code, message: error.message } },
        { status: error.status },
      );
    }
    return NextResponse.json(
      { error: { code: "network_error", message: "Could not reach the AZ Labs Grocery Data API." } },
      { status: 502 },
    );
  }
}

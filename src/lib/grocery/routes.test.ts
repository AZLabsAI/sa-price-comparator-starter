import { NextRequest } from "next/server";
import { afterEach, expect, it, vi } from "vitest";
import { GET } from "@/app/api/compare/route";
import { GET as stores } from "@/app/api/stores/route";
import { buildDemoCompareResponse } from "./demo";

afterEach(() => { vi.unstubAllGlobals(); vi.unstubAllEnvs(); });

it("gates both proxies and preserves partial response evidence without claiming savings", async () => {
  vi.stubEnv("GROCERY_API_KEY", "server-key");
  vi.stubEnv("GROCERY_STARTER_PASSWORD", "fixture-starter-password");
  vi.stubEnv("GROCERY_API_BASE_URL", "");
  const { data } = buildDemoCompareResponse("Coca-Cola 2L", "western-cape");
  data.errors = { pnp: "unavailable" };
  data.matches[0].offers[0].sourceKind = "observation";
  data.matches[0].offers[0].observedAt = "2026-10-01";
  const fetch = vi.fn(async () => Response.json(data));
  vi.stubGlobal("fetch", fetch);
  const req = new NextRequest("https://starter.example/api/compare?q=cola&area=western-cape");
  expect((await GET(req)).status).toBe(401);
  expect((await stores(req)).status).toBe(401);
  expect(fetch).not.toHaveBeenCalled();
  req.headers.set("x-starter-password", "fixture-starter-password");
  const body = await (await GET(req)).json();
  expect(body.data.matches[0].saving).toBeNull();
  expect(body.data.matches[0].offers[0].observedAt).toBe("2026-10-01");
  expect(body.data.matches[0].offers[0].stockState).not.toBe("in_stock");
  expect(fetch).toHaveBeenCalledWith(expect.stringContaining("area=western-cape"),
    expect.objectContaining({ redirect: "error", signal: expect.any(AbortSignal) }));
  expect(JSON.stringify(body)).not.toContain("server-key");
});

import { http, HttpResponse } from "msw";
import { setupServer } from "msw/node";
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { ApiClient } from "@/lib/api-client";
import { ApiRequestError } from "@/types/api";

const BASE = "http://api.test/api/v1";

const server = setupServer();

beforeAll(() => server.listen({ onUnhandledRequest: "error" }));
afterEach(() => server.resetHandlers());
afterAll(() => server.close());

describe("ApiClient", () => {
  it("parses standard SuccessEnvelope and forwards Idempotency-Key", async () => {
    let seenKey: string | null = null;
    server.use(
      http.post(`${BASE}/habits/1/entries`, ({ request }) => {
        seenKey = request.headers.get("Idempotency-Key");
        return HttpResponse.json({
          data: { id: "entry-1", amount: 1 },
          meta: { request_id: "req_1" },
        });
      }),
    );

    const client = new ApiClient({ baseUrl: BASE });
    const res = await client.post<{ id: string; amount: number }>(
      "/habits/1/entries",
      { amount: 1 },
      { idempotencyKey: "idem-uuid-1" },
    );

    expect(seenKey).toBe("idem-uuid-1");
    expect(res.data.id).toBe("entry-1");
    expect(res.meta.request_id).toBe("req_1");
  });

  it("coalesces concurrent 401 responses into a single refresh request and retries", async () => {
    let refreshCount = 0;
    let protectedCalls = 0;

    server.use(
      http.get(`${BASE}/dashboard`, () => {
        protectedCalls += 1;
        if (protectedCalls <= 2) {
          return HttpResponse.json(
            {
              error: {
                code: "SESSION_EXPIRED",
                message: "Phiên đã hết hạn.",
                details: [],
                request_id: "req_401",
              },
            },
            { status: 401 },
          );
        }
        return HttpResponse.json({
          data: { ok: true },
          meta: { request_id: "req_ok" },
        });
      }),
      http.post(`${BASE}/auth/refresh`, () => {
        refreshCount += 1;
        return HttpResponse.json({ data: { refreshed: true }, meta: { request_id: "req_ref" } });
      }),
    );

    const client = new ApiClient({ baseUrl: BASE });
    const [r1, r2] = await Promise.all([
      client.get<{ ok: boolean }>("/dashboard"),
      client.get<{ ok: boolean }>("/dashboard"),
    ]);

    expect(refreshCount).toBe(1);
    expect(r1.data.ok).toBe(true);
    expect(r2.data.ok).toBe(true);
  });

  it("invokes onSessionExpired and throws ApiRequestError when refresh fails", async () => {
    const onSessionExpired = vi.fn();

    server.use(
      http.get(`${BASE}/dashboard`, () =>
        HttpResponse.json(
          {
            error: {
              code: "SESSION_EXPIRED",
              message: "Hết phiên",
              details: [],
              request_id: "req_exp",
            },
          },
          { status: 401 },
        ),
      ),
      http.post(`${BASE}/auth/refresh`, () => HttpResponse.json({}, { status: 401 })),
    );

    const client = new ApiClient({ baseUrl: BASE, onSessionExpired });
    await expect(client.get("/dashboard")).rejects.toBeInstanceOf(ApiRequestError);
    expect(onSessionExpired).toHaveBeenCalledTimes(1);
  });
});

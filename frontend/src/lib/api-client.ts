import { getClientEnv } from "@/lib/env";
import { ApiRequestError, type ErrorEnvelope, type SuccessEnvelope } from "@/types/api";

export interface ApiRequestOptions extends Omit<RequestInit, "body"> {
  body?: unknown;
  idempotencyKey?: string;
  skipRefreshRetry?: boolean;
}

export interface ApiClientConfig {
  baseUrl?: string;
  onSessionExpired?: () => void;
}

export class ApiClient {
  private readonly baseUrl: string;
  private readonly onSessionExpired?: () => void;
  private refreshInFlight: Promise<boolean> | null = null;

  constructor(config: ApiClientConfig = {}) {
    this.baseUrl = (config.baseUrl ?? getClientEnv().NEXT_PUBLIC_API_BASE_URL).replace(/\/+$/, "");
    this.onSessionExpired = config.onSessionExpired;
  }

  async request<T>(path: string, options: ApiRequestOptions = {}): Promise<SuccessEnvelope<T>> {
    const normalizedPath = path.startsWith("/") ? path : `/${path}`;
    const url = `${this.baseUrl}${normalizedPath}`;

    const headers = new Headers(options.headers);
    if (options.body !== undefined && !headers.has("Content-Type")) {
      headers.set("Content-Type", "application/json");
    }
    if (options.idempotencyKey) {
      headers.set("Idempotency-Key", options.idempotencyKey);
    }

    const response = await fetch(url, {
      ...options,
      headers,
      credentials: "include",
      body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
    });

    if (
      response.status === 401 &&
      !options.skipRefreshRetry &&
      !normalizedPath.startsWith("/auth/refresh") &&
      !normalizedPath.startsWith("/auth/login")
    ) {
      const refreshed = await this.refreshSessionSingleFlight();
      if (refreshed) {
        return this.request<T>(path, { ...options, skipRefreshRetry: true });
      }
      this.onSessionExpired?.();
    }

    const parsedBody: unknown = await this.safeParseJson(response);

    if (!response.ok) {
      throw this.toApiRequestError(response.status, parsedBody);
    }

    return parsedBody as SuccessEnvelope<T>;
  }

  get<T>(path: string, options?: ApiRequestOptions): Promise<SuccessEnvelope<T>> {
    return this.request<T>(path, { ...options, method: "GET" });
  }

  post<T>(path: string, body?: unknown, options?: ApiRequestOptions): Promise<SuccessEnvelope<T>> {
    return this.request<T>(path, { ...options, method: "POST", body });
  }

  patch<T>(path: string, body?: unknown, options?: ApiRequestOptions): Promise<SuccessEnvelope<T>> {
    return this.request<T>(path, { ...options, method: "PATCH", body });
  }

  delete<T>(path: string, options?: ApiRequestOptions): Promise<SuccessEnvelope<T>> {
    return this.request<T>(path, { ...options, method: "DELETE" });
  }

  private async refreshSessionSingleFlight(): Promise<boolean> {
    if (this.refreshInFlight) {
      return this.refreshInFlight;
    }

    this.refreshInFlight = (async () => {
      try {
        const res = await fetch(`${this.baseUrl}/auth/refresh`, {
          method: "POST",
          credentials: "include",
        });
        return res.ok;
      } catch {
        return false;
      } finally {
        this.refreshInFlight = null;
      }
    })();

    return this.refreshInFlight;
  }

  private async safeParseJson(response: Response): Promise<unknown> {
    const contentType = response.headers.get("content-type") ?? "";
    if (!contentType.includes("application/json")) {
      return null;
    }
    try {
      return await response.json();
    } catch {
      return null;
    }
  }

  private toApiRequestError(status: number, body: unknown): ApiRequestError {
    if (body && typeof body === "object" && "error" in body) {
      const envelope = body as ErrorEnvelope;
      return new ApiRequestError({
        status,
        code: envelope.error.code,
        message: envelope.error.message,
        details: envelope.error.details,
        requestId: envelope.error.request_id,
      });
    }
    return new ApiRequestError({
      status,
      code: "UNKNOWN_ERROR",
      message: "Không thể hoàn tất yêu cầu. Vui lòng thử lại.",
    });
  }
}

export const apiClient = new ApiClient();

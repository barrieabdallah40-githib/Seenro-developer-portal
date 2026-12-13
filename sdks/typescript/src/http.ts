import {
  SeenroApiError,
  SeenroNetworkError,
  type ApiErrorPayload
} from "./errors.js";

export const DEFAULT_BASE_URL =
  "https://api.seenrotech.com/api/v1";

export interface HttpClientOptions {
  baseUrl?: string;
  token?: string;
  fetch?: typeof fetch;
  headers?: HeadersInit;
}

export interface RequestOptions {
  method?: string;
  query?: Record<string, string | number | boolean | null | undefined>;
  headers?: HeadersInit;
  body?: unknown;
  rawBody?: BodyInit;
  signal?: AbortSignal;
}

export class HttpClient {
  readonly baseUrl: string;

  private readonly token?: string;
  private readonly fetchImpl: typeof fetch;
  private readonly defaultHeaders: Headers;

  constructor(options: HttpClientOptions = {}) {
    this.baseUrl = (options.baseUrl ?? DEFAULT_BASE_URL).replace(/\/+$/, "");
    this.token = options.token;
    this.fetchImpl = options.fetch ?? globalThis.fetch;
    this.defaultHeaders = new Headers(options.headers);

    if (!this.fetchImpl) {
      throw new Error("A Fetch API implementation is required.");
    }
  }

  async request<T>(
    path: string,
    options: RequestOptions = {}
  ): Promise<T> {
    const url = new URL(
      `${this.baseUrl}${path.startsWith("/") ? path : `/${path}`}`
    );

    for (const [key, value] of Object.entries(options.query ?? {})) {
      if (value !== undefined && value !== null) {
        url.searchParams.set(key, String(value));
      }
    }

    const headers = new Headers(this.defaultHeaders);

    new Headers(options.headers).forEach((value, key) => {
      headers.set(key, value);
    });

    if (this.token && !headers.has("Authorization")) {
      headers.set("Authorization", `Bearer ${this.token}`);
    }

    let body: BodyInit | undefined;

    if (options.rawBody !== undefined) {
      body = options.rawBody;
    } else if (options.body !== undefined) {
      headers.set("Content-Type", "application/json");
      body = JSON.stringify(options.body);
    }

    let response: Response;

    try {
      response = await this.fetchImpl(url, {
        method: options.method ?? (body === undefined ? "GET" : "POST"),
        headers,
        body,
        signal: options.signal
      });
    } catch (error) {
      throw new SeenroNetworkError(
        "Could not reach the SEENRO Core API.",
        error
      );
    }

    if (response.status === 204) {
      if (!response.ok) {
        throw new SeenroApiError(
          "Request failed.",
          response.status,
          response.headers
        );
      }

      return undefined as T;
    }

    const text = await response.text();
    let payload: unknown;

    if (text) {
      try {
        payload = JSON.parse(text);
      } catch {
        payload = { message: text };
      }
    }

    if (!response.ok) {
      const data = (
        payload && typeof payload === "object" ? payload : {}
      ) as ApiErrorPayload;

      const message =
        typeof data.message === "string"
          ? data.message
          : typeof data.error === "string"
            ? data.error
            : `SEENRO Core request failed with HTTP ${response.status}.`;

      throw new SeenroApiError(
        message,
        response.status,
        response.headers,
        data
      );
    }

    return payload as T;
  }

  async response(
    path: string,
    options: RequestOptions = {}
  ): Promise<Response> {
    const url = new URL(
      `${this.baseUrl}${path.startsWith("/") ? path : `/${path}`}`
    );

    for (const [key, value] of Object.entries(options.query ?? {})) {
      if (value !== undefined && value !== null) {
        url.searchParams.set(key, String(value));
      }
    }

    const headers = new Headers(this.defaultHeaders);

    new Headers(options.headers).forEach((value, key) => {
      headers.set(key, value);
    });

    if (this.token && !headers.has("Authorization")) {
      headers.set("Authorization", `Bearer ${this.token}`);
    }

    let body = options.rawBody;

    if (options.body !== undefined) {
      headers.set("Content-Type", "application/json");
      body = JSON.stringify(options.body);
    }

    try {
      const response = await this.fetchImpl(url, {
        method: options.method ?? (body === undefined ? "GET" : "POST"),
        headers,
        body,
        signal: options.signal
      });

      if (!response.ok) {
        const text = await response.clone().text();
        let payload: ApiErrorPayload = {};

        try {
          payload = text ? JSON.parse(text) as ApiErrorPayload : {};
        } catch {
          payload = { message: text };
        }

        throw new SeenroApiError(
          typeof payload.message === "string"
            ? payload.message
            : `HTTP ${response.status}`,
          response.status,
          response.headers,
          payload
        );
      }

      return response;
    } catch (error) {
      if (error instanceof SeenroApiError) {
        throw error;
      }

      throw new SeenroNetworkError(
        "Could not reach the SEENRO Core API.",
        error
      );
    }
  }
}

export interface ApiErrorPayload {
  error?: string;
  message?: string;
  code?: string;
  [key: string]: unknown;
}

export class SeenroApiError extends Error {
  readonly status: number;
  readonly code?: string;
  readonly details: unknown;
  readonly headers: Headers;

  constructor(
    message: string,
    status: number,
    headers: Headers,
    payload?: ApiErrorPayload
  ) {
    super(message);
    this.name = "SeenroApiError";
    this.status = status;
    this.headers = headers;
    this.code = payload?.code;
    this.details = payload;
  }
}

export class SeenroNetworkError extends Error {
  readonly cause: unknown;

  constructor(message: string, cause: unknown) {
    super(message);
    this.name = "SeenroNetworkError";
    this.cause = cause;
  }
}

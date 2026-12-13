import { SeenroClient } from "./client.js";

export interface SeenroBrowserClientOptions {
  baseUrl?: string;
  fetch?: typeof fetch;
  headers?: HeadersInit;
}

/**
 * Browser-safe entry point.
 * Do not provide developer API tokens in browser applications.
 */
export class SeenroBrowserClient {
  private readonly client: SeenroClient;

  constructor(options: SeenroBrowserClientOptions = {}) {
    this.client = new SeenroClient(options);
  }

  registerCustomer<T = unknown>(publicProjectId: string, data: Record<string, unknown>) {
    return this.client.registerPublicCustomer<T>(publicProjectId, data);
  }

  loginCustomer<T = unknown>(publicProjectId: string, data: Record<string, unknown>) {
    return this.client.loginPublicCustomer<T>(publicProjectId, data);
  }

  getCustomer<T = unknown>(publicProjectId: string) {
    return this.client.getPublicCustomer<T>(publicProjectId);
  }

  logoutCustomer<T = unknown>(publicProjectId: string) {
    return this.client.logoutPublicCustomer<T>(publicProjectId);
  }
}

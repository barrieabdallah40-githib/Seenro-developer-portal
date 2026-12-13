import { HttpClient, DEFAULT_BASE_URL, type HttpClientOptions } from "./http.js";
import type {
  DeveloperUser,
  Project,
  ProjectRecord,
  ApplicationUser,
  AuthSession,
  StorageKey,
  StorageObject,
  StorageUsage,
  UploadAuthorization,
  UploadedObject,
  ProjectMediaCredential,
  JsonObject
} from "./types.js";

export interface SeenroClientOptions extends HttpClientOptions {}

export class SeenroClient {
  private readonly http: HttpClient;
  private readonly publicHttp: HttpClient;
  private readonly fetchImpl: typeof fetch;
  private readonly defaultHeaders?: HeadersInit;

  constructor(options: SeenroClientOptions = {}) {
    this.fetchImpl = options.fetch ?? globalThis.fetch;
    this.defaultHeaders = options.headers;
    this.http = new HttpClient(options);

    // Public customer routes must never inherit a developer credential.
    this.publicHttp = new HttpClient({
      baseUrl: options.baseUrl ?? DEFAULT_BASE_URL,
      fetch: options.fetch,
      headers: options.headers
    });
  }

  // Low-level access for API routes not yet covered by a helper.
  request<T>(path: string, options: Parameters<HttpClient["request"]>[1] = {}) {
    return this.http.request<T>(path, options);
  }

  // Developer account authentication.
  registerDeveloper<T = DeveloperUser>(data: JsonObject) {
    return this.http.request<T>("/register", { method: "POST", body: data });
  }

  loginDeveloper<T = AuthSession<DeveloperUser>>(data: JsonObject) {
    return this.http.request<T>("/login", { method: "POST", body: data });
  }

  logoutDeveloper<T = unknown>() {
    return this.http.request<T>("/logout", { method: "POST" });
  }

  getDeveloper<T = DeveloperUser>() {
    return this.http.request<T>("/me");
  }

  changeDeveloperPassword<T = unknown>(data: JsonObject) {
    return this.http.request<T>("/change-password", {
      method: "POST",
      body: data
    });
  }

  verifyDeveloperEmail<T = unknown>(data: JsonObject) {
    return this.http.request<T>("/verify-email", {
      method: "POST",
      body: data
    });
  }

  resendDeveloperVerification<T = unknown>(data: JsonObject = {}) {
    return this.http.request<T>("/resend-verification", {
      method: "POST",
      body: data
    });
  }

  requestDeveloperPasswordReset<T = unknown>(data: JsonObject) {
    return this.http.request<T>("/forgot-password", {
      method: "POST",
      body: data
    });
  }

  resetDeveloperPassword<T = unknown>(data: JsonObject) {
    return this.http.request<T>("/reset-password", {
      method: "POST",
      body: data
    });
  }

  // Developer API keys.
  listDeveloperKeys<T = unknown>() {
    return this.http.request<T>("/keys");
  }

  createDeveloperKey<T = unknown>(data: JsonObject) {
    return this.http.request<T>("/keys", { method: "POST", body: data });
  }

  revokeDeveloperKey<T = unknown>(keyId: number | string) {
    return this.http.request<T>(`/keys/${encodeURIComponent(keyId)}`, {
      method: "DELETE"
    });
  }

  // Projects.
  listProjects<T = Project[]>() {
    return this.http.request<T>("/developer/projects");
  }

  createProject<T = Project>(data: JsonObject) {
    return this.http.request<T>("/developer/projects", {
      method: "POST",
      body: data
    });
  }

  getProject<T = Project>(projectId: number | string) {
    return this.http.request<T>(
      `/developer/projects/${encodeURIComponent(projectId)}`
    );
  }

  deleteProject<T = unknown>(projectId: number | string) {
    return this.http.request<T>(
      `/developer/projects/${encodeURIComponent(projectId)}`,
      { method: "DELETE" }
    );
  }

  // Project data / collections.
  listRecords<T = ProjectRecord[]>(
    projectId: number | string,
    collection: string,
    query: Record<string, string | number | boolean | null | undefined> = {}
  ) {
    return this.http.request<T>(
      `/projects/${encodeURIComponent(projectId)}/collections/${encodeURIComponent(collection)}/records`,
      { query }
    );
  }

  createRecord<T = ProjectRecord>(
    projectId: number | string,
    collection: string,
    data: JsonObject
  ) {
    return this.http.request<T>(
      `/projects/${encodeURIComponent(projectId)}/collections/${encodeURIComponent(collection)}/records`,
      { method: "POST", body: data }
    );
  }

  getRecord<T = ProjectRecord>(
    projectId: number | string,
    collection: string,
    recordId: number | string
  ) {
    return this.http.request<T>(
      `/projects/${encodeURIComponent(projectId)}/collections/${encodeURIComponent(collection)}/records/${encodeURIComponent(recordId)}`
    );
  }

  updateRecord<T = ProjectRecord>(
    projectId: number | string,
    collection: string,
    recordId: number | string,
    data: JsonObject
  ) {
    return this.http.request<T>(
      `/projects/${encodeURIComponent(projectId)}/collections/${encodeURIComponent(collection)}/records/${encodeURIComponent(recordId)}`,
      { method: "PUT", body: data }
    );
  }

  deleteRecord<T = unknown>(
    projectId: number | string,
    collection: string,
    recordId: number | string
  ) {
    return this.http.request<T>(
      `/projects/${encodeURIComponent(projectId)}/collections/${encodeURIComponent(collection)}/records/${encodeURIComponent(recordId)}`,
      { method: "DELETE" }
    );
  }

  // Protected customer authentication (developer credential required).
  registerCustomer<T = AuthSession<ApplicationUser>>(
    projectId: number | string,
    data: JsonObject
  ) {
    return this.http.request<T>(
      `/projects/${encodeURIComponent(projectId)}/auth/register`,
      { method: "POST", body: data }
    );
  }

  loginCustomer<T = AuthSession<ApplicationUser>>(
    projectId: number | string,
    data: JsonObject
  ) {
    return this.http.request<T>(
      `/projects/${encodeURIComponent(projectId)}/auth/login`,
      { method: "POST", body: data }
    );
  }

  getCustomer<T = ApplicationUser>(projectId: number | string) {
    return this.http.request<T>(
      `/projects/${encodeURIComponent(projectId)}/auth/me`
    );
  }

  logoutCustomer<T = unknown>(projectId: number | string) {
    return this.http.request<T>(
      `/projects/${encodeURIComponent(projectId)}/auth/logout`,
      { method: "POST" }
    );
  }

  // Public customer authentication (no developer credential sent).
  registerPublicCustomer<T = AuthSession<ApplicationUser>>(
    publicProjectId: string,
    data: JsonObject
  ) {
    return this.publicHttp.request<T>(
      `/public/projects/${encodeURIComponent(publicProjectId)}/auth/register`,
      { method: "POST", body: data }
    );
  }

  loginPublicCustomer<T = AuthSession<ApplicationUser>>(
    publicProjectId: string,
    data: JsonObject
  ) {
    return this.publicHttp.request<T>(
      `/public/projects/${encodeURIComponent(publicProjectId)}/auth/login`,
      { method: "POST", body: data }
    );
  }

  getPublicCustomer<T = ApplicationUser>(publicProjectId: string) {
    return this.publicHttp.request<T>(
      `/public/projects/${encodeURIComponent(publicProjectId)}/auth/me`
    );
  }

  logoutPublicCustomer<T = unknown>(publicProjectId: string) {
    return this.publicHttp.request<T>(
      `/public/projects/${encodeURIComponent(publicProjectId)}/auth/logout`,
      { method: "POST" }
    );
  }

  // Allowed origins for customer authentication.
  getAuthOrigins<T = unknown>(projectId: number | string) {
    return this.http.request<T>(
      `/developer/projects/${encodeURIComponent(projectId)}/auth/origins`
    );
  }

  updateAuthOrigins<T = unknown>(
    projectId: number | string,
    data: JsonObject
  ) {
    return this.http.request<T>(
      `/developer/projects/${encodeURIComponent(projectId)}/auth/origins`,
      { method: "PUT", body: data }
    );
  }

  // Storage key management.
  listStorageKeys<T = StorageKey[]>(projectId: number | string) {
    return this.http.request<T>(
      `/projects/${encodeURIComponent(projectId)}/storage/keys`
    );
  }

  createStorageKey<T = StorageKey>(
    projectId: number | string,
    data: JsonObject
  ) {
    return this.http.request<T>(
      `/projects/${encodeURIComponent(projectId)}/storage/keys`,
      { method: "POST", body: data }
    );
  }

  revokeStorageKey<T = unknown>(
    projectId: number | string,
    keyId: number | string
  ) {
    return this.http.request<T>(
      `/projects/${encodeURIComponent(projectId)}/storage/keys/${encodeURIComponent(keyId)}`,
      { method: "DELETE" }
    );
  }

  // Storage objects.
  listStorageObjects<T = StorageObject[]>(
    projectId: number | string,
    query: Record<string, string | number | boolean | null | undefined> = {}
  ) {
    return this.http.request<T>(
      `/projects/${encodeURIComponent(projectId)}/storage/objects`,
      { query }
    );
  }

  uploadStorageObject(
    projectId: number | string,
    storageKey: string,
    file: Blob,
    filename: string,
    contentType?: string
  ) {
    const headers = new Headers({
      Authorization: `Bearer ${storageKey}`,
      "X-Filename": filename
    });

    if (contentType) headers.set("Content-Type", contentType);

    return this.http.request<UploadedObject>(
      `/projects/${encodeURIComponent(projectId)}/storage/objects`,
      { method: "POST", rawBody: file, headers }
    );
  }

  getStorageObject<T = StorageObject>(
    projectId: number | string,
    objectId: string
  ) {
    return this.http.request<T>(
      `/projects/${encodeURIComponent(projectId)}/storage/objects/${encodeURIComponent(objectId)}`
    );
  }

  deleteStorageObject<T = unknown>(
    projectId: number | string,
    objectId: string
  ) {
    return this.http.request<T>(
      `/projects/${encodeURIComponent(projectId)}/storage/objects/${encodeURIComponent(objectId)}`,
      { method: "DELETE" }
    );
  }

  getStorageUsage<T = StorageUsage>(projectId: number | string) {
    return this.http.request<T>(
      `/projects/${encodeURIComponent(projectId)}/storage/usage`
    );
  }

  // Customer upload authorizations and temporary upload tokens.
  createUploadAuthorization<T = UploadAuthorization>(
    projectId: number | string,
    data: JsonObject
  ) {
    return this.http.request<T>(
      `/projects/${encodeURIComponent(projectId)}/storage/uploads`,
      { method: "POST", body: data }
    );
  }

  cancelUploadAuthorization<T = unknown>(
    projectId: number | string,
    uploadId: string
  ) {
    return this.http.request<T>(
      `/projects/${encodeURIComponent(projectId)}/storage/uploads/${encodeURIComponent(uploadId)}`,
      { method: "DELETE" }
    );
  }

  uploadAuthorizedObject<T = UploadedObject>(
    uploadToken: string,
    file: Blob,
    filename?: string,
    contentType?: string
  ) {
    const headers = new Headers({
      Authorization: `Bearer ${uploadToken}`
    });

    if (filename) headers.set("X-Filename", filename);
    if (contentType) headers.set("Content-Type", contentType);

    // Temporary upload credentials are used only for this upload request.
    const uploadHttp = new HttpClient({
      baseUrl: this.http.baseUrl,
      fetch: this.fetchImpl,
      headers: this.defaultHeaders
    });

    return uploadHttp.request<T>("/storage/uploads", {
      method: "PUT",
      rawBody: file,
      headers
    });
  }

  // Project-wide media access credentials.
  createProjectMediaCredential<T = ProjectMediaCredential>(
    projectId: number | string,
    data: JsonObject = {}
  ) {
    return this.http.request<T>(
      `/projects/${encodeURIComponent(projectId)}/storage/media-access`,
      { method: "POST", body: data }
    );
  }

  revokeProjectMediaCredential<T = unknown>(
    projectId: number | string,
    data: JsonObject
  ) {
    return this.http.request<T>(
      `/projects/${encodeURIComponent(projectId)}/storage/media-access`,
      { method: "DELETE", body: data }
    );
  }

  // Retrieve media using an sma_ project-wide media credential.
  async getProjectMedia(
    projectId: number | string,
    objectId: string,
    mediaToken: string,
    options: { range?: string; signal?: AbortSignal } = {}
  ) {
    const headers = new Headers({
      Authorization: `Bearer ${mediaToken}`
    });

    if (options.range) headers.set("Range", options.range);

    const mediaHttp = new HttpClient({
      baseUrl: this.http.baseUrl,
      fetch: this.fetchImpl,
      headers: this.defaultHeaders
    });

    return mediaHttp.response(
      `/storage/media/${encodeURIComponent(projectId)}/${encodeURIComponent(objectId)}`,
      { headers, signal: options.signal }
    );
  }

  // Private media retrieval using the customer's application session.
  getPrivateCustomerMedia(
    projectId: number | string,
    objectId: string,
    customerToken: string,
    options: { range?: string; signal?: AbortSignal } = {}
  ) {
    const headers = new Headers({
      Authorization: `Bearer ${customerToken}`
    });

    if (options.range) headers.set("Range", options.range);

    const mediaHttp = new HttpClient({
      baseUrl: this.http.baseUrl,
      fetch: this.fetchImpl,
      headers: this.defaultHeaders
    });

    return mediaHttp.response(
      `/projects/${encodeURIComponent(projectId)}/storage/media/${encodeURIComponent(objectId)}`,
      { headers, signal: options.signal }
    );
  }

  // Unlisted and public media retrieval.
  getSharedMedia<T = Response>(shareToken: string) {
    const mediaHttp = new HttpClient({
      baseUrl: this.http.baseUrl,
      fetch: this.fetchImpl,
      headers: this.defaultHeaders
    });
    return mediaHttp.response(
      `/storage/shared/${encodeURIComponent(shareToken)}`
    ) as Promise<T>;
  }

  getPublicPageMedia<T = Response>(
    projectId: number | string,
    pageKey: string,
    objectId: string
  ) {
    const mediaHttp = new HttpClient({
      baseUrl: this.http.baseUrl,
      fetch: this.fetchImpl,
      headers: this.defaultHeaders
    });
    return mediaHttp.response(
      `/storage/public/${encodeURIComponent(projectId)}/${encodeURIComponent(pageKey)}/${encodeURIComponent(objectId)}`
    ) as Promise<T>;
  }

  // Storage sharing and access management.
  linkStorageCustomer<T = unknown>(
    projectId: number | string,
    data: JsonObject
  ) {
    return this.http.request<T>(
      `/projects/${encodeURIComponent(projectId)}/storage/customers/link`,
      { method: "POST", body: data }
    );
  }

  createStorageGroup<T = unknown>(
    projectId: number | string,
    data: JsonObject
  ) {
    return this.http.request<T>(
      `/projects/${encodeURIComponent(projectId)}/storage/groups`,
      { method: "POST", body: data }
    );
  }

  addStorageGroupMember<T = unknown>(
    projectId: number | string,
    groupKey: string,
    data: JsonObject
  ) {
    return this.http.request<T>(
      `/projects/${encodeURIComponent(projectId)}/storage/groups/${encodeURIComponent(groupKey)}/members`,
      { method: "POST", body: data }
    );
  }

  createStoragePage<T = unknown>(
    projectId: number | string,
    data: JsonObject
  ) {
    return this.http.request<T>(
      `/projects/${encodeURIComponent(projectId)}/storage/pages`,
      { method: "POST", body: data }
    );
  }

  createStorageShare<T = unknown>(
    projectId: number | string,
    data: JsonObject
  ) {
    return this.http.request<T>(
      `/projects/${encodeURIComponent(projectId)}/storage/shares`,
      { method: "POST", body: data }
    );
  }

  revokeStorageShare<T = unknown>(
    projectId: number | string,
    data: JsonObject
  ) {
    return this.http.request<T>(
      `/projects/${encodeURIComponent(projectId)}/storage/shares/revoke`,
      { method: "POST", body: data }
    );
  }
}

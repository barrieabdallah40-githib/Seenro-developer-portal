export type JsonObject = Record<string, unknown>;

export interface DeveloperUser {
  user_id: number | string;
  email: string;
}

export interface Project {
  id: number;
  name: string;
  public_id?: string;
  created_at?: number | string;
}

export interface ProjectRecord {
  id: number;
  data: JsonObject;
  created_at: number | string;
  updated_at: number | string;
}

export interface ApplicationUser {
  id: number;
  phone_number: string;
  email?: string | null;
  phone_verified?: boolean;
}

export interface AuthSession<TUser> {
  user: TUser;
  access_token: string;
  token_type: "Bearer" | string;
  expires_in: number;
}

export interface StorageKey {
  id: number;
  name: string;
  prefix: string;
  can_read: boolean;
  can_write: boolean;
  can_issue_uploads: boolean;
  created_at: number;
  revoked_at: number | null;
}

export interface StorageObject {
  object_id: string;
  filename: string;
  content_type: string;
  size_bytes: number;
  sha256: string;
  created_at: number;
}

export interface StorageUsage {
  project_id: number;
  free_capacity_bytes: number;
  purchased_capacity_bytes: number;
  monthly_capacity_bytes: number;
  total_capacity_bytes: number;
  used_bytes: number;
  available_bytes: number;
  account_free_capacity_bytes: number;
  account_free_used_bytes: number;
  account_free_available_bytes: number;
  project_paid_capacity_bytes: number;
  project_paid_used_bytes: number;
  project_paid_available_bytes: number;
  legacy_used_bytes: number;
  project_used_bytes: number;
  usage_includes_pending_deletion: boolean;
}

export interface UploadAuthorization {
  upload_id: string;
  token: string;
  expires_at: number;
  max_bytes: number;
  customer_ref: string;
  warning: string;
}

export interface UploadedObject {
  upload_id?: string;
  object_id: string;
  filename: string;
  content_type: string;
  size_bytes: number;
  sha256: string;
  duration_ms?: number | null;
}

export interface ProjectMediaCredential {
  token_id: number;
  project_id: number;
  token: string;
  authorization_scheme: "Bearer";
  retrieval_path_template: string;
  expires_at: null;
  message: string;
}

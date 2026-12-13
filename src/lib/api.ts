"use client";

import { ALLOWED_IMAGE_MIME_TYPES, API_BASE, MAX_IMAGE_BYTES } from "./constants";
import { authClient } from "./auth-client";

export class ApiError extends Error {
  readonly status: number;
  readonly code: string;
  readonly details?: unknown;

  constructor(status: number, code: string, message: string, details?: unknown) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

interface ApiErrorBody {
  error?: {
    code?: string;
    message?: string;
    details?: unknown;
  };
}

function resolveApiPath(path: string): string {
  if (path === API_BASE || path.startsWith(`${API_BASE}/`)) return path;
  return `${API_BASE}${path.startsWith("/") ? "" : "/"}${path}`;
}

async function getAccessToken(): Promise<string | null> {
  const { data, error } = await authClient.token();
  if (error || !data?.token) return null;
  return data.token;
}

/**
 * Fetch a PizzaHub API route with the Better Auth session cookie plus a
 * short-lived JWT bearer token. The server re-reads the user from MongoDB on
 * every request, so role or block changes apply immediately even while an
 * older JWT is still valid.
 */
export async function apiFetch<T>(path: string, init: RequestInit = {}): Promise<T> {
  const token = await getAccessToken();

  const headers = new Headers(init.headers);
  headers.set("Accept", "application/json");
  if (init.body !== undefined && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }
  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  const response = await fetch(resolveApiPath(path), {
    ...init,
    headers,
    credentials: "include",
  });

  return parseResponse<T>(response);
}

/**
 * Uploads a validated JPEG, PNG, or WebP image through the PizzaHub vendor
 * upload endpoint so the ImgBB API key never touches the browser.
 */
export async function uploadVendorImage(file: File): Promise<{ url: string }> {
  const mimeType = file.type.split(";")[0]?.trim().toLowerCase() ?? "";
  if (!ALLOWED_IMAGE_MIME_TYPES.includes(mimeType as (typeof ALLOWED_IMAGE_MIME_TYPES)[number])) {
    throw new ApiError(
      415,
      "UNSUPPORTED_IMAGE_TYPE",
      "Only JPEG, PNG, and WebP images are supported.",
    );
  }
  if (file.size === 0) {
    throw new ApiError(400, "IMAGE_REQUIRED", "Choose an image file to upload.");
  }
  if (file.size > MAX_IMAGE_BYTES) {
    throw new ApiError(
      413,
      "IMAGE_TOO_LARGE",
      "The image must be 5 MB or smaller.",
    );
  }

  const response = await apiFetch<{ image: { url: string } }>("/vendor/uploads", {
    method: "POST",
    headers: {
      "Content-Type": mimeType,
    },
    body: file,
  });

  return response.image;
}

/**
 * Fetch a public API route without requesting a JWT. Used by menu browsing so
 * anonymous visitors never touch the authenticated token endpoint.
 */
export async function publicFetch<T>(path: string, init: RequestInit = {}): Promise<T> {
  const headers = new Headers(init.headers);
  headers.set("Accept", "application/json");
  if (init.body !== undefined && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  const response = await fetch(resolveApiPath(path), {
    ...init,
    headers,
  });

  return parseResponse<T>(response);
}

async function parseResponse<T>(response: Response): Promise<T> {
  if (response.status === 204) {
    return undefined as T;
  }

  const payload = (await response.json().catch(() => null)) as (T & ApiErrorBody) | null;

  if (!response.ok) {
    const body = (payload ?? {}) as ApiErrorBody;
    throw new ApiError(
      response.status,
      body.error?.code ?? "API_ERROR",
      body.error?.message ?? "The request could not be completed.",
      body.error?.details,
    );
  }

  return payload as T;
}

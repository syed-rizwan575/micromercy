"use client";

import { getDeviceFingerprint } from "@/lib/client/storage";

/** fetch wrapper that always sends the device fingerprint header (anti-spam hashing). */
export async function apiFetch<T = unknown>(
  url: string,
  init: RequestInit = {}
): Promise<{ ok: boolean; status: number; data: T }> {
  const headers = new Headers(init.headers);
  headers.set("x-mm-fp", getDeviceFingerprint());
  if (init.body && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }
  const res = await fetch(url, { ...init, headers });
  let data: unknown = null;
  try {
    data = await res.json();
  } catch {
    data = null;
  }
  return { ok: res.ok, status: res.status, data: data as T };
}

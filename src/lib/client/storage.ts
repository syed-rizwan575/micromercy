"use client";

const TRACKING_KEY = "mm_tracking_codes";
const COMPLAINT_KEY = "mm_complaint_ids";
const FP_KEY = "mm_device_fp";

export function getSavedTrackingCodes(): string[] {
  try {
    const raw = window.localStorage.getItem(TRACKING_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((c) => typeof c === "string") : [];
  } catch {
    return [];
  }
}

export function saveTrackingCode(code: string): void {
  try {
    const codes = getSavedTrackingCodes();
    if (!codes.includes(code)) {
      codes.unshift(code);
      window.localStorage.setItem(TRACKING_KEY, JSON.stringify(codes.slice(0, 25)));
    }
  } catch {
    /* ignore */
  }
}

export function clearTrackingCodes(): void {
  try {
    window.localStorage.removeItem(TRACKING_KEY);
  } catch {
    /* ignore */
  }
}

export function getSavedComplaintIds(): string[] {
  try {
    const raw = window.localStorage.getItem(COMPLAINT_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((c) => typeof c === "string") : [];
  } catch {
    return [];
  }
}

export function saveComplaintId(id: string): void {
  try {
    const ids = getSavedComplaintIds();
    if (!ids.includes(id)) {
      ids.unshift(id);
      window.localStorage.setItem(COMPLAINT_KEY, JSON.stringify(ids.slice(0, 50)));
    }
  } catch {
    /* ignore */
  }
}

export function removeComplaintId(id: string): void {
  try {
    const ids = getSavedComplaintIds().filter((c) => c !== id);
    window.localStorage.setItem(COMPLAINT_KEY, JSON.stringify(ids));
  } catch {
    /* ignore */
  }
}

/** Stable pseudo-random device fingerprint stored in localStorage. */
export function getDeviceFingerprint(): string {
  try {
    let fp = window.localStorage.getItem(FP_KEY);
    if (!fp) {
      const arr = new Uint8Array(16);
      crypto.getRandomValues(arr);
      fp = Array.from(arr, (b) => b.toString(16).padStart(2, "0")).join("");
      window.localStorage.setItem(FP_KEY, fp);
    }
    return fp;
  } catch {
    return "no-fp";
  }
}

import { siteUrl } from "@/lib/site-url";

export type GoogleProduct = "youtube" | "gbp";

export const GOOGLE_SCOPES: Record<GoogleProduct, string[]> = {
  youtube: [
    "https://www.googleapis.com/auth/youtube.upload",
    "https://www.googleapis.com/auth/youtube.readonly",
    "https://www.googleapis.com/auth/yt-analytics.readonly",
  ],
  gbp: ["https://www.googleapis.com/auth/business.manage"],
};

export function googleRedirectUri(origin: string) {
  return `${siteUrl(origin)}/api/connect/google/callback`;
}

export async function googleGet<T>(url: string, accessToken: string): Promise<T> {
  const res = await fetch(url, {
    headers: { Authorization: `Bearer ${accessToken}` },
    cache: "no-store",
  });
  const json = await res.json();
  if (!res.ok) {
    const err = new Error(json.error?.message ?? `Google ${res.status}`);
    (err as Error & { status?: number }).status = res.status;
    throw err;
  }
  return json as T;
}

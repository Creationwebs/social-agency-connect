import { siteUrl } from "@/lib/site-url";

export const GRAPH_VERSION = "v26.0";
export const GRAPH = `https://graph.facebook.com/${GRAPH_VERSION}`;

// Permisos para publicar y leer métricas de páginas e Instagram.
// Con acceso estándar funcionan para quienes tienen rol en la app;
// para clientes externos hace falta la revisión de Meta.
export const META_SCOPES = [
  "pages_show_list",
  "pages_read_engagement",
  "pages_manage_posts",
  "read_insights",
  "business_management",
  "instagram_basic",
  "instagram_content_publish",
  "instagram_manage_insights",
];

export function metaRedirectUri(origin: string) {
  return `${siteUrl(origin)}/api/connect/meta/callback`;
}

export async function graphGet<T>(
  path: string,
  params: Record<string, string>,
): Promise<T> {
  const url = new URL(`${GRAPH}${path}`);
  for (const [k, v] of Object.entries(params)) url.searchParams.set(k, v);
  const res = await fetch(url, { cache: "no-store" });
  const json = await res.json();
  if (!res.ok || json.error) {
    throw new Error(json.error?.message ?? `Graph API ${res.status}`);
  }
  return json as T;
}

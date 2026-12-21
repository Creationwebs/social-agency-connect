// URL pública de la app. Usa NEXT_PUBLIC_SITE_URL si existe;
// si no, el origen de la petición actual (así nunca sale "undefined").
export function siteUrl(fallbackOrigin?: string): string {
  const fromEnv = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  const base = fromEnv || fallbackOrigin || "";
  return base.replace(/\/+$/, "");
}

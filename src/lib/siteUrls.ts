export const SITE_ORIGIN = "https://manyangdisabilityfoundation.org";

export function canonicalUrl(path: string): string {
  const pathname = path.split(/[?#]/)[0] || "/";
  const normalized = pathname === "/index.html" ? "/" : pathname.replace(/\/+$/, "") || "/";
  return `${SITE_ORIGIN}${normalized.startsWith("/") ? normalized : `/${normalized}`}`;
}

// Normalize only the foundation's hosts; preview, callbacks and POST requests stay untouched.
export function canonicalRedirect(requestUrl: string, method = "GET"): string | null {
  const url = new URL(requestUrl);
  if (!["GET", "HEAD"].includes(method) || !["manyangdisabilityfoundation.org", "www.manyangdisabilityfoundation.org"].includes(url.hostname)) return null;
  const target = `${canonicalUrl(url.pathname)}${url.search}`;
  return target === url.href ? null : target;
}

export function escapeXml(value: string): string {
  return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&apos;");
}
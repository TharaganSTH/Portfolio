// A production canonical URL is public configuration, not a secret.
export const DEFAULT_SITE_URL = "https://tharagan-portfolio.vercel.app";

export function normalizeSiteUrl(value = DEFAULT_SITE_URL) {
  const url = new URL(value.trim());
  if (!["http:", "https:"].includes(url.protocol) || url.username || url.password || url.search || url.hash) {
    throw new Error("SITE_URL must be an absolute HTTP(S) site URL without credentials, query, or fragment.");
  }
  return url.href.replace(/\/+$/, "");
}

export function replaceSiteUrl(html, value) {
  const url = normalizeSiteUrl(value);
  // Escape HTML attributes for a safe build-time substitution.
  const safe = url.replaceAll("&", "&amp;").replaceAll('"', "&quot;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
  return html.replaceAll("%SITE_URL%", safe);
}

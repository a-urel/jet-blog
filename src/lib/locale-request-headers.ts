import { localeRequestHeader, type InterfaceLocale } from "./interface-locales";

// Server Actions cannot read the [locale] root parameter; they read this
// header (src/i18n/request.ts), and it always overwrites a client-sent value.
// Page renders (GET and HEAD) read the root parameter and never the header,
// so they get no override: a runtime may refuse to serve a cached page for a
// request whose headers the proxy changed (vinext does). A page request that
// carries the header itself still has it removed.
// Returns null when the request headers must stay untouched.
export function localeRequestHeaders(
  method: string,
  headers: Headers,
  locale: InterfaceLocale,
): Headers | null {
  const pageRender = method === "GET" || method === "HEAD";

  if (pageRender && !headers.has(localeRequestHeader)) return null;

  const requestHeaders = new Headers(headers);

  if (pageRender) {
    requestHeaders.delete(localeRequestHeader);
  } else {
    requestHeaders.set(localeRequestHeader, locale);
  }

  return requestHeaders;
}

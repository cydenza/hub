import { NextResponse, type NextRequest } from "next/server";
import { LOCALES } from "./lib/i18n";

/**
 * `/` has no language of its own, so send it to one. Every real page lives
 * under /ko or /en, which is what lets the root layout sit inside the
 * [locale] segment and set <html lang> for real.
 */
export function proxy(request: NextRequest) {
  const preferred = (request.headers.get("accept-language") ?? "")
    .split(",")[0]
    .trim()
    .toLowerCase();

  const locale = LOCALES.find((candidate) => preferred.startsWith(candidate)) ?? "en";

  const url = request.nextUrl.clone();
  url.pathname = `/${locale}`;
  return NextResponse.redirect(url);
}

export const config = { matcher: "/" };

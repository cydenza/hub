import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { COPY, LOCALES, isLocale } from "@/lib/i18n";
import { siteUrl } from "@/lib/site";
import type { Locale } from "@/lib/types";
import "../globals.css";

export const dynamicParams = false;

export function generateStaticParams() {
  return LOCALES.map((locale) => ({ locale }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const copy = COPY[isLocale(locale) ? locale : "en"];

  return {
    metadataBase: new URL(siteUrl()),
    title: copy.meta.title,
    description: copy.meta.description,
    alternates: {
      canonical: `/${locale}`,
      languages: { ko: "/ko", en: "/en" },
    },
    openGraph: {
      title: copy.meta.title,
      description: copy.meta.description,
      locale: locale === "ko" ? "ko_KR" : "en_US",
      type: "website",
    },
  };
}

/**
 * Applies the stored theme before first paint, so a dark-mode visitor never
 * sees a white flash. Kept inline and tiny on purpose.
 */
const THEME_INIT = `
try {
  var t = localStorage.getItem('hub-theme');
  if (t === 'dark' || t === 'light') document.documentElement.dataset.theme = t;
} catch (e) {}
`;

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();

  return (
    <html lang={locale as Locale} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT }} />
      </head>
      <body>{children}</body>
    </html>
  );
}

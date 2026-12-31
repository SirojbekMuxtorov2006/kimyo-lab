import type { Metadata, Viewport } from "next";
import { Inter, JetBrains_Mono, Lexend, Unbounded } from "next/font/google";
import { NextIntlClientProvider, hasLocale } from "next-intl";
import { notFound } from "next/navigation";
import { routing } from "@/i18n/routing";
import { Providers } from "@/components/providers/providers";
import { siteConfig } from "@/lib/constants/site";
import "@/styles/tailwind-compiled.css";

const body = Lexend({
  subsets: ["latin", "latin-ext"],
  variable: "--font-body",
  display: "swap",
});

const hero = Unbounded({
  subsets: ["latin", "latin-ext", "cyrillic"],
  variable: "--font-hero",
  display: "swap",
});

const title = Inter({
  subsets: ["latin", "latin-ext", "cyrillic"],
  variable: "--font-title",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin", "cyrillic"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-jetbrains",
  display: "swap",
});

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  title: {
    default: siteConfig.name,
    template: "%s · kimyo-lab",
  },
  description: siteConfig.description,
  applicationName: siteConfig.name,
  keywords: [
    "kimyo",
    "virtual laboratoriya",
    "AI repetitor",
    "davriy jadval",
    "molekulalar",
    "kimyo ta'limi",
    "O'zbekiston",
    "O'zbekiston maktablari",
    "kimyo darsi",
    "maktab kimyo kabineti",
    "universitet laboratoriyasi",
    "EdTech",
  ],
  authors: [{ name: siteConfig.name }],
  creator: siteConfig.name,
  formatDetection: {
    telephone: false,
  },
  openGraph: {
    siteName: siteConfig.name,
    type: "website",
    locale: "uz_UZ",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f7f7fc" },
    { media: "(prefers-color-scheme: dark)", color: "#080b14" },
  ],
};

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;

  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }

  return (
    <html
      lang={locale}
      suppressHydrationWarning
      className={`${body.variable} ${title.variable} ${hero.variable} ${jetbrainsMono.variable} overflow-x-clip`}
    >
      <body className="overflow-x-clip font-sans bg-background text-foreground antialiased">
        <NextIntlClientProvider>
          <Providers>{children}</Providers>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}

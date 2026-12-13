import type { Metadata } from "next";
import Script from "next/script";
import { Hanken_Grotesk, IBM_Plex_Mono, Instrument_Sans, Instrument_Serif, Newsreader, Patrick_Hand, Schibsted_Grotesk } from "next/font/google";
import { Suspense } from "react";
import { Analytics } from "@/components/Analytics";
import { PassNudge } from "@/components/PassNudge";
import { ThemeSwitcher } from "@/components/ThemeSwitcher";
import { APP_NAME } from "@/lib/brand";
import { DEFAULT_THEME, THEME_SWITCHER, themeBootScript } from "@/lib/theme";
import "./globals.css";

// Each theme picks its faces in app/globals.css ([data-theme] blocks) from these variables.
// Night (current look)
const instrumentSans = Instrument_Sans({ variable: "--ff-instrument-sans", subsets: ["latin"] });
const instrumentSerif = Instrument_Serif({ variable: "--ff-instrument-serif", subsets: ["latin"], weight: "400", style: ["normal", "italic"] });
const patrickHand = Patrick_Hand({ variable: "--ff-patrick-hand", subsets: ["latin"], weight: "400" });
// Toile
const newsreader = Newsreader({ variable: "--ff-newsreader", subsets: ["latin"], style: ["normal", "italic"], axes: ["opsz"] });
const hanken = Hanken_Grotesk({ variable: "--ff-hanken", subsets: ["latin"] });
// Riso
const schibsted = Schibsted_Grotesk({ variable: "--ff-schibsted", subsets: ["latin"] });
const plexMono = IBM_Plex_Mono({ variable: "--ff-plex-mono", subsets: ["latin"], weight: ["400", "500"] });

const fontVars = [instrumentSans, instrumentSerif, patrickHand, newsreader, hanken, schibsted, plexMono].map((f) => f.variable).join(" ");

export const metadata: Metadata = {
  metadataBase: new URL("https://eeg-rental-finder.netlify.app"),
  openGraph: { images: [{ url: "/illustrations/og-art.webp", width: 1200, height: 630 }] },
  twitter: { card: "summary_large_image", images: ["/illustrations/og-art.webp"] },
  title: `${APP_NAME} · Every NYC listing, fact-checked`,
  description:
    "Paste a listing. We check its claims against city records, show you the building floor by floor, and walk you around the block before you sign.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" data-theme={DEFAULT_THEME} suppressHydrationWarning className={`${fontVars} h-full antialiased`}>
      <body className="min-h-full flex flex-col">
        <Script id="theme-boot" strategy="beforeInteractive">
          {themeBootScript}
        </Script>
        {children}
        <InkFilters />
        <PassNudge mode="toast" />
        <Suspense>
          <Analytics />
        </Suspense>
        {THEME_SWITCHER && <ThemeSwitcher />}
      </body>
    </html>
  );
}

/** One-ink print filters: Toile prints art in cobalt on paper, Riso adds grain to it. */
function InkFilters() {
  return (
    <svg aria-hidden width="0" height="0" style={{ position: "absolute" }}>
      <filter id="ink-toile" colorInterpolationFilters="sRGB">
        <feColorMatrix type="matrix" values="0.33 0.33 0.33 0 0  0.33 0.33 0.33 0 0  0.33 0.33 0.33 0 0  0 0 0 1 0" />
        <feComponentTransfer>
          <feFuncR type="table" tableValues="0.106 0.169 0.62 0.984" />
          <feFuncG type="table" tableValues="0.11 0.188 0.64 0.984" />
          <feFuncB type="table" tableValues="0.47 0.784 0.93 0.969" />
        </feComponentTransfer>
      </filter>
      <filter id="ink-toile-neg" colorInterpolationFilters="sRGB">
        <feColorMatrix type="matrix" values="0.33 0.33 0.33 0 0  0.33 0.33 0.33 0 0  0.33 0.33 0.33 0 0  0 0 0 1 0" />
        <feComponentTransfer>
          <feFuncR type="table" tableValues="0.984 0.62 0.169 0.106" />
          <feFuncG type="table" tableValues="0.984 0.64 0.188 0.11" />
          <feFuncB type="table" tableValues="0.969 0.93 0.784 0.47" />
        </feComponentTransfer>
      </filter>
      <filter id="ink-riso" x="0" y="0" width="100%" height="100%">
        <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="4" result="n" />
        <feColorMatrix in="n" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -0.8 1.3" result="speckle" />
        <feComposite in="SourceGraphic" in2="speckle" operator="in" />
      </filter>
    </svg>
  );
}

import type { Metadata } from "next";
import { Instrument_Sans, Instrument_Serif, Patrick_Hand } from "next/font/google";
import "./globals.css";

// FONTS ARE PLACEHOLDERS (Laxman wants new ones). Swap them here only;
// the CSS variables below are what the rest of the app uses.
const body = Instrument_Sans({ variable: "--font-body", subsets: ["latin"] });
const display = Instrument_Serif({
  variable: "--font-display-face",
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
});
const hand = Patrick_Hand({ variable: "--font-hand-face", subsets: ["latin"], weight: "400" });

export const metadata: Metadata = {
  metadataBase: new URL("https://eeg-rental-finder.netlify.app"),
  openGraph: { images: [{ url: "/illustrations/og-art.webp", width: 1200, height: 630 }] },
  twitter: { card: "summary_large_image", images: ["/illustrations/og-art.webp"] },
  title: "[App name] · Every NYC listing, fact-checked",
  description:
    "Paste a listing. We check its claims against city records, show you the building floor by floor, and walk you around the block before you sign.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${body.variable} ${display.variable} ${hand.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}

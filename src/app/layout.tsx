import type { Metadata } from "next";
import {
  Caveat,
  EB_Garamond,
  IBM_Plex_Mono,
  IBM_Plex_Sans,
  Noto_Serif_TC,
  Patrick_Hand,
} from "next/font/google";
import "./globals.css";

const plexSans = IBM_Plex_Sans({
  variable: "--font-plex-sans",
  weight: ["400", "500", "600", "700"],
  subsets: ["latin"],
});

const plexMono = IBM_Plex_Mono({
  variable: "--font-plex-mono",
  weight: ["400", "500", "600"],
  subsets: ["latin"],
});

const ebGaramond = EB_Garamond({
  variable: "--font-garamond",
  weight: ["400", "500", "600"],
  style: ["normal", "italic"],
  subsets: ["latin"],
});

const caveat = Caveat({
  variable: "--font-caveat",
  weight: ["600", "700"],
  subsets: ["latin"],
});

const patrickHand = Patrick_Hand({
  variable: "--font-patrick",
  weight: "400",
  subsets: ["latin"],
});

const notoSerifTC = Noto_Serif_TC({
  variable: "--font-noto-tc",
  weight: ["400", "600"],
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL("https://margotandjo.com"),
  title: "Batter Together — From First Whisks to Five Years Old",
  description:
    "Christine Chang & Margot Mateo's Swiss-editorial family digital cookbook blending Taiwanese and Jewish culinary roots.",
  alternates: {
    canonical: "/",
  },
  openGraph: {
    title: "Batter Together — From First Whisks to Five Years Old",
    description:
      "Christine Chang & Margot Mateo's Swiss-editorial family digital cookbook blending Taiwanese and Jewish culinary roots.",
    url: "https://margotandjo.com/",
    siteName: "Batter Together — Margot & Jo",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${plexSans.variable} ${plexMono.variable} ${ebGaramond.variable} ${caveat.variable} ${patrickHand.variable} ${notoSerifTC.variable} h-full scroll-smooth antialiased`}
    >
      <body className="min-h-full bg-[var(--porcelain)] text-[var(--ink)] font-sans selection:bg-[#A6D7DF]/50 selection:text-[var(--ink)]">
        {children}
      </body>
    </html>
  );
}

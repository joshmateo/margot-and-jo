import type { Metadata } from "next";
import {
  Caveat,
  Fraunces,
  Newsreader,
  Noto_Serif_TC,
  Plus_Jakarta_Sans,
} from "next/font/google";
import "./globals.css";

const fraunces = Fraunces({
  variable: "--font-fraunces",
  subsets: ["latin"],
  axes: ["SOFT", "opsz"],
});

const newsreader = Newsreader({
  variable: "--font-newsreader",
  subsets: ["latin"],
  style: ["normal", "italic"],
});

const plusJakarta = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
});

const caveat = Caveat({
  variable: "--font-caveat",
  subsets: ["latin"],
});

const notoSerifTC = Noto_Serif_TC({
  variable: "--font-noto-tc",
  weight: ["400", "600"],
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Batter Together — Growing Up in the Kitchen",
  description:
    "From First Whisks to Five Years Old: Margot & Jo's interactive family digital cookbook blending Taiwanese and Jewish culinary roots.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${fraunces.variable} ${newsreader.variable} ${plusJakarta.variable} ${caveat.variable} ${notoSerifTC.variable} h-full scroll-smooth antialiased`}
    >
      <body className="min-h-full bg-[var(--paper)] text-[var(--ink)] font-sans selection:bg-[#D99432]/25 selection:text-[var(--ink)]">
        {children}
      </body>
    </html>
  );
}

import type { Metadata } from "next";
import {
  Caveat,
  EB_Garamond,
  Noto_Serif_TC,
  Patrick_Hand,
  Quicksand,
  Rye,
} from "next/font/google";
import "./globals.css";

const rye = Rye({
  variable: "--font-rye",
  weight: "400",
  subsets: ["latin"],
});

const quicksand = Quicksand({
  variable: "--font-quicksand",
  weight: ["500", "600", "700"],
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
  title: "Batter Together — From First Whisks to Five Years Old",
  description:
    "Christine Chang & Margot Mateo's interactive family digital cookbook blending Taiwanese and Jewish culinary roots.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${rye.variable} ${quicksand.variable} ${ebGaramond.variable} ${caveat.variable} ${patrickHand.variable} ${notoSerifTC.variable} h-full scroll-smooth antialiased`}
    >
      <body className="min-h-full bg-[var(--porcelain)] text-[var(--ink)] font-sans selection:bg-[#A6D7DF]/45 selection:text-[var(--ink)]">
        {children}
      </body>
    </html>
  );
}

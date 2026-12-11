import type { Metadata } from "next";
import { Cormorant_Garamond, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-serif",
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600"],
  variable: "--font-sans",
});

export const metadata: Metadata = {
  title: "AURELIA — Haute Joaillerie & Bespoke Diamonds",
  description:
    "Rare GIA-certified diamonds and bespoke fine jewelry sculpted in 18K gold and platinum.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${cormorant.variable} ${jakarta.variable} scroll-smooth`}>
      <body className="bg-[#060608] text-[#f5f2eb] font-sans antialiased selection:bg-[#d4af7a]/30 selection:text-white overflow-x-hidden">
        {children}
      </body>
    </html>
  );
}

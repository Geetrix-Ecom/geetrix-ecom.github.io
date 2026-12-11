import type { Metadata } from "next";
import "./globals.css";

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
    <html lang="en" className="scroll-smooth" style={{ ["--font-serif" as string]: "'Cormorant Garamond', Georgia, serif", ["--font-sans" as string]: "'Plus Jakarta Sans', system-ui, sans-serif" }}>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;0,700;1,400;1,500;1,600;1,700&family=Plus+Jakarta+Sans:wght@300;400;500;600&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="bg-[#060608] text-[#f5f2eb] font-sans antialiased selection:bg-[#d4af7a]/30 selection:text-white overflow-x-hidden">
        {children}
      </body>
    </html>
  );
}

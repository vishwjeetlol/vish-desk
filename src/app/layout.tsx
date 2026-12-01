import type { Metadata } from "next";
import {
  Fraunces,
  Plus_Jakarta_Sans,
  JetBrains_Mono,
  Rozha_One,
} from "next/font/google";
import "./globals.css";

const fraunces = Fraunces({
  subsets: ["latin"],
  variable: "--font-display",
  style: ["normal", "italic"],
});

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-sans",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
});

const rozhaOne = Rozha_One({
  subsets: ["devanagari", "latin"],
  variable: "--font-devanagari",
  weight: "400",
});

export const metadata: Metadata = {
  title: "Vish’s Desk (विश) — Books, Visuals & Odd Digital Worlds",
  description: "I turn cultural obsessions into books, visuals, and odd digital worlds.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${fraunces.variable} ${plusJakarta.variable} ${jetbrainsMono.variable} ${rozhaOne.variable}`}
    >
      <body className="bg-[#18130e] text-[#241811] antialiased selection:bg-[#f6c453] selection:text-[#241811]">
        {children}
      </body>
    </html>
  );
}

/*
 * Root Layout
 * Main application layout with global styles and fonts.
 */

import type { Metadata } from "next";
import { Bebas_Neue, Inter } from "next/font/google";
import "./globals.css";
import MockModeToggle from "@/components/MockModeToggle";

const bebasNeue = Bebas_Neue({
  weight: "400",
  variable: "--font-bebas",
  subsets: ["latin"],
});

const inter = Inter({
  weight: ["300", "400", "500"],
  variable: "--font-inter",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Goalytics - FIFA World Cup 2026 Prediction Platform",
  description: "Predict every moment. Compete with football fans globally across all 104 matches.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      className={`${bebasNeue.variable} ${inter.variable} antialiased`}
    >
      <body className="min-h-screen flex flex-col bg-transparent text-[#EDE8DF]">
        {children}
        <MockModeToggle />
      </body>
    </html>
  );
}


import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";
import { LanguageProvider } from "@/lib/i18n";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "MicroMercy — Transparent Micro-Donations for Patients in Pakistan",
  description:
    "MicroMercy enables transparent micro-donations for underprivileged chronic-care and cancer patients in Pakistan. Donate via Easypaisa, JazzCash or bank transfer, track your donation, and audit the public daily transparency ledger.",
  keywords: [
    "MicroMercy",
    "donate Pakistan",
    "cancer patients Pakistan",
    "charity Pakistan",
    "Easypaisa donation",
    "JazzCash donation",
    "transparent donations",
  ],
  authors: [{ name: "MicroMercy Foundation" }],
  openGraph: {
    title: "MicroMercy — Transparent Micro-Donations",
    description:
      "A small rupee from you can save a child's tomorrow. Transparent, auditable micro-donations for chronic-care and cancer patients in Pakistan.",
    siteName: "MicroMercy",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "MicroMercy — Transparent Micro-Donations",
    description:
      "Transparent micro-donations for chronic-care and cancer patients in Pakistan.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        {/* eslint-disable-next-line @next/next/no-page-custom-font -- App Router: Urdu webfont loaded via global stylesheet link */}
        <link
          href="https://fonts.googleapis.com/css2?family=Noto+Nastaliq+Urdu:wght@400;600;700&family=Noto+Sans+Urdu:wght@400;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body
        className={`${geistSans.variable} ${geistMono.variable} min-h-screen bg-background font-sans text-foreground antialiased`}
      >
        <LanguageProvider>{children}</LanguageProvider>
        <Toaster />
      </body>
    </html>
  );
}

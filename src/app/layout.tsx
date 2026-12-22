import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "SA Grocery Price Comparator — AZ Labs Starter Kit",
  description:
    "Compare live South African grocery prices across Pick n Pay, Checkers, Woolworths, Shoprite, and Makro using the AZ Labs Grocery Data API.",
  icons: {
    icon: "/azlabs-logo.png",
    apple: "/azlabs-logo.png",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en-ZA">
      <body className="min-h-screen bg-[#FAFAF8] text-slate-900 antialiased selection:bg-emerald-200/70">
        {children}
      </body>
    </html>
  );
}

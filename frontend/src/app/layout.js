import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import SiteHeader from "@/components/site-header";
import HeaderBoundary from "@/components/header-boundary";
import ToasterProvider from "@/components/ToasterProvider";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata = {
  title: "Abricot",
  description: "Plateforme de gestion de projet Abricot",
};

export default function RootLayout({ children }) {
  return (
    <html lang="fr" className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}>
      <body className="min-h-full bg-background text-foreground">
        <div className="flex min-h-screen flex-col">
          <HeaderBoundary>
            <SiteHeader />
          </HeaderBoundary>
          <main className="flex-1">{children}</main>
        </div>
        <ToasterProvider />
      </body>
    </html>
  );
}

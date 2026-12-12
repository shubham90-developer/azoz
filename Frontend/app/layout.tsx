import type { Metadata } from "next";
import { Montserrat } from "next/font/google";

import "./style/globals.css";
import TopBar from "./components/TopBar";
import Navbar from "./components/Navbar";
import WhatsApp from "./components/WhatsApp";
import PrivacyModel from "./components/PrivacyModel";
import Footer from "./components/Footer";
import { Suspense } from "react";
import StoreProvider from "@/store/storeProvider";

const montserrat = Montserrat({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
  variable: "--font-montserrat",
});

export const metadata: Metadata = {
  title: "ALTHARWANEYA INTERIOR SOLUTIONS",
  description: "Interior solutions by ALTHARWANEYA",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${montserrat.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col font-sans">
        <Suspense fallback={null}>
          <StoreProvider>
            <TopBar />

            <Suspense fallback={<div className="h-20" />}>
              <Navbar />
            </Suspense>

            <main className="flex-1">{children}</main>

            <WhatsApp />
            <PrivacyModel />
            <Footer />
          </StoreProvider>
        </Suspense>
      </body>
    </html>
  );
}

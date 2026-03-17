import type { Metadata } from "next";
import { Prompt } from "next/font/google";
import Script from "next/script";
import "./globals.css";

const prompt = Prompt({
  subsets: ["thai", "latin"],
  weight: ["300", "400", "500", "600", "700"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "TourThaiHub — สัมผัสประสบการณ์ท่องเที่ยวเหนือระดับ",
  description:
    "ค้นหาทริปที่ใช่สำหรับคุณ รวมทัวร์ทั่วไทยจากผู้ให้บริการที่เชื่อถือได้ จองง่าย ปลอดภัย มั่นใจทุกการเดินทาง",
};

import Providers from "./providers";
import CookieConsent from "@/components/layout/CookieConsent";

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="th">
      <body
        className={`${prompt.className} flex flex-col min-h-screen font-sans antialiased`}
      >
        <Providers>{children}</Providers>
        <CookieConsent />
        <Script
          // @ts-ignore Next.js Script typing issue with omise script
          src="https://cdn.omise.co/omise.js"
          strategy="beforeInteractive"
        />
      </body>
    </html>
  );
}

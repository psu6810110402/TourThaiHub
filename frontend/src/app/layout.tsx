import type { Metadata } from "next";
import { Prompt } from "next/font/google";
import "./globals.css";
import Providers from "./providers";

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
      </body>
    </html>
  );
}

import type { NextConfig } from "next";
import path from "path";

const nextConfig: NextConfig = {
  /*
  experimental: {
    @ts-expect-error - turbo option exists in Next 15+ but might miss types here
    turbo: {
      root: path.join(process.cwd(), "../"),
    },
  },
  */
  images: {
    unoptimized: true, // เพิ่มบรรทัดนี้เพื่อข้ามการเช็คของ Next.js ชั่วคราว
    remotePatterns: [
      {
        protocol: "https",
        hostname: "images.unsplash.com",
      },
      {
        protocol: "https",
        hostname: "plus.unsplash.com",
      },
    ],
  },
};
export default nextConfig;

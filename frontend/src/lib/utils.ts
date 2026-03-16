import { type ClassValue, clsx } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export const getImageUrl = (imagePath?: string | string[] | any) => {
  // If it's a JSON string, try to parse it first
  let path = imagePath;
  if (typeof imagePath === 'string' && (imagePath.startsWith('[') || imagePath.startsWith('{'))) {
    try {
      const parsed = JSON.parse(imagePath);
      path = Array.isArray(parsed) ? parsed[0] : parsed;
    } catch (e) {
      path = imagePath;
    }
  }

  // Handle array
  if (Array.isArray(path)) {
    path = path[0];
  }

  if (!path || typeof path !== 'string' || path === "[" || path === "[]" || path === "") {
    return "https://placehold.co/800x600/e9c46a/ffffff?text=Tour";
  }
  if (path.startsWith("http")) return path;

  // Connect to S3/LocalStack endpoint
  let s3Url = process.env.NEXT_PUBLIC_S3_URL || "http://localhost:4566/tourthaihub-uploads";

  // Clean up s3Url and path to avoid double slashes
  s3Url = s3Url.replace(/\/+$/, ""); // Remove trailing slash from base
  const cleanPath = path.startsWith("/") ? path : `/${path}`; // Ensure path starts with single slash

  // Fix for Windows: localhost often resolves to IPv6 (::1) which Docker might not like
  // We use 127.0.0.1 for the actual URL returned to the browser to ensure connectivity
  if (s3Url.includes('localhost')) {
    s3Url = s3Url.replace('localhost', '127.0.0.1');
  }

  return `${s3Url}${cleanPath}`;
};

export function safeParse(data: any, defaultVal: any = []) {
  if (!data) return defaultVal;
  if (typeof data !== 'string') return data;
  try {
    return JSON.parse(data);
  } catch (e) {
    return defaultVal;
  }
}

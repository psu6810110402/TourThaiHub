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

  if (!path || typeof path !== 'string') return "https://placehold.co/800x600/e9c46a/ffffff?text=Tour";
  if (path.startsWith("http")) return path;

  // Connect to S3/LocalStack endpoint
  const s3Url = process.env.NEXT_PUBLIC_S3_URL || "http://localhost:4566/tourthaihub-uploads";
  return `${s3Url}/${path}`;
};

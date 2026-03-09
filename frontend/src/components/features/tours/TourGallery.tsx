"use client";
import { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import Image from "next/image";

export const TourGallery = ({ images }: { images: string[] }) => {
  const [activeIndex, setActiveIndex] = useState(0);

  const nextImage = () => setActiveIndex((prev) => (prev + 1) % images.length);
  const prevImage = () =>
    setActiveIndex((prev) => (prev - 1 + images.length) % images.length);

  return (
    <div className="space-y-4">
      {/* Main Image View */}
      <div className="group relative aspect-[16/9] overflow-hidden rounded-2xl bg-gray-100 shadow-md">
        <Image
          src={images[activeIndex]?.startsWith('http') ? images[activeIndex] : (images[activeIndex]?.startsWith('/') ? images[activeIndex] : `/${images[activeIndex]}`)}
          alt={`Tour image ${activeIndex + 1}`}
          fill
          priority
          className="object-cover transition-opacity duration-500"
        />

        {/* Navigation Buttons */}
        <button
          onClick={prevImage}
          className="absolute left-4 top-1/2 -translate-y-1/2 rounded-full bg-white/80 p-2 opacity-0 shadow-sm transition-opacity group-hover:opacity-100 hover:bg-white z-10"
        >
          <ChevronLeft className="h-6 w-6" />
        </button>
        <button
          onClick={nextImage}
          className="absolute right-4 top-1/2 -translate-y-1/2 rounded-full bg-white/80 p-2 opacity-0 shadow-sm transition-opacity group-hover:opacity-100 hover:bg-white z-10"
        >
          <ChevronRight className="h-6 w-6" />
        </button>
      </div>

      {/* Thumbnails Grid */}
      <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-hide">
        {images.map((img, idx) => (
          <button
            key={idx}
            onClick={() => setActiveIndex(idx)}
            className={`relative h-20 w-28 flex-shrink-0 overflow-hidden rounded-xl border-2 transition-all ${activeIndex === idx
                ? "border-teal-500 ring-4 ring-teal-500/20"
                : "border-transparent opacity-60 hover:opacity-100"
              }`}
          >
            <Image
              src={img?.startsWith('http') ? img : (img?.startsWith('/') ? img : `/${img}`)}
              alt={`Thumbnail ${idx + 1}`}
              fill
              className="object-cover"
            />
          </button>
        ))}
      </div>
    </div>
  );
};

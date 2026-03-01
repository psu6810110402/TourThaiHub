'use client';
import { useState } from 'react';
import { ChevronLeft, ChevronRight, Maximize2 } from 'lucide-react';

export const TourGallery = ({ images }: { images: string[] }) => {
  const [activeIndex, setActiveIndex] = useState(0);

  const nextImage = () => setActiveIndex((prev) => (prev + 1) % images.length);
  const prevImage = () => setActiveIndex((prev) => (prev - 1 + images.length) % images.length);

  return (
    <div className="space-y-4">
      {/* Main Image View */}
      <div className="group relative aspect-[16/9] overflow-hidden rounded-2xl bg-gray-100 shadow-md">
        <img 
          src={images[activeIndex]} 
          alt={`Tour image ${activeIndex + 1}`}
          className="h-full w-full object-cover transition-opacity duration-500"
        />
        
        {/* Navigation Buttons */}
        <button onClick={prevImage} className="absolute left-4 top-1/2 -translate-y-1/2 rounded-full bg-white/80 p-2 opacity-0 shadow-sm transition-opacity group-hover:opacity-100 hover:bg-white">
          <ChevronLeft className="h-6 w-6" />
        </button>
        <button onClick={nextImage} className="absolute right-4 top-1/2 -translate-y-1/2 rounded-full bg-white/80 p-2 opacity-0 shadow-sm transition-opacity group-hover:opacity-100 hover:bg-white">
          <ChevronRight className="h-6 w-6" />
        </button>
      </div>

      {/* Thumbnails Grid */}
      <div className="flex gap-3 overflow-x-auto pb-2">
        {images.map((img, idx) => (
          <button 
            key={idx}
            onClick={() => setActiveIndex(idx)}
            className={`relative h-20 w-28 flex-shrink-0 overflow-hidden rounded-xl border-2 transition-all ${
              activeIndex === idx ? 'border-blue-600 ring-2 ring-blue-100' : 'border-transparent opacity-70 hover:opacity-100'
            }`}
          >
            <img src={img} className="h-full w-full object-cover" />
          </button>
        ))}
      </div>
    </div>
  );
};
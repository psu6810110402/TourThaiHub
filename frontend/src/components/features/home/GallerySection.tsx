// src/components/home/GallerySection.tsx
import React from "react";
import Image from "next/image";
import { Search } from "lucide-react";

const GALLERY_IMAGES = [
    "https://images.unsplash.com/photo-1506929197314-ec2982ec838a?q=80&w=600&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?q=80&w=600&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?q=80&w=600&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?q=80&w=600&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1433086966358-54859d0ed716?q=80&w=600&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1501785888041-af3ef285b470?q=80&w=600&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1472214103451-9374bd1c798e?q=80&w=600&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1504280741562-6022832ce71d?q=80&w=600&auto=format&fit=crop",
];

export default function GallerySection() {
    return (
        <section className="py-16 px-4 max-w-7xl mx-auto w-full mb-10">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end mb-10 gap-5">
                <div>
                    <h2 className="text-2xl md:text-3xl font-bold text-gray-900 mb-2">รูปภาพจากแกลลอรี่</h2>
                    <p className="text-gray-500 text-sm font-medium">ผลงานภาพถ่ายความประทับใจที่คุณไม่ควรพลาด</p>
                </div>
                <button className="px-6 py-2.5 bg-gray-200 text-gray-700 font-bold hover:bg-gray-300 rounded-xl transition-colors shrink-0 text-sm">ดูทั้งหมด</button>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-5">
                {GALLERY_IMAGES.map((imgUrl, i) => (
                    <div key={`gallery-${i}`} className="relative aspect-square rounded-2xl overflow-hidden group cursor-pointer bg-gray-100 shadow-sm border border-gray-100">
                        <Image src={imgUrl} fill className="object-cover group-hover:scale-110 transition-transform duration-700 ease-out" alt={`Gallery Image ${i + 1}`} />
                        <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors duration-300 flex items-center justify-center">
                            <Search className="text-white w-8 h-8 opacity-0 group-hover:opacity-100 transform scale-50 group-hover:scale-100 transition-all duration-300 drop-shadow-lg" />
                        </div>
                    </div>
                ))}
            </div>
        </section>
    );
}
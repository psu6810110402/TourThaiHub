import Image from "next/image";
import { MapPin, Clock } from "lucide-react";

interface TourHeroProps {
    mainImageUrl: string;
    tourName: string;
    category?: string;
    type?: string;
    location: string;
    duration?: string;
}

export default function TourHero({
    mainImageUrl,
    tourName,
    category,
    type,
    location,
    duration
}: TourHeroProps) {
    return (
        <div className="relative group">
            <div className="aspect-[21/9] bg-slate-200 rounded-3xl overflow-hidden shadow-2xl relative">
                {mainImageUrl ? (
                    <Image
                        src={mainImageUrl.startsWith('http') ? mainImageUrl : (mainImageUrl.startsWith('/') ? mainImageUrl : `/${mainImageUrl}`)}
                        alt={tourName}
                        fill
                        priority
                        className="object-cover transition-transform duration-700 group-hover:scale-110"
                    />
                ) : (
                    <div className="w-full h-full bg-slate-200 flex items-center justify-center">
                        <span className="text-slate-500 font-bold">ไม่มีรูปภาพแสดงผล</span>
                    </div>
                )}

                {/* Gradient Overlay for Text Readability */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />

                <div className="absolute bottom-0 left-0 p-8 md:p-12 w-full">
                    <div className="flex flex-wrap gap-3 mb-4">
                        {category && (
                            <span className="px-4 py-1.5 bg-white/20 backdrop-blur-md text-white text-xs font-bold rounded-full border border-white/30 tracking-wider uppercase">
                                {category}
                            </span>
                        )}
                        {type && (
                            <span className="px-4 py-1.5 bg-teal-500/80 backdrop-blur-md text-white text-xs font-bold rounded-full tracking-wider uppercase">
                                {type}
                            </span>
                        )}
                    </div>
                    <h1 className="text-4xl md:text-6xl font-black text-white leading-tight drop-shadow-lg">
                        {tourName}
                    </h1>
                    <div className="flex flex-wrap items-center gap-6 mt-6 text-white/90">
                        <div className="flex items-center gap-2 bg-white/10 px-3 py-1.5 rounded-lg backdrop-blur-sm">
                            <MapPin className="w-5 h-5 text-teal-400" />
                            <span className="font-medium">{location}</span>
                        </div>
                        {duration && (
                            <div className="flex items-center gap-2 bg-white/10 px-3 py-1.5 rounded-lg backdrop-blur-sm">
                                <Clock className="w-5 h-5 text-teal-400" />
                                <span className="font-medium">{duration}</span>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}

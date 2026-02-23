import React from 'react';
import { Star, Clock, Bus, ClipboardList } from 'lucide-react'; // อย่าลืมติดตั้ง lucide-react นะครับ

interface TourProps {
    location: string;
    image: string;
    duration: string;
    price: string;
    rating: number;
    reviews: string;
}

const TourCard: React.FC<TourProps> = ({ location, image, duration, price, rating, reviews }) => {
    return (
        <div className="bg-white rounded-2xl shadow-md overflow-hidden hover:shadow-xl transition-shadow duration-300 border border-gray-100">
            {/* ส่วนรูปภาพ */}
            <div className="relative h-48 overflow-hidden">
                <img src={image} alt={location} className="w-full h-full object-cover hover:scale-110 transition-transform duration-500" />
            </div>

            {/* รายละเอียด */}
            <div className="p-4 space-y-3 text-gray-600 text-sm">
                <h3 className="font-bold text-gray-900 text-base">{location}</h3>

                <div className="flex items-center gap-2">
                    <Clock size={16} className="text-gray-400" />
                    <span>ระยะเวลา {duration}</span>
                </div>

                <div className="flex items-center gap-2">
                    <Bus size={16} className="text-gray-400" />
                    <span>บริการด้านการขนส่ง</span>
                </div>

                <div className="flex items-center gap-2">
                    <ClipboardList size={16} className="text-gray-400" />
                    <span>โปรแกรมการเดินทาง 1 วัน</span>
                </div>

                <div className="pt-2 flex justify-between items-end border-t border-gray-100">
                    <div>
                        <div className="flex text-yellow-400 mb-1">
                            {[...Array(5)].map((_, i) => (
                                <Star key={i} size={14} fill={i < rating ? "currentColor" : "none"} />
                            ))}
                        </div>
                        <span className="text-xs text-gray-400">{reviews} reviews</span>
                    </div>
                    <div className="text-right">
                        <span className="block text-teal-500 font-bold text-lg">{price} บาท</span>
                        <span className="text-[10px] text-gray-400 uppercase">ต่อคน</span>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default TourCard;
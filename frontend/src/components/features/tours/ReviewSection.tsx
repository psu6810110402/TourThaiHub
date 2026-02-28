'use client';

import { useState, useEffect } from 'react';
import { Star, User } from 'lucide-react';

interface Review {
    id: string;
    authorName: string;
    rating: number;
    comment: string;
    createdAt: string;
}

interface ReviewSectionProps {
    tourId: string;
}

export default function ReviewSection({ tourId }: ReviewSectionProps) {
    const [reviews, setReviews] = useState<Review[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [averageRating, setAverageRating] = useState(0);

    // ✨ เพิ่ม State สำหรับควบคุมจำนวนรีวิวที่จะแสดง (เริ่มต้นที่ 5)
    const [visibleCount, setVisibleCount] = useState(5);

    useEffect(() => {
        const fetchReviews = async () => {
            setIsLoading(true);
            try {
                // 🔌 จุดเสียบปลั๊ก API จาก BE2 ในอนาคต
                // const response = await fetch(`https://api.yourdomain.com/tours/${tourId}/reviews`);
                // const data = await response.json();

                // --- จำลองข้อมูล (Mock Data) ให้เกิน 5 รีวิว เพื่อทดสอบปุ่มดูเพิ่มเติม ---
                await new Promise((resolve) => setTimeout(resolve, 1500));
                const mockData: Review[] = [
                    { id: '1', authorName: 'สมชาย รักการเที่ยว', rating: 5, comment: 'ไกด์ดูแลดีมากครับ เป็นกันเองสุดๆ อาหารทะเลสดและอร่อยมาก คุ้มค่ากับราคาที่จ่ายไปครับ แนะนำเลย!', createdAt: '2026-02-25T10:00:00Z' },
                    { id: '2', authorName: 'ใจดี สีทนได้', rating: 4, comment: 'วิวสวยมากค่ะ น้ำใสเห็นปลาชัดเจน หัก 1 ดาวเพราะคนเยอะไปนิดนึงตอนช่วงบ่าย แต่โดยรวมประทับใจค่ะ', createdAt: '2026-02-18T14:30:00Z' },
                    { id: '3', authorName: 'John Doe', rating: 5, comment: 'ประสบการณ์ที่ยอดเยี่ยมมาก ถ่ายรูปสวยทุกมุม!', createdAt: '2026-02-10T09:00:00Z' },
                    { id: '4', authorName: 'น้องเมย์ สายกิน', rating: 3, comment: 'อาหารกลางวันธรรมดาไปนิดนึงค่ะ แต่วิวสวยให้อภัยได้', createdAt: '2026-02-05T12:00:00Z' },
                    { id: '5', authorName: 'ลุย ไม่คุยให้เสียเวลา', rating: 5, comment: 'คุ้มค่ามากๆ ครับ ดำน้ำเห็นเต่าทะเลด้วย โชคดีสุดๆ', createdAt: '2026-01-20T15:00:00Z' },
                    { id: '6', authorName: 'คุณป้า พาเที่ยว', rating: 4, comment: 'บริการดีมากค่ะ พนักงานดูแลผู้สูงอายุดีมาก ประทับใจ', createdAt: '2026-01-15T08:30:00Z' },
                    { id: '7', authorName: 'กัปตัน แจ็ค', rating: 5, comment: 'เรือใหม่ สะอาด ปลอดภัย กัปตันขับเรือนิ่มมากครับ', createdAt: '2026-01-10T11:00:00Z' },
                ];

                setReviews(mockData);
                setAverageRating(4.4); // สมมติคะแนนเฉลี่ย
            } catch (error) {
                console.error('Error fetching reviews:', error);
            } finally {
                setIsLoading(false);
            }
        };

        fetchReviews();
    }, [tourId]);

    const renderStars = (rating: number) => {
        return (
            <div className="flex gap-1">
                {[...Array(5)].map((_, index) => (
                    <Star
                        key={index}
                        className={`w-4 h-4 ${index < rating
                                ? 'fill-amber-400 text-amber-400'
                                : 'fill-slate-100 text-slate-200'
                            }`}
                    />
                ))}
            </div>
        );
    };

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString('th-TH', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
        });
    };

    // ✨ ฟังก์ชันสำหรับกดปุ่ม "ดูเพิ่มเติม"
    const handleShowMore = () => {
        // ให้แสดงรีวิวทั้งหมดที่มี
        setVisibleCount(reviews.length);
    };

    if (isLoading) {
        return (
            <div className="py-12 flex flex-col items-center justify-center space-y-4 text-slate-500">
                <div className="w-8 h-8 border-4 border-[#00A99D] border-t-transparent rounded-full animate-spin"></div>
                <p>กำลังโหลดรีวิวจากผู้เดินทาง...</p>
            </div>
        );
    }

    // ✨ เลือกมาเฉพาะจำนวนที่ตั้งค่าไว้ (visibleCount)
    const displayedReviews = reviews.slice(0, visibleCount);

    return (
        <div className="space-y-8">
            {/* ส่วนสรุปคะแนน */}
            <div className="flex items-center gap-6 bg-slate-50 p-6 rounded-xl border border-slate-100">
                <div className="text-center">
                    <div className="text-4xl font-black text-slate-900">{averageRating.toFixed(1)}</div>
                    <div className="text-sm text-slate-500 mt-1">จาก {reviews.length} รีวิว</div>
                </div>
                <div className="h-12 w-px bg-slate-200"></div>
                <div>{renderStars(Math.round(averageRating))}</div>
            </div>

            {/* รายการรีวิว */}
            <div className="space-y-6">
                {reviews.length > 0 ? (
                    <>
                        {displayedReviews.map((review) => (
                            <div key={review.id} className="pb-6 border-b border-slate-100 last:border-0">
                                <div className="flex items-center justify-between mb-3">
                                    <div className="flex items-center gap-3">
                                        <div className="w-10 h-10 bg-teal-50 text-[#00A99D] rounded-full flex items-center justify-center font-bold">
                                            <User className="w-5 h-5" />
                                        </div>
                                        <div>
                                            <div className="font-semibold text-slate-900">{review.authorName}</div>
                                            <div className="text-xs text-slate-500">{formatDate(review.createdAt)}</div>
                                        </div>
                                    </div>
                                    {renderStars(review.rating)}
                                </div>
                                <p className="text-slate-700 leading-relaxed pl-13">
                                    {review.comment}
                                </p>
                            </div>
                        ))}

                        {/* ✨ ปุ่มดูเพิ่มเติม จะแสดงก็ต่อเมื่อจำนวนรีวิวที่โชว์อยู่น้อยกว่าจำนวนรีวิวทั้งหมด */}
                        {visibleCount < reviews.length && (
                            <div className="pt-4 flex justify-center">
                                <button
                                    onClick={handleShowMore}
                                    className="px-6 py-2 border border-[#00A99D] text-[#00A99D] font-semibold rounded-md hover:bg-teal-50 transition-colors"
                                >
                                    ดูรีวิวทั้งหมด ({reviews.length})
                                </button>
                            </div>
                        )}
                    </>
                ) : (
                    <div className="text-center py-8 text-slate-500 bg-slate-50 rounded-lg">
                        ยังไม่มีรีวิวสำหรับทัวร์นี้ เป็นคนแรกที่รีวิวสิ!
                    </div>
                )}
            </div>
        </div>
    );
}
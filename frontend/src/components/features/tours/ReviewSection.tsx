"use client";

import React, { useState } from "react";
import { Star, Send, MessageSquare, User } from "lucide-react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import api from "@/lib/api";
import { toast } from "react-hot-toast";
import { useAuthStore } from "@/stores/authStore";
import { Trash2 } from "lucide-react";

interface ReviewSectionProps {
    tourId: string;
}

export default function ReviewSection({ tourId }: ReviewSectionProps) {
    const queryClient = useQueryClient();
    const { user } = useAuthStore();
    const [rating, setRating] = useState(0);
    const [hoverRating, setHoverRating] = useState(0);
    const [message, setMessage] = useState("");
    const [showForm, setShowForm] = useState(false);

    // Fetch reviews
    const { data, isLoading } = useQuery({
        queryKey: ['reviews', tourId],
        queryFn: async () => {
            const res = await api.get(`/reviews/tour/${tourId}?limit=20`);
            return res.data;
        },
    });

    // Submit review
    const submitMutation = useMutation({
        mutationFn: async (payload: { rating: number; message: string }) => {
            const res = await api.post(`/reviews/tour/${tourId}`, payload);
            return res.data;
        },
        onSuccess: () => {
            toast.success("ส่งรีวิวสำเร็จ! ขอบคุณสำหรับความคิดเห็นของคุณ");
            setRating(0);
            setMessage("");
            setShowForm(false);
            queryClient.invalidateQueries({ queryKey: ['reviews', tourId] });
        },
        onError: (error: any) => {
            const msg = error.response?.data?.message || "ไม่สามารถส่งรีวิวได้";
            toast.error(msg);
        },
    });

    // Delete review
    const deleteMutation = useMutation({
        mutationFn: async (reviewId: string) => {
            const res = await api.delete(`/reviews/${reviewId}`);
            return res.data;
        },
        onSuccess: () => {
            toast.success("ลบรีวิวเรียบร้อยแล้ว");
            queryClient.invalidateQueries({ queryKey: ['reviews', tourId] });
        },
        onError: (error: any) => {
            toast.error(error.response?.data?.message || "ลบรีวิวไม่สำเร็จ");
        },
    });

    const handleDelete = (reviewId: string) => {
        if (window.confirm("คุณต้องการลบรีวิวนี้ใช่หรือไม่?")) {
            deleteMutation.mutate(reviewId);
        }
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (rating === 0) {
            toast.error("กรุณาเลือกจำนวนดาว");
            return;
        }
        submitMutation.mutate({ rating, message });
    };

    const reviews = data?.reviews || [];
    const averageRating = data?.averageRating || 0;
    const totalReviews = data?.totalReviews || 0;
    const starDistribution = data?.starDistribution || { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };

    const ratingLabels = ['', 'แย่มาก', 'แย่', 'ปานกลาง', 'ดี', 'ดีมาก'];

    return (
        <div className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden">
            {/* Header */}
            <div className="p-6 md:p-8 border-b border-gray-100">
                <h3 className="text-2xl font-black text-gray-900 flex items-center gap-3">
                    <MessageSquare className="w-6 h-6 text-[#00A99D]" />
                    รีวิวจากผู้ใช้งาน
                </h3>
            </div>

            <div className="p-6 md:p-8">
                {/* Summary */}
                <div className="flex flex-col md:flex-row gap-8 mb-8">
                    {/* Average Rating */}
                    <div className="flex flex-col items-center justify-center bg-gradient-to-br from-[#00A99D]/5 to-emerald-50 rounded-2xl p-6 min-w-[180px]">
                        <div className="text-5xl font-black text-gray-900 mb-1">
                            {averageRating.toFixed(1)}
                        </div>
                        <div className="flex items-center gap-0.5 mb-2">
                            {[1, 2, 3, 4, 5].map((star) => (
                                <Star
                                    key={star}
                                    className={`w-4 h-4 ${star <= Math.round(averageRating) ? 'fill-yellow-400 text-yellow-400' : 'text-gray-200'}`}
                                />
                            ))}
                        </div>
                        <p className="text-sm text-gray-500 font-medium">{totalReviews} รีวิว</p>
                    </div>

                    {/* Star Distribution */}
                    <div className="flex-1 space-y-2">
                        {[5, 4, 3, 2, 1].map((star) => {
                            const count = starDistribution[star as keyof typeof starDistribution] || 0;
                            const pct = totalReviews > 0 ? (count / totalReviews) * 100 : 0;
                            return (
                                <div key={star} className="flex items-center gap-3">
                                    <span className="text-sm font-bold text-gray-600 w-8 text-right">{star} ★</span>
                                    <div className="flex-1 h-2.5 bg-gray-100 rounded-full overflow-hidden">
                                        <div
                                            className="h-full bg-gradient-to-r from-yellow-400 to-amber-400 rounded-full transition-all duration-500"
                                            style={{ width: `${pct}%` }}
                                        />
                                    </div>
                                    <span className="text-xs text-gray-400 w-8 font-medium">{count}</span>
                                </div>
                            );
                        })}
                    </div>
                </div>

                {/* Write Review Button */}
                {!showForm && (
                    <button
                        onClick={() => setShowForm(true)}
                        className="w-full py-3.5 bg-[#00A99D] hover:bg-teal-500 text-white font-bold rounded-2xl transition-all flex items-center justify-center gap-2 shadow-lg shadow-teal-500/20 mb-8"
                    >
                        <Star className="w-4 h-4" />
                        เขียนรีวิว
                    </button>
                )}

                {/* Review Form */}
                {showForm && (
                    <form onSubmit={handleSubmit} className="bg-gray-50 rounded-2xl p-6 mb-8 border border-gray-100">
                        <h4 className="font-bold text-gray-900 mb-4">ให้คะแนนและรีวิว</h4>

                        {/* Star Rating Input */}
                        <div className="flex items-center gap-2 mb-4">
                            <div className="flex gap-1">
                                {[1, 2, 3, 4, 5].map((star) => (
                                    <button
                                        key={star}
                                        type="button"
                                        onMouseEnter={() => setHoverRating(star)}
                                        onMouseLeave={() => setHoverRating(0)}
                                        onClick={() => setRating(star)}
                                        className="transition-transform hover:scale-125"
                                    >
                                        <Star
                                            className={`w-8 h-8 transition-colors ${star <= (hoverRating || rating)
                                                ? 'fill-yellow-400 text-yellow-400'
                                                : 'text-gray-300'
                                                }`}
                                        />
                                    </button>
                                ))}
                            </div>
                            {(hoverRating || rating) > 0 && (
                                <span className="text-sm font-bold text-amber-600 ml-2">
                                    {ratingLabels[hoverRating || rating]}
                                </span>
                            )}
                        </div>

                        {/* Comment */}
                        <textarea
                            value={message}
                            onChange={(e) => setMessage(e.target.value)}
                            placeholder="เล่าประสบการณ์ของคุณ... (ไม่บังคับ)"
                            className="w-full p-4 bg-white border border-gray-200 rounded-xl resize-none h-28 text-sm focus:outline-none focus:ring-2 focus:ring-[#00A99D]/30 focus:border-[#00A99D] transition-all"
                        />

                        <div className="flex gap-3 mt-4">
                            <button
                                type="submit"
                                disabled={submitMutation.isPending || rating === 0}
                                className="flex-1 py-3 bg-[#00A99D] hover:bg-teal-500 text-white font-bold rounded-xl transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                {submitMutation.isPending ? (
                                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                ) : (
                                    <>
                                        <Send className="w-4 h-4" /> ส่งรีวิว
                                    </>
                                )}
                            </button>
                            <button
                                type="button"
                                onClick={() => { setShowForm(false); setRating(0); setMessage(""); }}
                                className="py-3 px-6 bg-gray-200 hover:bg-gray-300 text-gray-700 font-bold rounded-xl transition-all"
                            >
                                ยกเลิก
                            </button>
                        </div>
                    </form>
                )}

                {/* Reviews List */}
                {isLoading ? (
                    <div className="space-y-4">
                        {[1, 2, 3].map((i) => (
                            <div key={i} className="animate-pulse bg-gray-50 rounded-2xl p-5">
                                <div className="flex items-center gap-3 mb-3">
                                    <div className="w-10 h-10 bg-gray-200 rounded-full" />
                                    <div className="h-4 bg-gray-200 w-32 rounded" />
                                </div>
                                <div className="h-3 bg-gray-200 w-full rounded mb-2" />
                                <div className="h-3 bg-gray-200 w-2/3 rounded" />
                            </div>
                        ))}
                    </div>
                ) : reviews.length === 0 ? (
                    <div className="text-center py-12">
                        <MessageSquare className="w-12 h-12 text-gray-200 mx-auto mb-3" />
                        <p className="text-gray-400 font-medium">ยังไม่มีรีวิว</p>
                        <p className="text-gray-300 text-sm">เป็นคนแรกที่รีวิวทัวร์นี้</p>
                    </div>
                ) : (
                    <div className="space-y-4">
                        {reviews.map((review: any) => (
                            <div key={review.id} className="bg-gray-50 rounded-2xl p-5 border border-gray-100 hover:border-[#00A99D]/20 transition-colors">
                                <div className="flex items-start justify-between mb-3">
                                    <div className="flex items-center gap-3">
                                        <div className="w-10 h-10 bg-gradient-to-br from-[#00A99D] to-emerald-400 rounded-full flex items-center justify-center text-white font-bold text-sm shadow-sm">
                                            {review.user?.firstName?.[0] || <User className="w-4 h-4" />}
                                        </div>
                                        <div>
                                            <p className="font-bold text-gray-900 text-sm">
                                                {review.user?.firstName || 'ผู้ใช้'} {review.user?.lastName?.[0] ? review.user.lastName[0] + '.' : ''}
                                            </p>
                                            <div className="flex items-center gap-1">
                                                {[1, 2, 3, 4, 5].map((star) => (
                                                    <Star
                                                        key={star}
                                                        className={`w-3 h-3 ${star <= review.rating ? 'fill-yellow-400 text-yellow-400' : 'text-gray-200'}`}
                                                    />
                                                ))}
                                            </div>
                                        </div>
                                    </div>
                                    <span className="text-[10px] text-gray-400 font-medium">
                                        {new Date(review.createdAt).toLocaleDateString('th-TH', { year: 'numeric', month: 'short', day: 'numeric' })}
                                    </span>
                                </div>

                                {/* Delete Button for Owner or Admin */}
                                {(user?.id === review.userId || user?.role === 'ADMIN') && (
                                    <button
                                        onClick={() => handleDelete(review.id)}
                                        className="absolute top-4 right-4 p-2 text-gray-300 hover:text-red-500 transition-colors"
                                        title="ลบรีวิว"
                                    >
                                        <Trash2 className="w-3.5 h-3.5" />
                                    </button>
                                )}

                                {review.message && (
                                    <p className="text-sm text-gray-600 leading-relaxed pl-[52px]">
                                        {review.message}
                                    </p>
                                )}
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}

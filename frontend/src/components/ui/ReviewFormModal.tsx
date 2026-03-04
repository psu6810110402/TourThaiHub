//src/components/ui/ReviewFormModal.tsx
import { useState } from 'react';
import { X, Star } from 'lucide-react';

interface ReviewFormModalProps {
    isOpen: boolean;
    loading: boolean;
    onClose: () => void;
    onSubmit: (rating: number, message: string) => void;
    tourName: string;
}

export function ReviewFormModal({ isOpen, loading, onClose, onSubmit, tourName }: ReviewFormModalProps) {
    const [rating, setRating] = useState(5);
    const [message, setMessage] = useState('');

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm transition-opacity">
            <div className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden relative" onClick={e => e.stopPropagation()}>
                <button
                    onClick={onClose}
                    disabled={loading}
                    className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 transition-colors"
                >
                    <X size={24} />
                </button>
                <div className="p-6">
                    <h3 className="text-xl font-bold text-gray-900 mb-2">เขียนรีวิวทัวร์</h3>
                    <p className="text-gray-500 mb-6 line-clamp-2">ความรู้สึกของคุณที่มีต่อ {tourName}</p>

                    <div className="flex justify-center gap-2 mb-6">
                        {[1, 2, 3, 4, 5].map((star) => (
                            <button
                                key={star}
                                type="button"
                                onClick={() => setRating(star)}
                                className={`p-1 transition-transform hover:scale-110 ${rating >= star ? 'text-yellow-400' : 'text-gray-200'}`}
                            >
                                <Star size={40} fill={rating >= star ? 'currentColor' : 'none'} strokeWidth={1.5} />
                            </button>
                        ))}
                    </div>

                    <div className="mb-2">
                        <label className="block text-sm font-medium text-gray-700 mb-2">ความคิดเห็น (ไม่บังคับ)</label>
                        <textarea
                            value={message}
                            onChange={(e) => setMessage(e.target.value)}
                            placeholder="บอกเล่าความประทับใจ หรือข้อเสนอแนะของคุณ..."
                            className="w-full p-3 bg-gray-50 hover:bg-white border border-gray-200 focus:bg-white rounded-xl focus:ring-2 focus:ring-teal-500 focus:border-transparent transition-all duration-200 resize-none h-28 text-sm"
                            disabled={loading}
                        />
                    </div>
                </div>

                <div className="bg-gray-50 px-6 py-4 flex justify-end gap-3 border-t border-gray-100">
                    <button
                        onClick={onClose}
                        disabled={loading}
                        className="px-5 py-2.5 rounded-xl text-sm font-medium text-gray-600 hover:bg-gray-200 hover:text-gray-900 transition-colors"
                    >
                        ยกเลิก
                    </button>
                    <button
                        onClick={() => onSubmit(rating, message)}
                        disabled={loading}
                        className="px-5 py-2.5 rounded-xl text-sm font-bold bg-teal-600 hover:bg-teal-700 text-white shadow-md shadow-teal-500/20 transition-all flex items-center justify-center min-w-[120px]"
                    >
                        {loading ? 'กำลังส่งข้อมูล...' : 'ส่งรีวิว'}
                    </button>
                </div>
            </div>
        </div>
    );
}

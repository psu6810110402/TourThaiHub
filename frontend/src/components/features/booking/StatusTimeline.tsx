// frontend/src/components/features/booking/StatusTimeline.tsx
import { CheckCircle, Clock, XCircle, FileText } from 'lucide-react';

interface TimelineEvent {
    status: string;
    note: string | null;
    createdAt: string;
}

export function StatusTimeline({ history }: { history: TimelineEvent[] }) {
    // Sort history by date descending
    const sortedHistory = [...history].sort(
        (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );

    const getStatusIcon = (status: string) => {
        switch (status) {
            case 'PENDING':
                return <FileText size={20} className="text-gray-500" />;
            case 'CONFIRMED':
                return <CheckCircle size={20} className="text-green-500" />;
            case 'CANCELLED':
                return <XCircle size={20} className="text-red-500" />;
            default:
                return <Clock size={20} className="text-blue-500" />;
        }
    };

    return (
        <div className="bg-white border rounded-2xl p-6 shadow-sm">
            <h3 className="text-lg font-bold mb-6 text-gray-800">ไทม์ไลน์สถานะ</h3>
            <div className="relative border-l-2 border-gray-100 ml-4 space-y-8 pb-4">
                {sortedHistory.map((event, index) => {
                    const date = new Date(event.createdAt);
                    const isLatest = index === 0;

                    return (
                        <div key={index} className="relative pl-6">
                            {/* Timeline dot */}
                            <div className="absolute -left-[13px] top-1 bg-white p-1 rounded-full border border-gray-200 shadow-sm">
                                {getStatusIcon(event.status)}
                            </div>

                            <div className={`flex flex-col ${isLatest ? 'opacity-100' : 'opacity-60'}`}>
                                <div className="flex justify-between items-baseline mb-1">
                                    <h4 className={`font-semibold ${isLatest ? 'text-gray-900' : 'text-gray-600'}`}>
                                        {event.status}
                                    </h4>
                                    <span className="text-xs text-gray-500">
                                        {date.toLocaleDateString('th-TH', {
                                            day: 'numeric', month: 'short', year: 'numeric',
                                            hour: '2-digit', minute: '2-digit'
                                        })}
                                    </span>
                                </div>
                                {event.note && (
                                    <p className="text-sm text-gray-500 bg-gray-50 p-3 rounded-lg mt-2 border border-gray-100">
                                        {event.note}
                                    </p>
                                )}
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}

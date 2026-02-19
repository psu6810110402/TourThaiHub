import { TourGrid } from "@/components/features/tours/TourGrid";

export default function LandingPage() {
  return (
    <div className="container mx-auto px-4 py-16">
      <div className="text-center mb-12">
        <h1 className="text-4xl font-bold text-gray-900 mb-4">
          แพ็คเกจทัวร์ยอดนิยม 🏝️
        </h1>
        <p className="text-xl text-gray-600 max-w-2xl mx-auto">
          สำรวจความงดงามของประเทศไทยไปกับทัวร์คุณภาพที่เราคัดสรรมาเพื่อคุณ
        </p>
      </div>

      <TourGrid />
    </div>
  );
}

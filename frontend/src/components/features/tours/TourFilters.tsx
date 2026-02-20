interface TourFiltersProps {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  onFilterChange?: (filters: any) => void;
}

export function TourFilters({ onFilterChange }: TourFiltersProps) {
  return (
    <div className="p-4 border rounded-lg space-y-4">
      <h3 className="font-semibold">กรองผลลัพธ์</h3>
      <div>
        <label className="block text-sm mb-1">สถานที่</label>
        <select className="w-full p-2 border rounded">
          <option value="">ทั้งหมด</option>
          <option value="north">ภาคเหนือ</option>
          <option value="south">ภาคใต้</option>
          <option value="east">ภาคตะวันออก</option>
          <option value="northeast">ภาคตะวันออกเฉียงเหนือ</option>
          <option value="central">ภาคกลาง</option>
        </select>
      </div>
      <div>
        <label className="block text-sm mb-1">ราคา</label>
        <input type="range" className="w-full" min="0" max="50000" />
      </div>
    </div>
  );
}

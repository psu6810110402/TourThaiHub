export default function AdminToursPage() {
  return (
    <div>
      <h1 className="text-3xl font-bold mb-6">จัดการทัวร์</h1>
      <button className="px-4 py-2 bg-primary text-primary-foreground rounded mb-4">
        + เพิ่มทัวร์ใหม่
      </button>
      <p className="text-muted-foreground">รายการทัวร์จะแสดงที่นี่</p>
    </div>
  );
}

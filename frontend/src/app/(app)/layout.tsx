export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen">
      {/* App Navigation */}
      <nav className="border-b bg-background">
        <div className="container mx-auto px-4 py-4 flex justify-between items-center">
          <h1 className="text-xl font-bold">TourThaiHub</h1>
          <div className="flex gap-4">
            <a href="/discover">ค้นหา</a>
            <a href="/saved">รายการโปรด</a>
            <a href="/profile">โปรไฟล์</a>
          </div>
        </div>
      </nav>
      <main className="container mx-auto px-4 py-8">{children}</main>
    </div>
  );
}

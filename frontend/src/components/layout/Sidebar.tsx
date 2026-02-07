export function Sidebar() {
  return (
    <aside className="w-64 border-r bg-card p-4">
      <nav className="space-y-2">
        <a href="/" className="block p-2 hover:bg-accent rounded">
          หน้าแรก
        </a>
        <a href="/discover" className="block p-2 hover:bg-accent rounded">
          ค้นหาทัวร์
        </a>
        <a href="/saved" className="block p-2 hover:bg-accent rounded">
          รายการโปรด
        </a>
      </nav>
    </aside>
  );
}

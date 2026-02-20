import Link from "next/link";

export function Sidebar() {
  return (
    <aside className="w-64 border-r bg-card p-4">
      <nav className="space-y-2">
        <Link href="/" className="block p-2 hover:bg-accent rounded">
          หน้าแรก
        </Link>
        <Link href="/discover" className="block p-2 hover:bg-accent rounded">
          ค้นหาทัวร์
        </Link>
        <Link href="/saved" className="block p-2 hover:bg-accent rounded">
          รายการโปรด
        </Link>
      </nav>
    </aside>
  );
}

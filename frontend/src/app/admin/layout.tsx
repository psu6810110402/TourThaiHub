export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen flex">
      {/* Admin Sidebar */}
      <aside className="w-64 bg-card border-r p-4">
        <h1 className="text-xl font-bold mb-8">Admin Panel</h1>
        <nav className="space-y-2">
          <a
            href="/admin/dashboard"
            className="block p-2 hover:bg-accent rounded"
          >
            Dashboard
          </a>
          <a href="/admin/tours" className="block p-2 hover:bg-accent rounded">
            Tours
          </a>
          <a href="/admin/users" className="block p-2 hover:bg-accent rounded">
            Users
          </a>
        </nav>
      </aside>
      {/* Admin Content */}
      <main className="flex-1 p-8">{children}</main>
    </div>
  );
}

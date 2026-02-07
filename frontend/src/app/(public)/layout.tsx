export default function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen">
      {/* Public Navigation */}
      <nav className="border-b">
        <div className="container mx-auto px-4 py-4">
          <h1 className="text-xl font-bold">TourThaiHub</h1>
        </div>
      </nav>
      <main>{children}</main>
    </div>
  );
}

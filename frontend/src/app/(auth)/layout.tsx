export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-muted p-4">
      <div className="w-full max-w-5xl bg-card rounded-2xl shadow-xl overflow-hidden min-h-[600px] flex">
        {children}
      </div>
    </div>
  );
}

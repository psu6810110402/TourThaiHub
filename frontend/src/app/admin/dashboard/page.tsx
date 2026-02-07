export default function AdminDashboardPage() {
  return (
    <div>
      <h1 className="text-3xl font-bold mb-6">Dashboard</h1>
      <div className="grid grid-cols-3 gap-4">
        <div className="p-6 bg-card rounded-lg border">
          <h3 className="text-lg font-semibold">Total Tours</h3>
          <p className="text-3xl font-bold">0</p>
        </div>
        <div className="p-6 bg-card rounded-lg border">
          <h3 className="text-lg font-semibold">Total Users</h3>
          <p className="text-3xl font-bold">0</p>
        </div>
        <div className="p-6 bg-card rounded-lg border">
          <h3 className="text-lg font-semibold">Total Bookings</h3>
          <p className="text-3xl font-bold">0</p>
        </div>
      </div>
    </div>
  );
}

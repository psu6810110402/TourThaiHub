export function TourCard() {
  return (
    <div className="rounded-lg border bg-card text-card-foreground shadow-sm">
      <div className="p-6">
        <h3 className="text-lg font-semibold">Tour Title</h3>
        <p className="text-sm text-muted-foreground">
          Tour description goes here.
        </p>
      </div>
    </div>
  );
}

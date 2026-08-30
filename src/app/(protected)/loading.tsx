export default function Loading() {
  return (
    <main className="page-shell" aria-busy="true" aria-label="Loading page">
      <div className="page-inner animate-pulse">
        <div className="h-14 w-56 rounded-xl bg-[var(--surface-active)]" />
        <div className="mt-8 grid gap-4 sm:grid-cols-3">
          {Array.from({ length: 3 }, (_, index) => (
            <div key={index} className="h-32 rounded-2xl bg-white" />
          ))}
        </div>
        <div className="mt-6 h-96 rounded-2xl bg-white" />
      </div>
    </main>
  );
}

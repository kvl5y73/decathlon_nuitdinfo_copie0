export function Repairability({
  score,
  label,
  workshop,
}: {
  score: number;
  label: string;
  workshop?: { available: boolean; store: string; distance: string };
}) {
  const color = score >= 7 ? '#16a34a' : score >= 4 ? '#f59e0b' : '#ef4444';

  return (
    <section className="mt-8">
      <div className="rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900/50 p-5 md:p-7 shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-base font-semibold text-gray-900 dark:text-gray-100">Durabilité & réparation</h3>
            <p className="text-sm text-gray-600 dark:text-gray-400">{label}</p>
          </div>
          <div className="text-right">
            <span className="text-2xl font-bold" style={{ color }}>
              {score}/10
            </span>
            <p className="text-xs text-gray-500 dark:text-gray-400">Index de réparabilité</p>
          </div>
        </div>
        {workshop && (
          <div className="flex items-center gap-3 rounded-lg border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 p-3">
            <span className="w-2 h-2 rounded-full bg-sport-green" />
            <span className="text-sm text-gray-900 dark:text-gray-100">
              Atelier disponible — {workshop.store} ({workshop.distance})
            </span>
          </div>
        )}
      </div>
    </section>
  );
}

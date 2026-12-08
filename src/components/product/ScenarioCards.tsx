interface ScenarioCardProps {
  scenarios: { title: string; description: string; distance?: string }[];
}

export function ScenarioCards({ scenarios }: ScenarioCardProps) {
  return (
    <section className="mt-8">
      <h2 className="text-base font-semibold text-gray-900 dark:text-gray-100 mb-4">Selon votre usage</h2>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {scenarios.map((s, i) => (
          <div key={i} className="rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900/50 p-4 hover:shadow-md transition-shadow">
            <p className="text-sm font-semibold text-gray-900 dark:text-gray-100">{s.title}</p>
            {s.distance && (
              <p className="text-xs text-brand-600 dark:text-brand-400 font-medium mb-2">{s.distance}</p>
            )}
            <p className="text-xs text-gray-600 dark:text-gray-400 leading-relaxed">{s.description}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

export function SpecTable({ title, rows }: { title: string; rows: [string, string][] }) {
  return (
    <section className="mt-8">
      <h3 className="text-base font-semibold text-gray-900 dark:text-gray-100 mb-3">{title}</h3>
      <div className="rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900/50 overflow-hidden">
        <table className="w-full text-left text-sm border-b border-gray-200 dark:border-gray-700">
          <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
            {rows.map(([k, v], i) => (
              <tr key={i}>
                <td className="px-4 py-3 text-gray-600 dark:text-gray-400 w-1/3">{k}</td>
                <td className="px-4 py-3 text-gray-900 dark:text-gray-100 font-medium">{v}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

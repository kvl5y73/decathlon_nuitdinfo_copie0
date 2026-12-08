import { useState } from 'react';

export function SizeFinder({ bikeSizes }: { bikeSizes: { size: string; cm: string }[] }) {
  const [height, setHeight] = useState('');
  const [inseam, setInseam] = useState('');
  const [result, setResult] = useState<string | null>(null);

  const estimate = (_h: number, i: number): string => {
    // Simple rule-of-thumb frame sizing (cm): road/gravel ≈ inseam * 0.66, clamped to range
    const frame = Math.round(i * 0.66);
    const size = bikeSizes.reduce((best, s) => {
      const num = parseInt(s.size.replace(/[^0-9]/g, ''), 10);
      return num <= frame ? s : best;
    }, bikeSizes[bikeSizes.length - 1]);
    return size.size;
  };

  const handleCalc = () => {
    const h = parseInt(height, 10);
    const i = parseInt(inseam, 10);
    if (!h || !i || i > h) {
      setResult('Saisissez une taille et une entrejambe valides (cm).');
      return;
    }
    setResult(`Taille conseillée : ${estimate(h, i)} (cadre ≈ ${Math.round(i * 0.66)} cm)`);
  };

  return (
    <section className="mt-8">
      <h3 className="text-base font-semibold text-gray-900 dark:text-gray-100 mb-3">Trouver ma taille de vélo</h3>
      <div className="rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900/50 p-5 md:p-7 shadow-sm">
        <div className="grid grid-cols-2 gap-4 md:gap-6">
          <div>
            <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">
              Votre taille (cm)
            </label>
            <input
              type="number"
              placeholder="175"
              value={height}
              onChange={(e) => setHeight(e.target.value)}
              className="w-full rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">
              Entrejambe (cm)
            </label>
            <input
              type="number"
              placeholder="82"
              value={inseam}
              onChange={(e) => setInseam(e.target.value)}
              className="w-full rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
            />
          </div>
        </div>
        <button
          type="button"
          onClick={handleCalc}
          className="mt-4 w-full py-2 rounded-xl border border-brand-500 text-brand-600 dark:text-brand-400 text-sm font-medium hover:bg-brand-50 dark:hover:bg-brand-900/20 transition-colors"
        >
          Calculer ma taille
        </button>
        {result && (
          <p className="mt-3 text-sm font-semibold text-gray-900 dark:text-gray-100">
            {result}
          </p>
        )}
      </div>
    </section>
  );
}

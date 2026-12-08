import { useState } from 'react';

/* Foot length (cm) → EU size, Decathlon-style approximation */
const FOOT_TO_EU: { min: number; max: number; eu: number }[] = [
  { min: 21.6, max: 22.5, eu: 35 },
  { min: 22.6, max: 23.5, eu: 36 },
  { min: 23.6, max: 24.0, eu: 37 },
  { min: 24.1, max: 25.0, eu: 38 },
  { min: 25.1, max: 25.5, eu: 39 },
  { min: 25.6, max: 26.5, eu: 40 },
  { min: 26.6, max: 27.5, eu: 41 },
  { min: 27.6, max: 28.0, eu: 42 },
  { min: 28.1, max: 29.0, eu: 43 },
  { min: 29.1, max: 30.0, eu: 44 },
  { min: 30.1, max: 31.0, eu: 45 },
  { min: 31.1, max: 32.0, eu: 46 },
];

export { FOOT_TO_EU };

export function SizeGuide({ onSelect }: { onSelect: (eu: string) => void }) {
  const [foot, setFoot] = useState('');
  const [result, setResult] = useState<string | null>(null);

  const handleCalc = () => {
    const f = parseFloat(foot);
    if (!f || f < 20 || f > 33) {
      setResult('Longueur de pied invalide (20–33 cm).');
      return;
    }
    const match = FOOT_TO_EU.find((r) => f >= r.min && f <= r.max);
    if (!match) {
      setResult('Pointure hors grille.');
      return;
    }
    setResult(`Votre pointure : EU ${match.eu}`);
    onSelect(String(match.eu));
  };

  return (
    <section className="mt-8">
      <h3 className="text-base font-semibold text-gray-900 dark:text-gray-100 mb-3">Guide des pointures</h3>
      <div className="rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900/50 p-5 md:p-7 shadow-sm">
        <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
          Mesurez votre pied du talon au bout des orteils, debout, le soir.
        </p>
        <div className="flex flex-col gap-2">
          <label className="block text-xs font-medium text-gray-600 dark:text-gray-400">
            Longueur du pied (cm)
          </label>
          <div className="flex items-center gap-4">
            <input
              type="number"
              step="0.1"
              placeholder="26,5"
              value={foot}
              onChange={(e) => setFoot(e.target.value.replace(',', '.'))}
              className="flex-1 min-w-[150px] rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
            />
            <button
              type="button"
              onClick={handleCalc}
              className="px-4 py-2 rounded-xl border border-brand-500 text-brand-600 dark:text-brand-400 text-sm font-medium hover:bg-brand-50 dark:hover:bg-brand-900/20 transition-colors shrink-0"
            >
              Trouver ma pointure
            </button>
          </div>
        </div>
        {result && (
          <p className="mt-3 text-sm font-semibold text-gray-900 dark:text-gray-100">
            {result} — sélectionnée ci-dessus si disponible.
          </p>
        )}
        <div className="mt-4 grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs text-gray-500 dark:text-gray-400">
          {[36, 38, 40, 42, 44, 46].map((eu) => (
            <span key={eu} className="text-center border-b border-current pb-0.5">
              EU {eu} ≈ {Math.round((eu * 0.667) + 11.5) / 10} cm
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}

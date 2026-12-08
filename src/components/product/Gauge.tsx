interface GaugeProps {
  value: number;
  max: number;
  label: string;
  unit?: string;
}

export function Gauge({ value, max, label, unit }: GaugeProps) {
  const pct = Math.max(0, Math.min(1, value / max));
  const dash = 283; // circumference of r=45 circle
  return (
    <div className="flex items-center gap-3">
      <svg className="w-12 h-12" viewBox="0 0 52 52">
        <circle cx="26" cy="26" r="20" fill="none" stroke="#e5e7eb" strokeWidth="3" />
        <circle
          cx="26"
          cy="26"
          r="20"
          fill="none"
          stroke={`var(--tw-text)` === undefined ? `hsl(var(--c))` : ''}
          strokeWidth="4"
          strokeDasharray={dash}
          strokeDashoffset={`${dash * (1 - pct)}`}
          className="transition-all duration-500 ease-smooth"
          style={{ stroke: `hsl(var(--c-color))` }}
        />
      </svg>
      <div>
        <div className="text-xs font-semibold text-gray-900 dark:text-gray-100">{label}</div>
        <div className="text-sm font-bold text-gray-900 dark:text-white">{value}{unit ?? ''}</div>
      </div>
    </div>
  );
}

export function CushioningGauge({ level }: { level: 'Faible' | 'Moyen' | 'Élevé' | 'Maximal' }) {
  const map: Record<string, { value: number; color: string }> = {
    Faible: { value: 3, color: '#ef4444' },
    Moyen: { value: 6, color: '#f59e0b' },
    Élevé: { value: 8, color: '#3643BA' },
    Maximal: { value: 10, color: '#16a34a' },
  };
  const d = map[level];
  return (
    <div className="flex items-center gap-3">
      <div className="relative w-12 h-12">
        <svg className="w-12 h-12" viewBox="0 0 52 52">
          <circle cx="26" cy="26" r="20" fill="none" stroke="#e5e7eb" strokeWidth="3" />
          <circle
            cx="26"
            cy="26"
            r="20"
            fill="none"
            stroke={d.color}
            strokeWidth="4"
            strokeDasharray="283"
            strokeDashoffset={`${283 * (1 - d.value / 10)}`}
            className="transition-all duration-700 ease-smooth"
          />
        </svg>
        <span className="absolute -top-2 left-1/2 -translate-x-1/2 text-[10px] font-bold text-gray-900 dark:text-gray-100 bg-white/80 dark:bg-gray-900/80 px-1.5 rounded">
          {d.value}/10
        </span>
      </div>
      <div>
        <div className="text-xs font-semibold text-gray-900 dark:text-gray-100">Amorti</div>
        <div className="text-xs text-gray-500 dark:text-gray-400 capitalize">{level}</div>
      </div>
    </div>
  );
}

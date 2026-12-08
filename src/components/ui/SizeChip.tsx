import { type CSSProperties } from 'react';

interface SizeChipProps {
  value: string;
  label?: string;
  active: boolean;
  outOfStock?: boolean;
  lowStock?: boolean;
  onSelect: (value: string) => void;
  'aria-selected'?: boolean;
  children?: React.ReactNode;
}

export function SizeChip({
  value,
  label = value,
  active,
  outOfStock,
  lowStock,
  onSelect,
  'aria-selected': ariaSelected,
  children,
}: SizeChipProps) {
  const disabled = outOfStock;
  const base = 'flex items-center justify-center rounded-xl border text-sm font-medium transition-all duration-150 focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-1 cursor-pointer disabled:cursor-not-allowed disabled:opacity-40';
  const classes =
    disabled
      ? `${base} border-gray-200 dark:border-gray-700 bg-gray-100 dark:bg-gray-800 text-gray-400 line-through`
      : active
        ? `${base} bg-brand-500 border-brand-500 text-white shadow-sm`
        : lowStock
          ? `${base} border-sport-amber bg-sport-amber/10 text-sport-amber dark:text-sport-amber/400`
          : `${base} border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 text-gray-900 dark:text-white hover:bg-gray-50 dark:hover:bg-gray-800`;

  return (
    <button
      type="button"
      role="radio"
      aria-checked={active}
      aria-selected={ariaSelected}
      aria-disabled={disabled}
      className={classes}
      onClick={() => !disabled && onSelect(value)}
      style={{ minWidth: '44px', height: '44px' } as CSSProperties}
    >
      {children ?? label}
    </button>
  );
}

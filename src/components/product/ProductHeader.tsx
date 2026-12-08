import { useApp } from '../../store/appContext';

interface ProductHeaderProps {
  product: {
    brandLabel: string;
    brandLogoUrl: string;
    catchline: string;
    tier: string;
    complexityScore: number;
  };
  price: string;
  previousPrice?: string;
  discountRate?: number;
}

export function ProductHeader({
  product,
  price,
  previousPrice,
  discountRate,
}: ProductHeaderProps) {
  const { state } = useApp();
  if (state.readingMode) return null;

  return (
    <header className="mb-6">
      <div className="flex flex-col md:flex-row md:items-center gap-4 mb-3">
        <img
          src={product.brandLogoUrl}
          alt={`${product.brandLabel} logo`}
          className="h-10 w-auto object-contain"
          onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }}
        />
        <span className="text-xs font-bold uppercase tracking-wider text-gray-400">
          {product.brandLabel}
        </span>
      </div>
      <p className="text-sm font-bold text-gray-900 dark:text-gray-100 text-balance">{product.catchline}</p>
      <div className="flex items-baseline gap-2 mt-2">
        <span className="text-2xl font-bold text-gray-900 dark:text-gray-100">{price}</span>
        {previousPrice && discountRate && (
          <>
            <span className="text-sm text-gray-500 line-through">{previousPrice}</span>
            <span className="text-xs font-semibold text-sport-green bg-sport-green/10 px-2 py-0.5 rounded">
              -{discountRate}%
            </span>
          </>
        )}
        <span className={`text-xs font-semibold px-2 py-0.5 rounded-full border ${tierColor(product.tier as any)}`}>
          {product.complexityScore}/20 specs · {product.tier}
        </span>
      </div>
    </header>
  );
}

function tierColor(t: string): string {
  return {
    simple: 'border-sport-green/30 text-sport-green dark:text-sport-green/400 bg-sport-green/5',
    standard: 'border-sport-amber/30 text-sport-amber dark:text-sport-amber/400 bg-sport-amber/5',
    technical: 'border-brand-500/30 text-brand-600 dark:text-brand-400 bg-brand-500/5',
  }[t] ?? '';
}

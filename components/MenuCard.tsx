import { MenuItem } from '../types';

interface Props {
  item: MenuItem;
  isExpanded: boolean;
  cartQuantity: number;
  onToggle: () => void;
  onAddToCart: () => void;
  onUpdateQuantity: (delta: number) => void;
}

export function MenuCard({ item, isExpanded, cartQuantity, onToggle, onAddToCart, onUpdateQuantity }: Props) {
  return (
    <div
      role="button"
      tabIndex={0}
      aria-expanded={isExpanded}
      onClick={onToggle}
      onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onToggle(); } }}
      className="bg-white rounded-2xl border border-stone-200 shadow-sm overflow-hidden cursor-pointer transition-all hover:shadow-md hover:border-orange-300 focus:outline-none focus:ring-2 focus:ring-orange-500"
    >
      {/* Always-visible header */}
      <div className="p-4 flex justify-between items-start gap-4">
        <div className="flex-1 min-w-0">
          <div className="text-xs text-orange-600 font-semibold mb-1">{item.category}</div>
          <h3 className="text-lg font-bold text-stone-900 leading-snug">{item.name}</h3>
          {!isExpanded && item.description && (
            <p className="text-sm text-stone-500 mt-1.5 line-clamp-2">{item.description}</p>
          )}
          <div className="text-xl font-bold text-orange-600 mt-2">${item.price.toFixed(2)}</div>
        </div>
        {item.image && (
          <img
            src={item.image}
            alt={item.name}
            className="w-20 h-20 rounded-xl object-cover shrink-0 bg-stone-100"
            onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }}
          />
        )}
      </div>

      {/* Expanded section */}
      {isExpanded && (
        <div className="border-t border-stone-100 p-4 bg-stone-50">
          {item.description && (
            <p className="text-sm text-stone-600 mb-4">{item.description}</p>
          )}
          <div className="flex items-center gap-3">
            <button
              onClick={(e) => { e.stopPropagation(); onUpdateQuantity(-1); }}
              aria-label={`Decrease quantity of ${item.name}`}
              className="bg-stone-100 hover:bg-stone-200 text-stone-900 rounded-lg px-3 py-2 text-sm font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-orange-500"
            >
              −
            </button>
            <input
              type="number"
              min="0"
              max="99"
              value={cartQuantity}
              aria-label={`Quantity of ${item.name}`}
              onChange={(e) => {
                e.stopPropagation();
                const newQty = parseInt(e.target.value) || 0;
                const delta = newQty - cartQuantity;
                if (delta !== 0) onUpdateQuantity(delta);
              }}
              onClick={(e) => e.stopPropagation()}
              className="w-12 bg-stone-100 text-stone-900 text-center rounded-lg px-2 py-2 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-orange-500"
            />
            <button
              onClick={(e) => { e.stopPropagation(); onAddToCart(); }}
              aria-label={`Add ${item.name} to cart`}
              className="flex-1 bg-orange-600 hover:bg-orange-700 text-white rounded-lg px-4 py-2 text-sm font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-orange-500"
            >
              Add to Cart
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

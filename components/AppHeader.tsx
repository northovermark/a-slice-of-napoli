import { ShoppingCart } from 'lucide-react';

interface Props {
  cartCount: number;
  onCartClick: () => void;
  onLogoClick: () => void;
}

export function AppHeader({ cartCount, onCartClick, onLogoClick }: Props) {
  return (
    <header className="sticky top-0 z-40 bg-white/90 backdrop-blur-md border-b border-stone-200 shadow-sm px-4 py-3 flex items-center justify-between">
      <button
        onClick={onLogoClick}
        aria-label="A Slice of Napoli — return to menu"
        className="flex items-center gap-2 hover:opacity-80 transition-opacity focus:outline-none focus:ring-2 focus:ring-orange-500 rounded-lg px-1"
      >
        <span className="text-2xl" aria-hidden="true">🍕</span>
        <span className="font-heading text-xl font-bold text-stone-900 tracking-tight">
          A Slice of Napoli
        </span>
      </button>
      <div className="flex items-center gap-3">
        <button
          onClick={onCartClick}
          aria-label={cartCount > 0 ? `View cart, ${cartCount} item${cartCount !== 1 ? 's' : ''}` : 'View cart'}
          className="relative p-2 text-stone-600 hover:text-stone-900 transition-colors focus:outline-none focus:ring-2 focus:ring-orange-500 rounded-lg"
        >
          <ShoppingCart size={24} aria-hidden="true" />
          {cartCount > 0 && (
            <span aria-hidden="true" className="absolute -top-1 -right-1 bg-orange-600 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full ring-2 ring-white">
              {cartCount}
            </span>
          )}
        </button>
      </div>
    </header>
  );
}

import { useRef } from 'react';
import { ArrowLeft, Bell, Bike, Clock, Search, UtensilsCrossed, X } from 'lucide-react';
import { CartItem, Category, MenuItem, MenuSchedule, OrderStatus } from '../types';
import { StatusDashboard } from './StatusDashboard';
import { SearchBar } from './SearchBar';
import { CategoryFilterBar } from './CategoryFilterBar';
import { MenuCard } from './MenuCard';
import { LocationCard } from './LocationCard';
import { ContactHub } from './ContactHub';
import { AppFooter } from './AppFooter';

interface Props {
  menuItems: MenuItem[];
  menuCategories: Category[];
  menuSchedule: MenuSchedule | null;
  filteredItems: MenuItem[];
  activeCategory: string;
  searchQuery: string;
  expandedCardId: string | null;
  cart: CartItem[];
  orderStatus: OrderStatus;
  lastOrderId: string | null;
  showMealPeriodBanner: boolean;
  truckPhoneNumber: string;
  onSelectCategory: (handle: string) => void;
  onSearchChange: (v: string) => void;
  onSearchClear: () => void;
  onToggleCard: (id: string) => void;
  onAddToCart: (item: MenuItem) => void;
  onUpdateQuantity: (id: string, delta: number) => void;
  onTrack: () => void;
  onDismissBanner: () => void;
  onWhatsApp: () => void;
}

export function BrowsingView({
  menuItems, menuCategories, menuSchedule, filteredItems,
  activeCategory, searchQuery, expandedCardId, cart,
  orderStatus, lastOrderId, showMealPeriodBanner, truckPhoneNumber,
  onSelectCategory, onSearchChange, onSearchClear,
  onToggleCard, onAddToCart, onUpdateQuantity,
  onTrack, onDismissBanner, onWhatsApp,
}: Props) {
  const isStoreClosed = menuSchedule?.status === 'closed';
  const menuRef = useRef<HTMLDivElement>(null);

  const scrollToMenu = () => {
    menuRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="animate-in fade-in duration-700">
      {/* Hero Section */}
      <section className="bg-gradient-to-br from-orange-50 via-amber-50 to-stone-50 px-6 py-16 text-center border-b border-stone-200">
        <div className="max-w-2xl mx-auto">
          <div className="inline-flex items-center gap-2 bg-orange-100 text-orange-700 px-3 py-1 rounded-full text-xs font-semibold tracking-wide mb-6">
            🍕 Wood-Fired · Artisan · Napoli Style
          </div>
          <h1 className="font-heading text-5xl font-bold text-stone-900 mb-4 leading-tight">
            A Slice of Napoli
          </h1>
          <p className="text-stone-500 text-lg mb-8">
            Authentic Neapolitan pizza, crafted fresh daily
          </p>
          <button
            onClick={scrollToMenu}
            className="inline-flex items-center gap-2 bg-orange-600 hover:bg-orange-700 text-white font-semibold px-8 py-3 rounded-full transition-colors shadow-md"
          >
            <UtensilsCrossed size={18} /> Order Now
          </button>
        </div>
      </section>

      {/* Active order banner */}
      {lastOrderId && orderStatus !== OrderStatus.FULFILLED && orderStatus !== OrderStatus.CANCELLED && (
        <div
          onClick={onTrack}
          className="bg-orange-50 border-b border-orange-200 px-4 py-4 flex items-center justify-between cursor-pointer group hover:bg-orange-100 transition-all"
        >
          <div className="flex items-center gap-3 text-orange-600">
            <Bike size={20} className="animate-bounce" />
            <span className="text-xs font-bold uppercase tracking-widest">
              Your pizza is {orderStatus.toLowerCase()}!
            </span>
          </div>
          <div className="flex items-center gap-1 text-xs font-bold text-orange-600 uppercase">
            Track <ArrowLeft size={16} className="rotate-180 group-hover:translate-x-1 transition-transform" />
          </div>
        </div>
      )}

      {/* Store closed banner */}
      {isStoreClosed && (
        <div className="bg-stone-100 border-b border-stone-200 px-4 py-4 flex items-center justify-center gap-3 text-stone-600">
          <Clock size={16} className="text-orange-500 shrink-0" />
          <span className="text-xs font-bold uppercase tracking-widest">
            {menuSchedule?.message || 'Ordering is currently paused — check back soon!'}
          </span>
        </div>
      )}

      {/* Meal period change banner */}
      {showMealPeriodBanner && menuSchedule?.activeMealPeriod && (
        <div className="bg-orange-50 border-b border-orange-200 px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3 text-orange-600">
            <Bell size={15} className="shrink-0" />
            <span className="text-xs font-bold uppercase tracking-widest">
              Menu updated — now serving {menuSchedule.activeMealPeriod} menu
            </span>
          </div>
          <button onClick={onDismissBanner} className="text-stone-400 hover:text-stone-700 p-1 ml-2 shrink-0">
            <X size={15} />
          </button>
        </div>
      )}

      <StatusDashboard />

      <div ref={menuRef} className="px-4 pt-6 space-y-4">
        <SearchBar value={searchQuery} onChange={onSearchChange} onClear={onSearchClear} />
        <CategoryFilterBar categories={menuCategories} activeCategory={activeCategory} onSelect={onSelectCategory} />
      </div>

      <main className="flex-1 px-4 pb-24 pt-6">
        <div className="sticky top-[61px] bg-stone-50 z-10 py-4 mb-4 -mx-4 px-4 border-b border-stone-100">
          <h2 className="text-lg font-bold text-stone-900">{menuSchedule?.label || 'Menu'}</h2>
          {menuSchedule?.message && <p className="text-xs text-stone-500 mt-1">{menuSchedule.message}</p>}
        </div>

        {filteredItems.length > 0 ? (
          <div className="space-y-3">
            {filteredItems.map((item) => (
              <MenuCard
                key={item.id}
                item={item}
                isExpanded={expandedCardId === item.id}
                cartQuantity={cart.find((c) => c.id === item.id)?.quantity ?? 0}
                onToggle={() => onToggleCard(item.id)}
                onAddToCart={() => onAddToCart(item)}
                onUpdateQuantity={(delta) => onUpdateQuantity(item.id, delta)}
              />
            ))}
          </div>
        ) : (
          <div className="py-24 text-center space-y-4">
            <Search size={80} className="mx-auto text-stone-200" />
            <p className="text-stone-500 text-lg">We couldn't find any matches for &ldquo;{searchQuery}&rdquo;</p>
            <button onClick={onSearchClear} className="text-orange-600 font-bold uppercase tracking-widest text-sm hover:underline">
              Clear Filters
            </button>
          </div>
        )}

        <LocationCard />
        <ContactHub truckPhoneNumber={truckPhoneNumber} onWhatsApp={onWhatsApp} />
      </main>

      <AppFooter truckPhoneNumber={truckPhoneNumber} />
    </div>
  );
}

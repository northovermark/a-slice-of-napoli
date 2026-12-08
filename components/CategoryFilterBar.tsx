import { useRef, useState } from 'react';
import { Category } from '../types';

interface Props {
  categories: Category[];
  activeCategory: string;
  onSelect: (handle: string) => void;
}

export function CategoryFilterBar({ categories, activeCategory, onSelect }: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [isScrolledToEnd, setIsScrolledToEnd] = useState(false);

  const btnClass = (active: boolean) =>
    `whitespace-nowrap px-5 py-2 rounded-full font-medium text-sm transition-all focus:outline-none focus:ring-2 focus:ring-orange-500 ${
      active
        ? 'bg-orange-600 text-white shadow-sm'
        : 'bg-white border border-stone-200 text-stone-600 hover:border-orange-300 hover:text-orange-600'
    }`;

  const handleScroll = (e: React.UIEvent<HTMLDivElement>) => {
    const el = e.currentTarget;
    setIsScrolledToEnd(el.scrollLeft + el.clientWidth >= el.scrollWidth - 4);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    const buttons = containerRef.current?.querySelectorAll<HTMLButtonElement>('button');
    if (!buttons) return;
    const idx = Array.from(buttons).indexOf(document.activeElement as HTMLButtonElement);
    if (idx === -1) return;
    if (e.key === 'ArrowRight' && idx < buttons.length - 1) {
      e.preventDefault();
      buttons[idx + 1].focus();
    }
    if (e.key === 'ArrowLeft' && idx > 0) {
      e.preventDefault();
      buttons[idx - 1].focus();
    }
  };

  return (
    <div className="relative">
      <div
        ref={containerRef}
        role="group"
        aria-label="Filter by category"
        className="flex overflow-x-auto py-2 gap-2 no-scrollbar z-30"
        onScroll={handleScroll}
        onKeyDown={handleKeyDown}
      >
        <button
          onClick={() => onSelect('all')}
          aria-pressed={activeCategory === 'all'}
          className={btnClass(activeCategory === 'all')}
        >
          All Menu
        </button>
        {categories.map((cat) => (
          <button
            key={cat.id}
            onClick={() => onSelect(cat.handle)}
            aria-pressed={activeCategory === cat.handle}
            className={btnClass(activeCategory === cat.handle)}
          >
            {cat.name}
          </button>
        ))}
      </div>
      {/* Scroll affordance: right-side fade gradient, hidden once scrolled to end */}
      {!isScrolledToEnd && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute right-0 top-0 h-full w-12 bg-gradient-to-l from-stone-50 to-transparent"
        />
      )}
    </div>
  );
}

import { Search, X } from 'lucide-react';

interface Props {
  value: string;
  onChange: (v: string) => void;
  onClear: () => void;
}

export function SearchBar({ value, onChange, onClear }: Props) {
  return (
    <div className="relative group">
      <Search
        aria-hidden="true"
        className="absolute left-4 top-1/2 -translate-y-1/2 text-stone-400 group-focus-within:text-orange-500 transition-colors"
        size={20}
      />
      <input
        type="text"
        aria-label="Search menu items"
        placeholder="Search pizzas, sides, or drinks..."
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full bg-white border border-stone-200 rounded-2xl py-4 pl-12 pr-4 text-stone-900 placeholder-stone-400 focus:outline-none focus:ring-2 focus:ring-orange-500 shadow-sm transition-all"
      />
      {value && (
        <button
          onClick={onClear}
          aria-label="Clear search"
          className="absolute right-4 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-700 p-2 focus:outline-none focus:ring-2 focus:ring-orange-500 rounded-lg"
        >
          <X size={18} aria-hidden="true" />
        </button>
      )}
    </div>
  );
}

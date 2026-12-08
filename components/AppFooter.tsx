import { Instagram, Facebook } from 'lucide-react';

interface Props {
  truckPhoneNumber: string;
}

export function AppFooter({ truckPhoneNumber }: Props) {
  return (
    <footer className="bg-stone-900 text-stone-400">
      <div className="max-w-6xl mx-auto px-6 py-12 grid grid-cols-1 sm:grid-cols-3 gap-8">
        {/* Brand */}
        <div>
          <div className="font-heading text-white text-xl font-bold mb-2">A Slice of Napoli</div>
          <p className="text-sm leading-relaxed">
            Authentic Neapolitan pizza, crafted fresh daily from the finest ingredients.
          </p>
          <div className="flex gap-3 mt-4">
            <a href="#" className="text-stone-500 hover:text-white transition-colors">
              <Instagram size={18} />
            </a>
            <a href="#" className="text-stone-500 hover:text-white transition-colors">
              <Facebook size={18} />
            </a>
          </div>
        </div>

        {/* Hours */}
        <div>
          <h3 className="text-white text-xs font-semibold uppercase tracking-wider mb-3">Hours</h3>
          <div className="space-y-1 text-sm">
            <div>Tue – Sun: 12pm – 9pm</div>
            <div>Monday: Closed</div>
          </div>
        </div>

        {/* Find Us */}
        <div>
          <h3 className="text-white text-xs font-semibold uppercase tracking-wider mb-3">Find Us</h3>
          <div className="space-y-1 text-sm">
            <div>📍 Sydney Oval, Sydney NSW</div>
            <div>
              📞{' '}
              <a href={`tel:${truckPhoneNumber}`} className="hover:text-white transition-colors">
                {truckPhoneNumber}
              </a>
            </div>
          </div>
        </div>
      </div>

      <div className="border-t border-stone-800">
        <div className="max-w-6xl mx-auto px-6 py-4 text-xs text-stone-600 text-center">
          © {new Date().getFullYear()} A Slice of Napoli · All rights reserved
        </div>
      </div>
    </footer>
  );
}

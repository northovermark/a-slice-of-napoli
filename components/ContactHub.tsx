import { Phone, MessageCircle, Pizza } from 'lucide-react';

interface Props {
  truckPhoneNumber: string;
  onWhatsApp: () => void;
}

export function ContactHub({ truckPhoneNumber, onWhatsApp }: Props) {
  return (
    <div className="mt-12 mb-8 p-10 bg-slate-900/50 rounded-[48px] border border-slate-800/50 text-center space-y-8 relative overflow-hidden group">
      <div className="absolute top-0 right-0 p-8 opacity-5">
        <Pizza size={200} className="rotate-12" />
      </div>
      <div className="space-y-3 relative">
        <h3 className="text-3xl font-black uppercase tracking-tighter text-white">Need a Hand?</h3>
        <p className="text-slate-500 max-w-md mx-auto leading-relaxed">
          Questions about allergens or private catering? Talk to our crew on the truck.
        </p>
      </div>
      <div className="flex flex-col sm:flex-row gap-4 justify-center relative">
        <a
          href={`tel:${truckPhoneNumber}`}
          className="px-10 py-5 bg-slate-800 hover:bg-slate-700 rounded-2xl font-black uppercase tracking-widest text-xs flex items-center justify-center gap-3 transition-all"
        >
          <Phone size={18} className="text-orange-500" />
          Voice Call
        </a>
        <button
          onClick={onWhatsApp}
          className="px-10 py-5 bg-green-600 hover:bg-green-500 rounded-2xl font-black uppercase tracking-widest text-xs flex items-center justify-center gap-3 transition-all shadow-xl shadow-green-900/30"
        >
          <MessageCircle size={18} />
          WhatsApp
        </button>
      </div>
    </div>
  );
}

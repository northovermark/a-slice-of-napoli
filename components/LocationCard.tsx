import { MapPin, Pizza, ExternalLink } from 'lucide-react';

export function LocationCard() {
  return (
    <div className="mt-12 bg-slate-900 rounded-[40px] border border-slate-800 overflow-hidden shadow-2xl group cursor-pointer hover:border-orange-500/30 transition-all">
      <div className="flex flex-col md:flex-row">
        <div className="p-8 md:w-1/2 space-y-6">
          <div className="inline-flex items-center gap-2 bg-orange-500/10 text-orange-500 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest">
            <MapPin size={12} />
            Current Station
          </div>
          <div className="space-y-2">
            <h3 className="text-3xl font-black uppercase tracking-tighter">North Sydney Oval</h3>
            <p className="text-slate-500 leading-relaxed">
              We're parked up right next to the main gate. Look for the neon pizza sign!
            </p>
          </div>
          <a
            href="https://maps.google.com"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-3 px-8 py-4 bg-orange-600 rounded-2xl font-black uppercase tracking-widest text-xs shadow-xl shadow-orange-900/30"
          >
            <ExternalLink size={16} />
            Get Directions
          </a>
        </div>
        <div className="md:w-1/2 h-64 md:h-auto bg-slate-800 relative overflow-hidden">
          <img
            src="https://images.unsplash.com/photo-1526778548025-fa2f459cd5c1?auto=format&fit=crop&w=800&q=80"
            alt="Map view"
            className="w-full h-full object-cover opacity-40 group-hover:scale-105 transition-transform duration-1000"
          />
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="p-4 bg-orange-600 rounded-full shadow-[0_0_30px_rgba(234,88,12,0.6)] animate-bounce">
              <Pizza size={32} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

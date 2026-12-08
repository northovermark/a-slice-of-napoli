import { Timer, Thermometer, MapPin, Activity } from 'lucide-react';

export function StatusDashboard() {
  return (
    <section className="px-4 pt-6">
      <div className="bg-white rounded-[32px] p-6 border border-stone-200 shadow-sm grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-stone-400">
            <Timer size={14} />
            <span className="text-[10px] font-black uppercase tracking-widest">Wait Time</span>
          </div>
          <div className="text-xl font-black text-orange-600">12 MINS</div>
        </div>
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-stone-400">
            <Thermometer size={14} />
            <span className="text-[10px] font-black uppercase tracking-widest">Oven Temp</span>
          </div>
          <div className="text-xl font-black text-orange-600">465°C</div>
        </div>
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-stone-400">
            <MapPin size={14} />
            <span className="text-[10px] font-black uppercase tracking-widest">Location</span>
          </div>
          <div className="text-xl font-black text-orange-600 truncate">Syd Oval</div>
        </div>
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-stone-400">
            <Activity size={14} />
            <span className="text-[10px] font-black uppercase tracking-widest">Traffic</span>
          </div>
          <div className="text-xl font-black text-orange-600">STEADY</div>
        </div>
      </div>
    </section>
  );
}

import { Pizza, Sparkles, Zap, RefreshCw } from 'lucide-react';
import { CartItem } from '../types';

interface Props {
  lastOrder: CartItem[] | null;
  isSyncingMenu: boolean;
  onStart: () => void;
  onReorder: () => void;
  onSync: () => void;
}

const APP_VERSION = 'v1.4.2-stable';

export function SplashScreen({ lastOrder, isSyncingMenu, onStart, onReorder, onSync }: Props) {
  return (
    <div className="min-h-screen bg-slate-900 flex items-center justify-center p-4 text-white">
      <div className="max-w-md w-full text-center space-y-8 bg-slate-800 p-10 rounded-3xl shadow-2xl border border-slate-700 relative overflow-hidden">
        <div className="flex justify-center">
          <div className="p-4 bg-orange-500 rounded-2xl shadow-lg shadow-orange-500/20">
            <Pizza size={64} className="text-white" />
          </div>
        </div>
        <div className="space-y-4">
          <h1 className="text-4xl font-black tracking-tight uppercase text-orange-500">A Slice Of Napoli</h1>
          <p className="text-slate-400 text-lg">Artisan pizzas, delivered with AI-powered speed.</p>
        </div>

        <div className="space-y-3">
          <button
            onClick={onStart}
            className="w-full py-4 px-8 bg-orange-600 hover:bg-orange-500 transition-all rounded-2xl font-bold text-xl flex items-center justify-center gap-3 shadow-xl shadow-orange-900/20"
          >
            <Sparkles />
            Start Ordering
          </button>

          {lastOrder && (
            <button
              onClick={onReorder}
              className="w-full py-4 px-8 bg-slate-700 hover:bg-slate-600 transition-all rounded-2xl font-bold text-sm flex items-center justify-center gap-3 uppercase tracking-widest text-orange-400 border border-slate-600"
            >
              <Zap size={18} />
              Quick Re-order (${lastOrder.reduce((acc, cur) => acc + cur.price * cur.quantity, 0).toFixed(2)})
            </button>
          )}
        </div>

        <div className="pt-4 flex flex-col items-center gap-2">
          <button
            onClick={onSync}
            disabled={isSyncingMenu}
            className="text-xs text-slate-500 flex items-center gap-2 hover:text-slate-300 transition-colors"
          >
            <RefreshCw size={12} className={isSyncingMenu ? 'animate-spin' : ''} />
            {isSyncingMenu ? 'Syncing Menu...' : 'Check Menu Update'}
          </button>
          <span className="text-[10px] font-mono text-slate-700 uppercase tracking-widest">{APP_VERSION}</span>
        </div>
      </div>
    </div>
  );
}

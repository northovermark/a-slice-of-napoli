import { Pizza } from 'lucide-react';

interface Props {
  onAgree: () => void;
}

export function ConsentGate({ onAgree }: Props) {
  const handleDecline = () => {
    window.close();
    document.body.innerHTML =
      '<div style="display:flex;height:100vh;align-items:center;justify-content:center;background:#020617;color:#94a3b8;font-family:sans-serif;font-size:14px;">You may now close this tab.</div>';
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950 px-4">
      <div className="bg-slate-900 border border-slate-700 rounded-[32px] max-w-lg w-full p-8 space-y-6 shadow-2xl">
        <div className="flex items-center gap-3">
          <Pizza className="text-orange-500 shrink-0" size={28} />
          <h2 className="text-xl font-black uppercase tracking-tighter text-white">A Slice of Napoli</h2>
        </div>
        <div className="space-y-3">
          <h3 className="text-base font-bold text-white">Before you continue</h3>
          <p className="text-sm text-slate-400 leading-relaxed">
            We use ElevenLabs Agents to help power our virtual customer service agents. By clicking{' '}
            <span className="text-white font-semibold">&ldquo;Agree&rdquo;</span> and each time you
            interact with this AI agent, you consent to us, ElevenLabs, and each of our service
            providers (including third-party LLM providers) recording, viewing, storing, and sharing
            your communications to provide the service, improve our products and services, train
            machine learning models, and comply with applicable law.
          </p>
        </div>
        <div className="flex flex-col sm:flex-row gap-3">
          <button
            onClick={onAgree}
            className="flex-1 py-4 bg-orange-600 hover:bg-orange-500 rounded-2xl font-black uppercase tracking-widest text-sm text-white transition-all shadow-lg shadow-orange-900/30"
          >
            Agree
          </button>
          <button
            onClick={handleDecline}
            className="flex-1 py-4 bg-slate-800 hover:bg-slate-700 rounded-2xl font-black uppercase tracking-widest text-sm text-slate-300 transition-all border border-slate-700"
          >
            Do Not Agree
          </button>
        </div>
      </div>
    </div>
  );
}

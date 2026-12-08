import { Mic, MicOff } from 'lucide-react';

interface Props {
  voiceTranscript: string;
  isMuted: boolean;
  onStop: () => void;
}

export function VoiceOverlay({ voiceTranscript, isMuted, onStop }: Props) {
  return (
    <div className="fixed inset-0 z-[60] bg-slate-950/98 backdrop-blur-2xl flex flex-col items-center justify-center p-6 text-center space-y-20">
      <div className="relative">
        <div className="absolute inset-0 bg-orange-600 rounded-full blur-3xl opacity-20 animate-pulse" />
        <div className="relative p-14 bg-orange-600 rounded-full shadow-[0_0_80px_rgba(234,88,12,0.4)] ring-[16px] ring-orange-900/40">
          {isMuted ? <MicOff size={72} /> : <Mic size={72} className="animate-bounce-short" />}
        </div>
      </div>
      <div className="space-y-6 w-full max-w-xl">
        <h2 className="text-6xl font-black italic tracking-tighter uppercase text-white animate-pulse">
          Listening
        </h2>
        <div className="p-10 bg-slate-900/80 border border-slate-800 rounded-[40px] shadow-2xl min-h-[200px] flex items-center justify-center">
          <p className="text-3xl text-slate-300 italic font-medium leading-tight">
            &ldquo;{voiceTranscript || 'How can I help you today?'}&rdquo;
          </p>
        </div>
      </div>
      <button
        onClick={onStop}
        className="px-14 py-6 bg-red-600/10 text-red-500 rounded-full font-black uppercase tracking-[0.2em] text-sm border border-red-500/20 hover:bg-red-600/20 transition-all"
      >
        End Session
      </button>
    </div>
  );
}

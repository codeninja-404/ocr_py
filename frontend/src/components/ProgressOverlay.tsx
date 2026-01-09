"use client";

import { RefreshCw } from "lucide-react";

interface ProgressOverlayProps {
  processing: boolean;
  progress: {
    current: number;
    total: number;
    status: string;
    percent: number;
  };
}

export default function ProgressOverlay({ processing, progress }: ProgressOverlayProps) {
  if (!processing) return null;

  return (
    <div className="glass p-6 rounded-2xl border border-blue-500/30 animate-in fade-in slide-in-from-top-4 duration-500 shadow-[0_0_30px_rgba(59,130,246,0.1)] mb-8">
      <div className="flex justify-between items-end mb-4">
        <div>
          <h4 className="text-lg font-bold flex items-center gap-3 text-blue-400">
            <RefreshCw size={20} className="animate-spin" />
            Scanning in Progress...
          </h4>
          <p className="text-sm text-slate-400 mt-1">Processing form {progress.current} of {progress.total}</p>
        </div>
        <span className="text-3xl font-black text-blue-500 tabular-nums">{progress.percent}%</span>
      </div>
      <div className="w-full h-4 bg-slate-900 rounded-full overflow-hidden border border-slate-800 p-1">
        <div 
          className="h-full bg-gradient-to-r from-blue-600 to-teal-400 rounded-full transition-all duration-1000 ease-out shadow-[0_0_15px_rgba(59,130,246,0.5)]"
          style={{ width: `${progress.percent}%` }}
        />
      </div>
    </div>
  );
}

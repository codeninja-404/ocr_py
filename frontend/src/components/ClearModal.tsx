"use client";

import { TriangleAlert } from "lucide-react";

interface ClearModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
}

export default function ClearModal({ isOpen, onClose, onConfirm }: ClearModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/90 backdrop-blur-xl animate-in fade-in duration-300">
      <div className="w-full max-w-md glass rounded-3xl overflow-hidden border border-red-500/30 shadow-[0_0_100px_rgba(239,68,68,0.2)] animate-in slide-in-from-bottom-8 duration-500">
        <div className="p-8 text-center space-y-6">
            <div className="w-20 h-20 bg-red-500/10 border border-red-500/20 rounded-full flex items-center justify-center mx-auto mb-2">
                <TriangleAlert size={40} className="text-red-500 animate-pulse" />
            </div>
            <div className="space-y-2">
                <h3 className="text-2xl font-black text-white">Reset Entire System?</h3>
                <p className="text-slate-400 text-sm leading-relaxed">
                    This action is <span className="text-red-400 font-bold uppercase tracking-tighter underline">permanent</span>. You will lose all extracted student records, photos, and original uploaded forms.
                </p>
            </div>
            
            <div className="pt-4 space-y-3">
                <button 
                    onClick={onConfirm}
                    className="w-full py-4 bg-red-600 hover:bg-red-500 text-white rounded-2xl font-black text-sm transition-all shadow-xl shadow-red-600/20 uppercase tracking-widest border border-red-400/20"
                >
                    Yes, Delete Everything
                </button>
                <button 
                     onClick={onClose}
                    className="w-full py-4 glass text-slate-400 hover:text-white rounded-2xl text-sm font-bold transition-all border border-white/5"
                >
                    Wait, Go Back
                </button>
            </div>
        </div>
      </div>
    </div>
  );
}

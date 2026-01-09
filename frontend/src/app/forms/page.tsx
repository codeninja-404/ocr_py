"use client";

import { useDashboard } from "@/components/DashboardContext";
import {
    RefreshCw,
    Search,
    Trash2
} from "lucide-react";
import { useState } from "react";

const API_BASE = "http://localhost:8000";

export default function FormsPage() {
  const [localSearch, setLocalSearch] = useState("");
  const [scanningFile, setScanningFile] = useState<string | null>(null);
  const { forms, handleDeleteForm, handleScanSingle, data } = useDashboard();

  const filteredForms = forms.filter(f => f.toLowerCase().includes(localSearch.toLowerCase()));

  // Check if a file has already been scanned
  const isScanned = (filename: string) => data.some(d => d.filename === filename);

  const onScanClick = async (filename: string) => {
    setScanningFile(filename);
    await handleScanSingle(filename);
    setScanningFile(null);
  };

  return (
    <>
      <div className="p-6 border-b border-blue-500/10 flex flex-col md:flex-row justify-between items-center bg-slate-900/30 gap-4">
        <div className="relative max-w-md w-full">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
          <input 
            type="text" 
            placeholder="Search original forms..." 
            className="w-full pl-10 pr-4 py-2.5 bg-slate-950/50 rounded-xl border border-slate-800 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none transition-all text-sm text-slate-200"
            value={localSearch}
            onChange={(e) => setLocalSearch(e.target.value)}
          />
        </div>
        <div className="text-[10px] text-slate-500 uppercase tracking-widest font-black whitespace-nowrap">
            {filteredForms.length} Forms
        </div>
      </div>

      <div className="p-0 min-h-[500px] bg-slate-950/20">
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-6 p-8">
          {filteredForms.map((fname, i) => {
            const scanned = isScanned(fname);
            const isScanning = scanningFile === fname;
            return (
              <div key={i} className="group relative glass rounded-2xl overflow-hidden glow-hover transition-all border border-slate-800 bg-slate-900/20">
                <div className="aspect-[3/4] bg-slate-950 relative">
                  <img src={`${API_BASE}/forms_static/${fname}`} alt={fname} className="w-full h-full object-cover opacity-60 group-hover:opacity-100 transition-all group-hover:scale-105" />
                  
                  {/* Status badge */}
                  {scanned && (
                    <div className="absolute top-2 right-2 px-2 py-1 bg-green-600/80 text-white text-[9px] font-bold rounded-full uppercase tracking-wider">
                      Scanned
                    </div>
                  )}
                  
                  <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/20 to-transparent flex flex-col justify-end p-4">
                    <p className="text-[11px] text-slate-300 truncate font-mono mb-3 uppercase tracking-tighter bg-black/40 p-1.5 rounded border border-white/10 backdrop-blur-sm">{fname}</p>
                    
                    <div className="flex gap-2">
                      <button 
                        onClick={() => onScanClick(fname)}
                        disabled={isScanning}
                        className={`flex-1 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 border ${
                          isScanning
                            ? 'bg-blue-600/20 text-blue-400 border-blue-500/30 cursor-wait'
                            : scanned
                              ? 'bg-orange-600/10 hover:bg-orange-600 text-orange-500 hover:text-white border-orange-500/30'
                              : 'bg-blue-600/10 hover:bg-blue-600 text-blue-500 hover:text-white border-blue-500/30'
                        }`}
                      >
                        <RefreshCw size={14} className={isScanning ? 'animate-spin' : ''} />
                        {isScanning ? 'Scanning...' : scanned ? 'Rescan' : 'Scan'}
                      </button>
                      
                      <button 
                        onClick={() => handleDeleteForm(fname)}
                        className="px-3 py-2.5 bg-red-600/10 hover:bg-red-600 text-red-500 hover:text-white rounded-xl text-xs font-bold transition-all flex items-center justify-center border border-red-500/30"
                        title="Delete Upload"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
          {filteredForms.length === 0 && (
            <div className="col-span-full py-32 text-center text-slate-600 font-medium italic">No original forms found</div>
          )}
        </div>
      </div>
    </>
  );
}

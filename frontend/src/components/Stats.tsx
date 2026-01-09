"use client";

import { FileBox, RefreshCw, Trash2, Upload, Users } from "lucide-react";

interface StatsProps {
  studentCount: number;
  formsCount: number;
  uploadStatus: string | null;
  processing: boolean;
  onUploadClick: () => void;
  onClearClick: () => void;
}

export default function Stats({ 
  studentCount, 
  formsCount, 
  uploadStatus, 
  processing, 
  onUploadClick, 
  onClearClick 
}: StatsProps) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
      <div className="glass p-6 rounded-2xl space-y-2 border-l-4 border-blue-500 group hover:border-blue-400 transition-all">
        <div className="flex justify-between items-start">
          <Users className="text-blue-400 group-hover:scale-110 transition-transform" />
          <span className="text-[10px] uppercase font-bold bg-blue-500/20 text-blue-400 px-2.5 py-1 rounded-full border border-blue-500/20">Extracted</span>
        </div>
        <h3 className="text-4xl font-black tabular-nums">{studentCount}</h3>
        <p className="text-slate-500 text-sm font-medium">Students in Database</p>
      </div>

      <div className="glass p-6 rounded-2xl space-y-2 border-l-4 border-teal-500 group hover:border-teal-400 transition-all">
        <div className="flex justify-between items-start">
          <FileBox className="text-teal-400 group-hover:scale-110 transition-transform" />
          <span className="text-[10px] uppercase font-bold bg-teal-500/20 text-teal-400 px-2.5 py-1 rounded-full border border-teal-500/20">Warehouse</span>
        </div>
        <h3 className="text-4xl font-black tabular-nums">{formsCount}</h3>
        <p className="text-slate-500 text-sm font-medium">Total Original Forms</p>
      </div>

      <div className="flex flex-col gap-3">
        <div 
          className="relative group overflow-hidden glass p-6 rounded-2xl border-l-4 border-purple-500 cursor-pointer glow-hover transition-all bg-purple-500/5 hover:bg-purple-500/10 h-full flex flex-col justify-center"
          onClick={onUploadClick}
        >
          <div className="flex justify-between items-start">
            <Upload className="text-purple-400 group-hover:animate-bounce" />
            {processing && <RefreshCw size={14} className="animate-spin text-purple-400" />}
          </div>
          <h3 className="text-xl font-bold text-slate-200 mt-2">
            {uploadStatus || "Add New Forms"}
          </h3>
          <p className="text-slate-500 text-sm font-medium">Upload & Start Scanning</p>
        </div>
        
        <button 
          onClick={onClearClick}
          className="w-full py-2.5 bg-red-500/10 hover:bg-red-500 text-red-500 hover:text-white rounded-xl transition-all flex items-center justify-center gap-2 text-xs font-bold border border-red-500/20 shadow-lg shadow-red-500/5 group"
        >
          <Trash2 size={14} className="group-hover:animate-pulse" /> Clear System
        </button>
      </div>
    </div>
  );
}

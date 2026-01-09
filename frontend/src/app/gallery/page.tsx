"use client";

import { useDashboard } from "@/components/DashboardContext";
import {
    Search,
    Trash2
} from "lucide-react";
import { useState } from "react";

const API_BASE = "http://localhost:8000";

export default function GalleryPage() {
  const [localSearch, setLocalSearch] = useState("");
  const { data: allData, handleDeleteStudent, setEditingStudent } = useDashboard();

  const filteredData = allData.filter((item) =>
    Object.values(item).some((val) =>
      String(val).toLowerCase().includes(localSearch.toLowerCase())
    )
  );

  return (
    <>
      <div className="p-6 border-b border-blue-500/10 flex flex-col md:flex-row justify-between items-center bg-slate-900/30 gap-4">
        <div className="relative max-w-md w-full">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
          <input 
            type="text" 
            placeholder="Search photos..." 
            className="w-full pl-10 pr-4 py-2.5 bg-slate-950/50 rounded-xl border border-slate-800 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none transition-all text-sm text-slate-200"
            value={localSearch}
            onChange={(e) => setLocalSearch(e.target.value)}
          />
        </div>
        <div className="text-[10px] text-slate-500 uppercase tracking-widest font-black whitespace-nowrap">
            {filteredData.length} Photos
        </div>
      </div>

      <div className="p-0 min-h-[500px] bg-slate-950/20">
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-6 p-8">
          {filteredData.map((row, i) => (
            <div key={i} className="group relative glass rounded-2xl overflow-hidden glow-hover transition-all border border-slate-800">
              <div className="aspect-square bg-slate-900 border-b border-slate-800 relative">
                <img src={`${API_BASE}/${row.photo_path}`} alt={row.student_name} className="w-full h-full object-cover transition-transform group-hover:scale-110" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity p-4 flex flex-col justify-end">
                   <div className="flex gap-2">
                    <button 
                      onClick={() => setEditingStudent(row)}
                      className="flex-1 py-1.5 bg-blue-600 text-white rounded-lg text-[10px] font-bold shadow-lg"
                    >
                      Edit
                    </button>
                    <button 
                      onClick={() => handleDeleteStudent(row.filename)}
                      className="p-1.5 bg-red-600 text-white rounded-lg"
                    >
                      <Trash2 size={12} />
                    </button>
                   </div>
                </div>
              </div>
              <div className="p-3 text-center bg-slate-950/40">
                <h4 className="text-[11px] font-bold text-slate-100 truncate leading-tight uppercase tracking-wide">{row.student_name}</h4>
                <p className="text-[10px] text-blue-500 mt-1 font-mono font-bold">{row.student_id_roll}</p>
              </div>
            </div>
          ))}
          {filteredData.length === 0 && (
            <div className="col-span-full py-32 text-center text-slate-600 font-medium italic">No photos to display</div>
          )}
        </div>
      </div>
    </>
  );
}

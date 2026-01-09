"use client";

import { useDashboard } from "@/components/DashboardContext";
import {
  Download,
  Edit3,
  ImageIcon,
  Search,
  Trash2,
  Users
} from "lucide-react";
import { useState } from "react";

const API_BASE = "http://localhost:8000";

export default function TablePage() {
  const { data, loading, searchTerm, setSearchTerm, handleDeleteStudent, setEditingStudent } = useDashboard() as any;
  // Note: I'll need to add searchTerm to the context or keep it local. 
  // Local is better for page-specific filtering.
  const [localSearch, setLocalSearch] = useState("");
  const { data: allData } = useDashboard();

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
            placeholder="Search by name, ID, department..." 
            className="w-full pl-10 pr-4 py-2.5 bg-slate-950/50 rounded-xl border border-slate-800 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none transition-all text-sm text-slate-200"
            value={localSearch}
            onChange={(e) => setLocalSearch(e.target.value)}
          />
        </div>
        <div className="flex items-center gap-4">
          <div className="flex gap-2">
            <a href={`${API_BASE}/api/download/xlsx`} className="py-2 px-4 glass rounded-xl text-xs font-bold hover:bg-blue-600 hover:text-white transition-all flex items-center gap-2 border border-slate-800 shadow-lg">
              <Download size={14} /> XLSX
            </a>
            <a href={`${API_BASE}/api/download/csv`} className="py-2 px-4 glass rounded-xl text-xs font-bold hover:bg-blue-600 hover:text-white transition-all flex items-center gap-2 border border-slate-800 shadow-lg">
              <Download size={14} /> CSV
            </a>
          </div>
          <div className="w-px h-6 bg-slate-800 mx-2" />
          <div className="text-[10px] text-slate-500 uppercase tracking-widest font-black whitespace-nowrap">
            {filteredData.length} Records
          </div>
        </div>
      </div>

      <div className="p-0 min-h-[500px] bg-slate-950/20">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm whitespace-nowrap">
            <thead>
              <tr className="bg-slate-950/40 text-slate-400 border-b border-slate-800">
                <th className="px-6 py-5 font-bold uppercase tracking-wider text-[10px]">Photo</th>
                <th className="px-6 py-5 font-bold uppercase tracking-wider text-[10px]">Name</th>
                <th className="px-6 py-5 font-bold uppercase tracking-wider text-[10px]">ID / Roll</th>
                <th className="px-6 py-5 font-bold uppercase tracking-wider text-[10px]">Department</th>
                <th className="px-6 py-5 font-bold uppercase tracking-wider text-[10px]">Phone/Contact</th>
                <th className="px-6 py-5 font-bold uppercase tracking-wider text-[10px]">Blood</th>
                <th className="px-6 py-5 font-bold uppercase tracking-wider text-right text-[10px]">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/50">
              {filteredData.map((row, i) => (
                <tr key={i} className="hover:bg-blue-500/[0.03] transition-colors group">
                  <td className="px-6 py-4">
                    <div className="w-14 h-14 rounded-xl bg-slate-900 border border-slate-800 overflow-hidden shadow-inner group-hover:border-blue-500/30 transition-all">
                      {row.photo_path ? (
                        <img src={`${API_BASE}/${row.photo_path}`} alt="" className="w-full h-full object-cover transition-transform group-hover:scale-110" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-slate-700 bg-slate-900"><ImageIcon size={20} /></div>
                      )}
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="font-bold text-slate-200 text-base">{row.student_name}</div>
                    <div className="text-[10px] text-slate-500 font-mono mt-0.5">{row.filename}</div>
                  </td>
                  <td className="px-6 py-4">
                    <span className="bg-blue-500/10 px-2.5 py-1.5 rounded-lg border border-blue-500/20 text-xs text-blue-300 font-mono tracking-tighter">#{row.student_id_roll}</span>
                  </td>
                  <td className="px-6 py-4">
                    <span className="px-2.5 py-1 rounded-full bg-teal-500/10 text-teal-400 text-[11px] font-bold border border-teal-500/20 uppercase">
                      {row.department}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-slate-400 font-medium">{row.email_phone}</td>
                  <td className="px-6 py-4">
                    <span className="w-10 h-10 flex items-center justify-center rounded-xl bg-pink-500/10 text-pink-500 font-black border border-pink-500/20">
                        {row.blood_group}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex gap-2 justify-end opacity-0 group-hover:opacity-100 transition-all">
                      <button 
                        onClick={() => setEditingStudent(row)}
                        className="p-2.5 bg-slate-900 border border-slate-800 hover:bg-blue-500/10 text-slate-400 hover:text-blue-400 rounded-xl transition-all"
                        title="Edit Record"
                      >
                        <Edit3 size={18} />
                      </button>
                      <button 
                        onClick={() => handleDeleteStudent(row.filename)}
                        className="p-2.5 bg-slate-900 border border-slate-800 hover:bg-red-500/10 text-slate-400 hover:text-red-500 rounded-xl transition-all"
                        title="Delete Record"
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {filteredData.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-6 py-32 text-center">
                    <div className="flex flex-col items-center gap-4 text-slate-600">
                        <Users size={64} className="opacity-20" />
                        <p className="italic font-medium">No student records found</p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}

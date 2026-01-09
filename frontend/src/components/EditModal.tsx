"use client";

import { Edit3, Save, X } from "lucide-react";

interface StudentData {
  filename: string;
  student_name: string;
  student_id_roll: string;
  department: string;
  email_phone: string;
  blood_group: string;
  photo_path: string;
}

interface EditModalProps {
  student: StudentData | null;
  onClose: () => void;
  onSave: (e: React.FormEvent) => void;
  onChange: (student: StudentData) => void;
}

export default function EditModal({ student, onClose, onSave, onChange }: EditModalProps) {
  if (!student) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-300">
      <div className="w-full max-w-lg glass rounded-3xl overflow-hidden border border-blue-500/20 shadow-[0_0_50px_rgba(59,130,246,0.2)] animate-in zoom-in-95 duration-300">
        <div className="p-6 border-b border-white/5 flex justify-between items-center bg-blue-600/10">
          <h3 className="text-xl font-bold text-white flex items-center gap-3">
            <Edit3 className="text-blue-400" />
            Edit Student Record
          </h3>
          <button 
            onClick={onClose}
            className="p-2 hover:bg-white/10 rounded-full transition-all text-slate-400 hover:text-white"
          >
            <X size={20} />
          </button>
        </div>
        
        <form onSubmit={onSave} className="p-6 space-y-5">
          <div className="grid grid-cols-2 gap-4">
            <div className="col-span-2 space-y-1.5">
              <label className="text-xs font-bold text-slate-500 uppercase tracking-widest pl-1">Full Name</label>
              <input 
                type="text"
                value={student.student_name}
                onChange={(e) => onChange({...student, student_name: e.target.value})}
                className="w-full bg-slate-900/50 border border-slate-800 rounded-xl px-4 py-2.5 text-slate-200 focus:border-blue-500 outline-none transition-all"
              />
            </div>
            
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-500 uppercase tracking-widest pl-1">ID / Roll</label>
              <input 
                type="text"
                value={student.student_id_roll}
                onChange={(e) => onChange({...student, student_id_roll: e.target.value})}
                className="w-full bg-slate-900/50 border border-slate-800 rounded-xl px-4 py-2.5 text-slate-200 focus:border-blue-500 outline-none transition-all"
              />
            </div>
            
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-500 uppercase tracking-widest pl-1">Department</label>
              <input 
                type="text"
                value={student.department}
                onChange={(e) => onChange({...student, department: e.target.value})}
                className="w-full bg-slate-900/50 border border-slate-800 rounded-xl px-4 py-2.5 text-slate-200 focus:border-blue-500 outline-none transition-all"
              />
            </div>
            
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-500 uppercase tracking-widest pl-1">Blood Group</label>
              <select 
                value={student.blood_group}
                onChange={(e) => onChange({...student, blood_group: e.target.value})}
                className="w-full bg-slate-900/50 border border-slate-800 rounded-xl px-4 py-2.5 text-slate-200 focus:border-blue-500 outline-none transition-all appearance-none"
              >
                  {["A+", "A-", "B+", "B-", "O+", "O-", "AB+", "AB-", "N/A"].map(bg => (
                      <option key={bg} value={bg}>{bg}</option>
                  ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-500 uppercase tracking-widest pl-1">Phone</label>
              <input 
                type="text"
                value={student.email_phone}
                onChange={(e) => onChange({...student, email_phone: e.target.value})}
                className="w-full bg-slate-900/50 border border-slate-800 rounded-xl px-4 py-2.5 text-slate-200 focus:border-blue-500 outline-none transition-all"
              />
            </div>
          </div>

          <div className="pt-4 flex gap-3">
            <button 
              type="button"
              onClick={onClose}
              className="flex-1 py-3 glass rounded-2xl text-sm font-bold text-slate-400 hover:bg-white/5 transition-all"
            >
              Cancel
            </button>
            <button 
              type="submit"
              className="flex-1 py-3 bg-blue-600 hover:bg-blue-500 text-white rounded-2xl text-sm font-bold shadow-xl shadow-blue-500/20 transition-all flex items-center justify-center gap-2"
            >
              <Save size={18} /> Save Changes
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

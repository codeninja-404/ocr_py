"use client";

import { FileBox, Image as ImageIcon, LayoutDashboard, MessageSquare, RefreshCw, RotateCcw, Settings, Table } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { useDashboard } from "./DashboardContext";

export default function Navbar() {
  const pathname = usePathname();
  const { setIsSettingsModalOpen, handleRescan, processing } = useDashboard();
  const [showRescanMenu, setShowRescanMenu] = useState(false);

  const tabs = [
    { name: "Table View", path: "/", icon: Table },
    { name: "Photo Gallery", path: "/gallery", icon: ImageIcon },
    { name: "Original Forms", path: "/forms", icon: FileBox },
    { name: "AI Chat", path: "/chat", icon: MessageSquare },
  ];

  return (
    <header className="flex flex-col lg:flex-row justify-between items-start lg:items-end border-b border-blue-500/20 pb-6 gap-6">
      <div>
        <h1 className="text-4xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-teal-400 flex items-center gap-3 font-urbanist">
          <LayoutDashboard size={32} className="text-blue-500" />
          Student OCR
        </h1>
        <p className="text-slate-400 mt-2 font-inter">AI-Powered handwriting and form recognition</p>
      </div>

      <div className="flex flex-wrap items-center gap-4">
        <div className="flex gap-2 bg-slate-900/50 p-1.5 rounded-2xl glass border-slate-700">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = pathname === tab.path;
            return (
              <Link
                key={tab.path}
                href={tab.path}
                className={`px-4 py-2 rounded-xl transition-all flex items-center gap-2 text-sm font-medium ${
                  isActive 
                    ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/20' 
                    : 'text-slate-400 hover:bg-slate-800 hover:text-white'
                }`}
              >
                <Icon size={18} /> {tab.name}
              </Link>
            );
          })}
        </div>

        {/* Rescan Button with Dropdown */}
        <div className="relative">
          <button
            onClick={() => setShowRescanMenu(!showRescanMenu)}
            disabled={processing}
            className={`p-3 rounded-2xl transition-all border glass group flex items-center gap-2 ${
              processing 
                ? 'bg-slate-800/40 text-slate-600 border-slate-800 cursor-not-allowed'
                : 'bg-teal-600/20 hover:bg-teal-600/40 text-teal-400 hover:text-teal-300 border-teal-500/30'
            }`}
            title="Scan Options"
          >
            <RefreshCw size={22} className={processing ? 'animate-spin' : ''} />
          </button>
          
          {showRescanMenu && !processing && (
            <div className="absolute right-0 mt-2 w-56 bg-slate-900 border border-slate-700 rounded-xl shadow-2xl z-50 overflow-hidden">
              <button
                onClick={() => { handleRescan(false); setShowRescanMenu(false); }}
                className="w-full px-4 py-3 text-left text-sm text-slate-300 hover:bg-slate-800 flex items-center gap-3 transition-colors"
              >
                <RefreshCw size={16} className="text-blue-400" />
                <div>
                  <div className="font-medium">Scan New Files</div>
                  <div className="text-xs text-slate-500">Process unscanned files only</div>
                </div>
              </button>
              <button
                onClick={() => { handleRescan(true); setShowRescanMenu(false); }}
                className="w-full px-4 py-3 text-left text-sm text-slate-300 hover:bg-slate-800 flex items-center gap-3 transition-colors border-t border-slate-700"
              >
                <RotateCcw size={16} className="text-orange-400" />
                <div>
                  <div className="font-medium">Force Rescan All</div>
                  <div className="text-xs text-slate-500">Clear data & rescan everything</div>
                </div>
              </button>
            </div>
          )}
        </div>

        <button
          onClick={() => setIsSettingsModalOpen(true)}
          className="p-3 bg-slate-800/80 hover:bg-slate-700 text-slate-300 hover:text-white rounded-2xl transition-all border border-slate-700 glass group"
          title="AI Settings"
        >
          <Settings size={22} className="group-hover:rotate-90 transition-transform duration-500" />
        </button>
      </div>
    </header>
  );
}

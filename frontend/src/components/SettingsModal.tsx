"use client";

import { ChevronRight, Cpu, RefreshCw, Save, Search, Shield, X } from "lucide-react";
import React, { useEffect, useState } from "react";
import { toast } from "sonner";
import { SettingsData, useDashboard } from "./DashboardContext";

interface Model {
  id: string;
  name: string;
}

export default function SettingsModal() {
  const { isSettingsModalOpen, setIsSettingsModalOpen, settings, handleUpdateSettings } = useDashboard();
  const [formData, setFormData] = useState<SettingsData | null>(null);
  const [models, setModels] = useState<Model[]>([]);
  const [loadingModels, setLoadingModels] = useState(false);
  const [isModelSelectorOpen, setIsModelSelectorOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    if (settings) {
      setFormData(settings);
    }
  }, [settings, isSettingsModalOpen]);

  const fetchModels = async () => {
    if (!formData?.api_key) {
      toast.error("Please enter an API key first");
      return;
    }
    setLoadingModels(true);
    try {
      const res = await fetch("http://localhost:8000/api/models");
      const data = await res.json();
      if (data.error) {
        toast.error(data.error);
      } else {
        setModels(data);
        toast.success(`Fetched ${data.length} models`);
        setIsModelSelectorOpen(true);
      }
    } catch (err) {
      toast.error("Failed to fetch models");
    } finally {
      setLoadingModels(false);
    }
  };

  if (!isSettingsModalOpen || !formData) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (formData) {
      handleUpdateSettings(formData);
    }
  };

  const filteredModels = models.filter(m => 
    m.id.toLowerCase().includes(searchQuery.toLowerCase()) || 
    m.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
        <div className="bg-[#1a1c20] border border-white/10 rounded-2xl w-full max-w-md overflow-hidden shadow-2xl animate-in zoom-in-95 duration-200">
          <div className="p-6 border-b border-white/5 flex items-center justify-between bg-white/[0.02]">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-purple-500/20 rounded-lg">
                <Shield className="w-5 h-5 text-purple-400" />
              </div>
              <div>
                <h2 className="text-xl font-semibold text-white">AI Configuration</h2>
                <p className="text-xs text-gray-400">Powered by OpenRouter</p>
              </div>
            </div>
            <button
              onClick={() => setIsSettingsModalOpen(false)}
              className="p-2 hover:bg-white/5 rounded-full transition-colors"
            >
              <X className="w-5 h-5 text-gray-400" />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="p-6 space-y-6">
            <div className="space-y-4">
              <div className="p-4 bg-blue-500/10 border border-blue-500/20 rounded-xl space-y-2 text-blue-400">
                  <div className="flex items-center gap-2">
                      <Cpu className="w-4 h-4" />
                      <span className="text-xs font-semibold uppercase tracking-wider">OpenRouter Engine</span>
                  </div>
                  <p className="text-xs text-gray-400 leading-relaxed">
                      Paste your API key and click the refresh icon to see available models.
                  </p>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="text-xs font-medium text-gray-400 mb-1.5 block uppercase tracking-wider">OpenRouter API Key</label>
                  <div className="relative">
                      <input
                          type="password"
                          value={formData.api_key}
                          onChange={(e) => setFormData({ ...formData, api_key: e.target.value })}
                          className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-2.5 text-white placeholder:text-gray-600 focus:outline-none focus:ring-2 focus:ring-purple-500/40 transition-all font-mono text-sm pr-12"
                          placeholder="sk-or-v1-..."
                      />
                      <button
                          type="button"
                          onClick={fetchModels}
                          disabled={loadingModels}
                          className="absolute right-2 top-1.5 p-2 hover:bg-white/5 rounded-lg text-gray-400 hover:text-white transition-colors disabled:opacity-50"
                      >
                          <RefreshCw className={`w-4 h-4 ${loadingModels ? 'animate-spin' : ''}`} />
                      </button>
                  </div>
                </div>

                <div>
                  <label className="text-xs font-medium text-gray-400 mb-1.5 block uppercase tracking-wider">Active Model</label>
                  <button 
                      type="button"
                      className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-2.5 text-white flex items-center justify-between hover:border-white/20 transition-all group"
                      onClick={() => models.length > 0 ? setIsModelSelectorOpen(true) : fetchModels()}
                  >
                      <div className="flex flex-col items-start truncate mr-2">
                          <span className="text-sm font-medium">{formData.model || "Select a model..."}</span>
                          <span className="text-[10px] text-gray-500">Click to change model</span>
                      </div>
                      <ChevronRight className="w-4 h-4 text-gray-500 group-hover:text-purple-400 transition-colors" />
                  </button>
                  
                  <p className="text-[10px] text-gray-500 mt-1.5">
                      Recommended: <code>google/gemini-2.0-flash-001</code> for OCR.
                  </p>
                </div>
              </div>
            </div>

            <div className="flex gap-3 pt-2">
              <button
                type="button"
                onClick={() => setIsSettingsModalOpen(false)}
                className="flex-1 px-4 py-2.5 rounded-xl border border-white/10 text-gray-400 font-medium hover:bg-white/5 transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-purple-600 text-white font-medium hover:bg-purple-500 transition-colors shadow-lg shadow-purple-600/20"
              >
                <Save className="w-4 h-4" />
                Save Config
              </button>
            </div>
          </form>
        </div>
      </div>

      {/* Model Selection Modal */}
      {isModelSelectorOpen && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200">
            <div className="bg-[#1a1c20] border border-white/10 rounded-2xl w-full max-w-md overflow-hidden shadow-2xl animate-in zoom-in-95 duration-200 h-[80vh] flex flex-col">
                <div className="p-6 border-b border-white/5 flex items-center justify-between bg-white/[0.02]">
                    <div className="flex items-center gap-3">
                        <div className="p-2 bg-blue-500/20 rounded-lg">
                            <RefreshCw className="w-5 h-5 text-blue-400" />
                        </div>
                        <div>
                            <h2 className="text-xl font-semibold text-white">Select AI Model</h2>
                            <p className="text-xs text-gray-400">{models.length} available models</p>
                        </div>
                    </div>
                    <button
                        onClick={() => setIsModelSelectorOpen(false)}
                        className="p-2 hover:bg-white/5 rounded-full transition-colors"
                    >
                        <X className="w-5 h-5 text-gray-400" />
                    </button>
                </div>

                <div className="p-4 bg-white/[0.02] border-b border-white/5">
                    <div className="relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                        <input 
                            type="text"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            placeholder="Search models (e.g. deepseek, gemini)..."
                            className="w-full bg-black/40 border border-white/10 rounded-xl pl-10 pr-4 py-2.5 text-white placeholder:text-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-500/40 transition-all text-sm"
                            autoFocus
                        />
                    </div>
                </div>

                <div className="flex-1 overflow-y-auto p-2 scrollbar-thin scrollbar-thumb-white/10">
                    <div className="grid gap-1">
                        {filteredModels.length > 0 ? (
                            filteredModels.map(model => (
                                <button 
                                    key={model.id}
                                    onClick={() => {
                                        if (formData) {
                                            setFormData({ ...formData, model: model.id });
                                        }
                                        setIsModelSelectorOpen(false);
                                    }}
                                    className={`w-full text-left px-4 py-3 rounded-xl transition-all flex flex-col gap-0.5 hover:bg-white/5 ${formData?.model === model.id ? 'bg-purple-600/10 border border-purple-500/20' : 'border border-transparent'}`}
                                >
                                    <span className={`text-sm font-medium ${formData?.model === model.id ? 'text-purple-400' : 'text-gray-200'}`}>
                                        {model.name}
                                    </span>
                                    <span className="text-[10px] text-gray-500 font-mono truncate">{model.id}</span>
                                </button>
                            ))
                        ) : (
                            <div className="py-20 text-center flex flex-col items-center gap-3 opacity-40">
                                <Search size={48} className="text-gray-600" />
                                <p className="text-sm text-gray-400">No models found for "{searchQuery}"</p>
                            </div>
                        )}
                    </div>
                </div>
                
                <div className="p-4 border-t border-white/5 bg-white/[0.01]">
                    <button
                        onClick={() => setIsModelSelectorOpen(false)}
                        className="w-full px-4 py-2.5 rounded-xl border border-white/10 text-gray-400 font-medium hover:bg-white/5 transition-colors"
                    >
                        Close
                    </button>
                </div>
            </div>
        </div>
      )}
    </>
  );
}

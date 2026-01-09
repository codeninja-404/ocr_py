"use client";

import { useDashboard } from "@/components/DashboardContext";
import { Bot, Loader2, Send, Sparkles, Trash2, User, Wand2 } from "lucide-react";
import React, { useEffect, useRef, useState } from "react";
import { toast } from "sonner";

interface Message {
  role: "user" | "assistant";
  content: string;
}

export default function ChatPage() {
  const { settings } = useDashboard();
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSend = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!input.trim() || loading) return;

    if (!settings?.api_key) {
      toast.error("Please configure your API Key in Settings first!");
      return;
    }

    const userMessage: Message = { role: "user", content: input };
    setMessages(prev => [...prev, userMessage]);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch("http://localhost:8000/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: [...messages, userMessage],
          model: settings.model
        })
      });

      const data = await res.json();
      if (data.error) {
        toast.error(data.error);
      } else {
        const assistantMessage = data.choices[0].message;
        setMessages(prev => [...prev, assistantMessage]);
      }
    } catch (err) {
      toast.error("Failed to connect to AI");
    } finally {
      setLoading(false);
    }
  };

  const clearChat = () => {
    setMessages([]);
    toast.success("Chat history cleared");
  };

  return (
    <div className="flex flex-col h-[70vh] bg-slate-950/40">
      {/* Chat Header */}
      <div className="p-4 border-b border-slate-800 bg-slate-900/40 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-purple-500/20 rounded-xl">
            <Sparkles className="w-5 h-5 text-purple-400" />
          </div>
          <div>
            <h2 className="text-lg font-semibold text-white">AI Assistant</h2>
            <p className="text-xs text-slate-400 truncate max-w-[200px]">
              Using: <span className="text-purple-400 font-mono">{settings?.model || "Not Configured"}</span>
            </p>
          </div>
        </div>
        <button 
          onClick={clearChat}
          className="p-2 hover:bg-red-500/10 text-slate-400 hover:text-red-400 rounded-lg transition-all"
          title="Clear Chat"
        >
          <Trash2 size={20} />
        </button>
      </div>

      {/* Messages Area */}
      <div 
        ref={scrollRef}
        className="flex-1 overflow-y-auto p-6 space-y-6 scrollbar-thin scrollbar-thumb-slate-800"
      >
        {messages.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center space-y-4 opacity-40">
            <Bot size={64} className="text-slate-600" />
            <div>
              <p className="text-lg font-medium text-slate-400">Welcome to AI Chat</p>
              <p className="text-sm text-slate-500">How can I help you today?</p>
            </div>
          </div>
        ) : (
          messages.map((msg, i) => (
            <div 
              key={i} 
              className={`flex items-start gap-4 animate-in fade-in slide-in-from-bottom-2 duration-300 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}
            >
              <div className={`p-2 rounded-xl shrink-0 ${msg.role === 'user' ? 'bg-blue-500/20 text-blue-400' : 'bg-purple-500/20 text-purple-400'}`}>
                {msg.role === 'user' ? <User size={20} /> : <Bot size={20} />}
              </div>
              <div className={`max-w-[80%] p-4 rounded-2xl text-sm leading-relaxed ${
                msg.role === 'user' 
                  ? 'bg-blue-600/10 text-white border border-blue-500/20 rounded-tr-none' 
                  : 'bg-slate-800/40 text-slate-200 border border-slate-700/50 rounded-tl-none'
              }`}>
                {msg.content}
              </div>
            </div>
          ))
        )}
        {loading && (
          <div className="flex items-start gap-4">
            <div className="p-2 rounded-xl bg-purple-500/20 text-purple-400 animate-pulse">
                <Bot size={20} />
            </div>
            <div className="bg-slate-800/40 p-4 rounded-2xl border border-slate-700/50 rounded-tl-none flex items-center gap-2">
                <Loader2 size={16} className="animate-spin text-purple-400" />
                <span className="text-xs text-slate-400">AI is thinking...</span>
            </div>
          </div>
        )}
      </div>

      {/* Input Area */}
      <form 
        onSubmit={handleSend}
        className="p-4 border-t border-slate-800 bg-slate-900/40"
      >
        <div className="relative group">
          <input 
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Type your message here..."
            className="w-full bg-slate-950 border border-slate-800 rounded-2xl px-6 py-4 pr-32 text-slate-200 placeholder:text-slate-600 focus:outline-none focus:ring-2 focus:ring-purple-500/30 transition-all group-hover:border-slate-700"
          />
          <div className="absolute right-2 top-2 bottom-2 flex gap-2">
            <button
                type="button"
                className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl transition-all text-xs font-medium flex items-center gap-2"
                onClick={() => setInput("Explain the OCR results for the latest student.")}
            >
                <Wand2 size={14} />
                Auto-fill
            </button>
            <button 
              type="submit"
              disabled={!input.trim() || loading}
              className="px-6 bg-purple-600 hover:bg-purple-500 disabled:opacity-50 disabled:hover:bg-purple-600 text-white rounded-xl transition-all shadow-lg shadow-purple-600/20 flex items-center justify-center gap-2"
            >
              <Send size={18} />
              <span className="hidden sm:inline">Send</span>
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}

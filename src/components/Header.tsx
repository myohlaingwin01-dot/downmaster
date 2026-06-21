import React from "react";
import { Download, Sparkles, History } from "lucide-react";

interface HeaderProps {
  historyCount: number;
  activeTab: "downloader" | "history";
  setActiveTab: (tab: "downloader" | "history") => void;
}

export default function Header({ historyCount, activeTab, setActiveTab }: HeaderProps) {
  return (
    <header id="app-header" className="border-b border-slate-200/80 bg-white/90 backdrop-blur-md sticky top-0 z-40 shadow-xs">
      <div className="max-w-5xl mx-auto px-5 py-4.5 flex flex-col sm:flex-row items-center justify-between gap-4">
        {/* Brand Logo and Title */}
        <div className="flex items-center gap-3">
          <div className="relative p-2 bg-[#0F172A] rounded-xl shadow-xs">
            <Download className="w-5.5 h-5.5 text-white" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-lg font-extrabold tracking-tight text-slate-900 font-sans">
                Snap<span className="text-indigo-600">Stream</span>
              </h1>
              <span className="px-2 py-0.5 text-[9px] uppercase font-mono font-bold tracking-wider bg-slate-100 text-slate-700 border border-slate-200 rounded-md">
                No Watermark
              </span>
            </div>
            <p className="text-[11px] text-slate-500 font-medium">Fast, HD, No Watermarks Downloader</p>
          </div>
        </div>

        {/* Minimalist Switcher Rails */}
        <div className="flex items-center p-1 bg-slate-50 rounded-xl border border-slate-200">
          <button
            id="tab-downloader"
            onClick={() => setActiveTab("downloader")}
            className={`px-4 py-2 text-xs font-semibold rounded-lg transition-all duration-200 flex items-center gap-1.5 cursor-pointer ${
              activeTab === "downloader"
                ? "bg-white text-slate-950 shadow-xs border border-slate-200/50"
                : "text-slate-500 hover:text-slate-900"
            }`}
          >
            <Sparkles className="w-3.5 h-3.5 text-indigo-500 fill-indigo-100" />
            Downloader
          </button>
          <button
            id="tab-history"
            onClick={() => setActiveTab("history")}
            className={`px-4 py-2 text-xs font-semibold rounded-lg transition-all duration-200 flex items-center gap-1.5 relative cursor-pointer ${
              activeTab === "history"
                ? "bg-white text-slate-950 shadow-xs border border-slate-200/50"
                : "text-slate-500 hover:text-slate-900"
            }`}
          >
            <History className="w-3.5 h-3.5 text-indigo-500" />
            Saved Offline
            {historyCount > 0 && (
              <span className="px-1.5 py-0.5 text-[9px] font-bold bg-indigo-600 text-white rounded-full leading-none">
                {historyCount}
              </span>
            )}
          </button>
        </div>
      </div>
    </header>
  );
}

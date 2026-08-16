import React from 'react';
import { Sparkles, EyeOff, Eye, PlayCircle } from 'lucide-react';

interface HeaderProps {
  reducedMotion: boolean;
  onToggleReducedMotion: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  reducedMotion,
  onToggleReducedMotion,
}) => {
  return (
    <header className="flex-none h-16 border-b border-slate-700/50 bg-[#1e293b]/70 backdrop-blur-md px-4 sm:px-6 lg:px-8 sticky top-0 z-40">
      <div className="max-w-7xl mx-auto h-full flex items-center justify-between">
        {/* Brand & Exhibit Title */}
        <div className="flex items-center gap-3.5">
          <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center font-bold text-white shadow-lg shadow-indigo-500/25 flex-shrink-0 tracking-tight">
            C
          </div>
          <div className="flex flex-col">
            <h1 className="text-sm font-bold tracking-tight text-white flex items-center gap-2">
              <span>CSS-LAB</span>
              <span className="text-slate-600 font-normal">|</span>
              <span className="text-indigo-400 font-semibold font-mono text-xs">EXHIBIT 03</span>
            </h1>
            <p className="text-[11px] text-slate-300 font-medium">
              Notification Motion Lab <span className="text-slate-500 font-normal">（通知アニメーション設計）</span>
            </p>
          </div>
        </div>

        {/* Center Exhibit Indicator Badge */}
        <div className="hidden md:flex items-center gap-2 px-3 py-1 rounded-full bg-slate-900/60 border border-slate-700/60 text-xs text-slate-300">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          <span className="font-mono text-[11px] text-slate-400">Lifecycle:</span>
          <span className="font-semibold text-indigo-300">Enter</span>
          <span className="text-slate-600">→</span>
          <span className="font-semibold text-indigo-300">Hold</span>
          <span className="text-slate-600">→</span>
          <span className="font-semibold text-indigo-300">Exit</span>
        </div>

        {/* Reduced Motion Toggle Button */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            id="reduced-motion-toggle-btn"
            onClick={onToggleReducedMotion}
            aria-pressed={reducedMotion}
            className={`px-3 py-1.5 rounded-lg text-xs font-mono transition-all flex items-center gap-1.5 border focus:outline-none focus:ring-2 focus:ring-indigo-500 cursor-pointer shadow-sm ${
              reducedMotion
                ? 'bg-amber-950/70 border-amber-600/70 text-amber-200 shadow-amber-900/20 ring-1 ring-amber-500/30'
                : 'bg-slate-800/80 border-slate-700/70 text-slate-300 hover:text-white hover:border-slate-600'
            }`}
            title="prefers-reduced-motion (動きを減らす設定) のシミュレーション"
          >
            {reducedMotion ? (
              <EyeOff className="w-3.5 h-3.5 text-amber-400 flex-shrink-0" />
            ) : (
              <Eye className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
            )}
            <span className="text-[11px] hidden sm:inline tracking-wider uppercase font-semibold">
              {reducedMotion ? 'Reduced Motion: ON' : 'Reduced Motion: OFF'}
            </span>
            <span className="text-[11px] sm:hidden font-semibold">
              {reducedMotion ? '減速 ON' : '減速 OFF'}
            </span>
          </button>
        </div>
      </div>
    </header>
  );
};

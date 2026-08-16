import React from 'react';
import { LabVolume } from '../types';
import { Layers, Sliders, PlayCircle, EyeOff, Eye } from 'lucide-react';

interface HeaderProps {
  currentVolume: LabVolume;
  onVolumeChange: (volume: LabVolume) => void;
  reducedMotion: boolean;
  onToggleReducedMotion: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  currentVolume,
  onVolumeChange,
  reducedMotion,
  onToggleReducedMotion,
}) => {
  const volumes = [
    {
      id: 'vol1' as LabVolume,
      code: 'EXHIBIT 01',
      title: 'CSS Decor Lab',
      subtitle: '装飾と視覚階層',
      icon: Layers,
      isNew: false,
    },
    {
      id: 'vol2' as LabVolume,
      code: 'EXHIBIT 02',
      title: 'CSS Layout Studio',
      subtitle: '配置と変形設計',
      icon: Sliders,
      isNew: false,
    },
    {
      id: 'vol3' as LabVolume,
      code: 'EXHIBIT 03',
      title: 'Notification Motion Lab',
      subtitle: '通知アニメーション設計',
      icon: PlayCircle,
      isNew: true,
    },
  ];

  const currentVolObj = volumes.find((v) => v.id === currentVolume) || volumes[2];

  return (
    <header className="flex-none h-16 border-b border-slate-700/50 bg-[#1e293b]/60 backdrop-blur-md px-4 sm:px-6 lg:px-8 sticky top-0 z-40">
      <div className="max-w-7xl mx-auto h-full flex items-center justify-between">
        {/* Brand */}
        <div className="flex items-center gap-3.5">
          <div className="w-8 h-8 bg-indigo-500 rounded-lg flex items-center justify-center font-bold text-white shadow-lg shadow-indigo-500/25 flex-shrink-0 tracking-tight">
            C
          </div>
          <div className="flex flex-col">
            <h1 className="text-sm font-bold tracking-tight text-white flex items-center gap-2">
              <span>CSS-LAB</span>
              <span className="text-slate-600 font-normal">|</span>
              <span className="text-slate-300 font-semibold">{currentVolObj.code}</span>
            </h1>
            <p className="text-[10px] text-indigo-400 font-mono tracking-widest uppercase">
              {currentVolObj.title}
            </p>
          </div>
        </div>

        {/* Navigation Tabs */}
        <nav
          aria-label="展示室ナビゲーション"
          className="flex items-center gap-2 sm:gap-6 text-xs font-medium"
        >
          {volumes.map((item) => {
            const isActive = currentVolume === item.id;
            return (
              <button
                key={item.id}
                id={`nav-tab-${item.id}`}
                type="button"
                onClick={() => onVolumeChange(item.id)}
                aria-selected={isActive}
                role="tab"
                className={`relative py-1 px-2.5 sm:px-3 text-xs uppercase tracking-wider font-semibold transition-all cursor-pointer rounded-md ${
                  isActive
                    ? 'text-indigo-400 bg-indigo-500/10 border-b-2 border-indigo-400 font-bold'
                    : 'text-slate-400 hover:text-white hover:bg-slate-800/40'
                }`}
              >
                <span className="hidden sm:inline">{item.code}</span>
                <span className="sm:hidden">{item.code.replace('EXHIBIT ', 'EX0')}</span>
                {item.isNew && (
                  <span className="ml-1.5 text-[8px] font-mono px-1 py-0.2 rounded bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                    NEW
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Reduced Motion Toggle */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            id="desktop-reduced-motion-toggle"
            onClick={onToggleReducedMotion}
            aria-pressed={reducedMotion}
            className={`px-2.5 py-1.5 rounded-lg text-xs font-mono transition-all flex items-center gap-1.5 border focus:outline-none focus:ring-1 focus:ring-indigo-500 ${
              reducedMotion
                ? 'bg-amber-950/60 border-amber-600/50 text-amber-200'
                : 'bg-slate-800/60 border-slate-700/50 text-slate-400 hover:text-slate-200 hover:border-slate-600'
            }`}
            title="prefers-reduced-motion (動きを減らす設定) のシミュレーション"
          >
            {reducedMotion ? (
              <EyeOff className="w-3.5 h-3.5 text-amber-400" />
            ) : (
              <Eye className="w-3.5 h-3.5 text-slate-400" />
            )}
            <span className="text-[10px] hidden md:inline tracking-wider uppercase">
              {reducedMotion ? 'Reduced Motion: ON' : 'Reduced Motion: OFF'}
            </span>
            <span className="text-[10px] md:hidden">減速</span>
          </button>
        </div>
      </div>
    </header>
  );
};

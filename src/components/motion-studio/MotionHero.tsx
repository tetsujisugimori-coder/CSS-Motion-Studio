import React from 'react';
import { MotionPresetDetail } from '../../types';
import { Sparkles, CheckCircle2, AlertTriangle, Lightbulb } from 'lucide-react';

interface MotionHeroProps {
  currentPreset: MotionPresetDetail;
}

export const MotionHero: React.FC<MotionHeroProps> = ({ currentPreset }) => {
  return (
    <section className="mb-6 space-y-4" id="motion-hero-section">
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 border-b border-slate-700/50 pb-5">
        <div>
          <div className="flex items-center gap-2 mb-1.5">
            <span className="text-[10px] font-bold uppercase tracking-widest px-2 py-0.5 rounded bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 font-mono">
              EXHIBITION VOL.03
            </span>
            <span className="text-xs text-slate-500 font-mono">CSS Motion Studio</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-bold text-white tracking-tight mb-1">
            Notification Motion Lab
          </h2>
          <p className="text-xs sm:text-sm text-slate-400 max-w-2xl">
            通知は内容だけでなく、現れ方によって緊急度や落ち着きの印象が変わります。この展示室では、パラメータを調整して「心地よい動き」の設計を体験できます。
          </p>
        </div>

        <div className="lg:max-w-md">
          <div className="text-xs text-slate-300 leading-relaxed bg-[#1e293b]/70 p-3.5 rounded-xl border border-slate-700/50 backdrop-blur-sm">
            <span className="font-bold text-indigo-300 font-mono uppercase text-[10px] tracking-wider block mb-1">
              DESIGN PERSPECTIVE
            </span>
            <p className="text-slate-300 text-xs">
              時間（duration）、速度変化（timing-function）、移動量（transform）の微細な調整がユーザー体験の品位を決定します。
            </p>
          </div>
        </div>
      </div>

      {/* 現在選択中のモーションの用途と注意点 */}
      <div
        id="current-preset-overview-card"
        className="bg-[#1e293b]/60 backdrop-blur-md border border-slate-700/50 rounded-xl p-4 transition-all"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-2.5">
          <div className="flex items-center gap-2.5">
            <div className="w-2.5 h-2.5 rounded-full bg-indigo-500 shadow-sm shadow-indigo-500/50" />
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <span>{currentPreset.name}</span>
              <span className="text-xs font-normal text-slate-400">（{currentPreset.jpName}）</span>
            </h3>
          </div>
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="text-[11px] font-mono text-slate-500 uppercase tracking-wider">Properties:</span>
            {currentPreset.propertiesUsed.map((prop) => (
              <span
                key={prop}
                className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-slate-800/90 text-indigo-300 border border-slate-700/80"
              >
                {prop}
              </span>
            ))}
          </div>
        </div>

        <p className="text-xs text-slate-300 mb-3">{currentPreset.shortDesc}</p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 pt-2.5 border-t border-slate-700/50 text-xs">
          <div className="flex items-start gap-2.5 bg-[#0f172a]/60 border border-emerald-500/20 rounded-lg p-2.5">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5" />
            <div>
              <strong className="text-emerald-400 font-bold block text-[10px] uppercase tracking-wider font-mono">
                適した用途
              </strong>
              <p className="text-slate-300 text-xs mt-0.5 leading-relaxed">{currentPreset.purpose}</p>
            </div>
          </div>

          <div className="flex items-start gap-2.5 bg-[#0f172a]/60 border border-amber-500/20 rounded-lg p-2.5">
            <AlertTriangle className="w-4 h-4 text-amber-400 flex-shrink-0 mt-0.5" />
            <div>
              <strong className="text-amber-400 font-bold block text-[10px] uppercase tracking-wider font-mono">
                設計上の注意点
              </strong>
              <p className="text-slate-300 text-xs mt-0.5 leading-relaxed">{currentPreset.caution}</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

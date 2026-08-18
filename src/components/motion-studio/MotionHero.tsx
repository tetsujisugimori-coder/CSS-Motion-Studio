import React from 'react';
import { MotionPresetDetail } from '../../types';
import { Sparkles, CheckCircle2, AlertTriangle, Lightbulb, ArrowRight } from 'lucide-react';

interface MotionHeroProps {
  currentPreset: MotionPresetDetail;
}

export const MotionHero: React.FC<MotionHeroProps> = ({ currentPreset }) => {
  return (
    <section className="mb-5 space-y-3.5" id="motion-hero-section">
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 border-b border-slate-700/50 pb-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-[10px] font-bold uppercase tracking-widest px-2 py-0.5 rounded bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 font-mono">
              CSS-LAB / EXHIBIT 03
            </span>
            <span className="text-[11px] text-slate-400 font-mono tracking-wider uppercase font-semibold">
              NOTIFICATION MOTION LAB
            </span>
          </div>
          <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight mb-1">
            UIは、どう現れ、留まり、消えるのか
          </h2>
          <p className="text-xs text-slate-300 max-w-2xl leading-relaxed">
            通知のCSSアニメーション（Enter → Hold → Exit）のプロパティをリアルタイムに操作し、時間・イージング・移動量・ブラーの相互関係をコードとプレビューで体感します。
          </p>
        </div>

        <div className="lg:max-w-xs flex-shrink-0">
          <div className="text-xs text-slate-300 leading-relaxed bg-[#1e293b]/70 p-2.5 rounded-xl border border-slate-700/50 backdrop-blur-sm">
            <div className="flex items-center justify-between mb-1">
              <span className="font-bold text-indigo-300 font-mono uppercase text-[9px] tracking-wider">
                LIFECYCLE FLOW
              </span>
              <span className="text-[9px] text-slate-400">@keyframes</span>
            </div>
            <div className="flex items-center justify-between text-[10px] font-mono text-slate-300 py-1 bg-slate-900/60 px-2 rounded-lg border border-slate-800">
              <span className="text-emerald-400 font-bold">1. 出現 (Enter)</span>
              <ArrowRight className="w-2.5 h-2.5 text-slate-500" />
              <span className="text-sky-400 font-bold">2. 維持 (Hold)</span>
              <ArrowRight className="w-2.5 h-2.5 text-slate-500" />
              <span className="text-rose-400 font-bold">3. 退出 (Exit)</span>
            </div>
          </div>
        </div>
      </div>

      {/* 現在選択中のモーションの用途と注意点 */}
      <div
        id="current-preset-overview-card"
        className="bg-[#1e293b]/60 backdrop-blur-md border border-slate-700/50 rounded-xl p-3.5 transition-all"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-2">
          <div className="flex items-center gap-2.5">
            <div className="w-2.5 h-2.5 rounded-full bg-indigo-500 shadow-sm shadow-indigo-500/50" />
            <h3 className="text-xs sm:text-sm font-bold text-white flex items-center gap-2">
              <span>{currentPreset.name}</span>
              <span className="text-[11px] font-normal text-slate-400">（{currentPreset.jpName}）</span>
            </h3>
          </div>
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="text-[10px] font-mono text-slate-400 uppercase tracking-wider">使用プロパティ:</span>
            {currentPreset.propertiesUsed.map((prop) => (
              <span
                key={prop}
                className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-slate-800 text-indigo-300 border border-slate-700"
              >
                {prop}
              </span>
            ))}
          </div>
        </div>

        <p className="text-xs text-slate-300 mb-2.5">{currentPreset.shortDesc}</p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-2 pt-2 border-t border-slate-700/50 text-xs">
          <div className="flex items-start gap-2 bg-[#0f172a]/60 border border-emerald-500/20 rounded-lg p-2">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 flex-shrink-0 mt-0.5" />
            <div>
              <strong className="text-emerald-400 font-bold block text-[10px] uppercase tracking-wider font-mono">
                適した用途
              </strong>
              <p className="text-slate-300 text-[11px] mt-0.5 leading-snug">{currentPreset.purpose}</p>
            </div>
          </div>

          <div className="flex items-start gap-2 bg-[#0f172a]/60 border border-amber-500/20 rounded-lg p-2">
            <AlertTriangle className="w-3.5 h-3.5 text-amber-400 flex-shrink-0 mt-0.5" />
            <div>
              <strong className="text-amber-400 font-bold block text-[10px] uppercase tracking-wider font-mono">
                設計上の注意点
              </strong>
              <p className="text-slate-300 text-[11px] mt-0.5 leading-snug">{currentPreset.caution}</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

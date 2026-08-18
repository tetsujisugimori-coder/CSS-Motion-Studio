import React from 'react';
import { AnimationVsTransitionGuide } from './AnimationVsTransitionGuide';
import { SideDrawerExhibit } from './SideDrawerExhibit';
import { PopoverExhibit } from './PopoverExhibit';
import { Sparkles, Layers } from 'lucide-react';

interface MotionPatternsSectionProps {
  reducedMotion: boolean;
}

export const MotionPatternsSection: React.FC<MotionPatternsSectionProps> = ({ reducedMotion }) => {
  return (
    <section className="space-y-8 pt-8 border-t border-slate-800" aria-label="UIモーションパターン展示">
      {/* セクションヘッダー */}
      <div className="space-y-2">
        <div className="flex items-center gap-2">
          <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-sky-400 bg-sky-500/10 px-2.5 py-0.5 rounded-full border border-sky-500/20">
            Exhibit Section 02
          </span>
          <span className="text-xs text-slate-500 font-mono">/ Transition Patterns</span>
        </div>
        <h3 className="text-xl sm:text-2xl font-bold text-white tracking-tight flex items-center gap-2">
          <span>状態変化に追従するモーション（Transition）</span>
        </h3>
        <p className="text-xs sm:text-sm text-slate-400 max-w-3xl leading-relaxed">
          通知カードのような自動ライフサイクル（animation）とは対照的に、ユーザー操作による状態（開 / 閉）の遷移を滑らかに補間する <code>transition</code> の代表的なUIパターンを操作・比較できます。
        </p>
      </div>

      {/* 比較ガイド */}
      <AnimationVsTransitionGuide />

      {/* 小展示 1 & 2 */}
      <div className="space-y-8">
        <SideDrawerExhibit reducedMotion={reducedMotion} />
        <PopoverExhibit reducedMotion={reducedMotion} />
      </div>
    </section>
  );
};

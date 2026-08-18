import React from 'react';
import { ArrowLeftRight, Film, ToggleRight, Sparkles } from 'lucide-react';

export const AnimationVsTransitionGuide: React.FC = () => {
  return (
    <div className="p-4 sm:p-5 rounded-2xl bg-[#111827] border border-slate-800 shadow-xl space-y-4" id="animation-vs-transition-guide">
      <div className="flex items-center gap-2.5">
        <div className="w-8 h-8 rounded-lg bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400">
          <ArrowLeftRight className="w-4 h-4" />
        </div>
        <div>
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <span>animation と transition の使い分け</span>
            <span className="text-[10px] font-mono font-normal px-1.5 py-0.5 rounded bg-indigo-500/10 text-indigo-300 border border-indigo-500/20">
              Core Concept
            </span>
          </h3>
          <p className="text-[11px] text-slate-400">
            UIアニメーションを設計する際、どちらの手法を選ぶべきかの基準
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 text-xs">
        {/* Animation (@keyframes) */}
        <div className="p-4 rounded-xl bg-slate-900/80 border border-slate-800 space-y-2.5 relative overflow-hidden">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Film className="w-4 h-4 text-emerald-400" />
              <strong className="text-white font-bold">@keyframes + animation</strong>
            </div>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-300 border border-emerald-500/20">
              主展示: 通知カード
            </span>
          </div>

          <p className="text-slate-300 leading-relaxed text-[11px]">
            「出現 → 滞在 → 退出」のように、<strong>時間軸に沿って複数の状態を自動で連続再生する動き</strong>に適しています。
          </p>

          <ul className="space-y-1.5 text-[11px] text-slate-400 font-mono pt-1">
            <li className="flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
              <span>自動ライフサイクル（0% → 50% → 100%）</span>
            </li>
            <li className="flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
              <span>遅延・反復・方向のきめ細かな制御</span>
            </li>
            <li className="flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
              <span>代表例: トースト通知、ローディングスピナー</span>
            </li>
          </ul>
        </div>

        {/* Transition */}
        <div className="p-4 rounded-xl bg-slate-900/80 border border-slate-800 space-y-2.5 relative overflow-hidden">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <ToggleRight className="w-4 h-4 text-sky-400" />
              <strong className="text-white font-bold">property + transition</strong>
            </div>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-sky-500/10 text-sky-300 border border-sky-500/20">
              追加展示: ドロワー / ポップオーバー
            </span>
          </div>

          <p className="text-slate-300 leading-relaxed text-[11px]">
            「開く / 閉じる」「ホバーする / 外す」など、<strong>ユーザー操作による2つの状態間を滑らかにつなぐ動き</strong>に適しています。
          </p>

          <ul className="space-y-1.5 text-[11px] text-slate-400 font-mono pt-1">
            <li className="flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-sky-400" />
              <span>状態変化（Open ⇄ Closed）への双方向追従</span>
            </li>
            <li className="flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-sky-400" />
              <span>途中でキャンセルされても自然に巻き戻る</span>
            </li>
            <li className="flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-sky-400" />
              <span>代表例: サイドメニュー、モーダル、ドロップダウン</span>
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
};

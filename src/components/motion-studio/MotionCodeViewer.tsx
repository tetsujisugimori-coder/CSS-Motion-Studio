import React, { useState } from 'react';
import { MotionConfig } from '../../types';
import { generateNotificationCss, getEnterKeyframeName } from '../../utils/motionCssGenerator';
import { Copy, Check, Code2, Sparkles, FileCode2, HelpCircle } from 'lucide-react';

interface MotionCodeViewerProps {
  config: MotionConfig;
}

export const MotionCodeViewer: React.FC<MotionCodeViewerProps> = ({ config }) => {
  const [format, setFormat] = useState<'split' | 'shorthand'>('split');
  const [copied, setCopied] = useState(false);

  const generatedCss = generateNotificationCss(config, format);
  const currentKeyframeName = getEnterKeyframeName(config.preset);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(generatedCss);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy CSS: ', err);
    }
  };

  return (
    <section className="bg-[#111827] border border-slate-800 rounded-2xl p-5 sm:p-6 backdrop-blur-md space-y-4 shadow-xl" id="css-code-area">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-800">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400">
            <Code2 className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <span>生成された CSS コード</span>
              <span className="text-[10px] font-mono font-normal px-1.5 py-0.5 rounded bg-slate-800 text-indigo-300 border border-slate-700">
                production-ready
              </span>
            </h3>
            <p className="text-[11px] text-slate-400">
              基本スタイル・キーフレーム・アクセシビリティ対応を含む完全なCSS
            </p>
          </div>
        </div>

        {/* コピーボタン & フォーマット切替 */}
        <div className="flex items-center gap-2 self-end sm:self-auto">
          {/* フォーマット切り替えタブ */}
          <div className="flex items-center p-1 bg-slate-900 rounded-lg border border-slate-800 text-xs">
            <button
              type="button"
              id="code-format-split-btn"
              onClick={() => setFormat('split')}
              className={`px-2.5 py-1 rounded-md transition-colors cursor-pointer ${
                format === 'split'
                  ? 'bg-indigo-600 text-white font-medium shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
              title="プロパティを分けて表示（学習用・推奨）"
            >
              個別プロパティ形式
            </button>
            <button
              type="button"
              id="code-format-shorthand-btn"
              onClick={() => setFormat('shorthand')}
              className={`px-2.5 py-1 rounded-md transition-colors cursor-pointer ${
                format === 'shorthand'
                  ? 'bg-indigo-600 text-white font-medium shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
              title="animation 一括ショートハンド形式"
            >
              一括ショートハンド
            </button>
          </div>

          <button
            type="button"
            id="copy-css-btn"
            onClick={handleCopy}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all focus:outline-none focus:ring-2 focus:ring-indigo-400 cursor-pointer ${
              copied
                ? 'bg-emerald-600 text-white shadow-sm shadow-emerald-600/30'
                : 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-md shadow-indigo-600/20 active:scale-95'
            }`}
            title="クリップボードにCSSをコピー"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5" />
                <span>コピー完了！</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                <span>CSSをコピー</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* コード表示直前のフォーマット説明バー */}
      <div className="p-3 bg-slate-900/90 rounded-xl border border-slate-800/80 flex items-start gap-2.5 text-xs text-slate-300">
        <HelpCircle className="w-4 h-4 text-indigo-400 flex-shrink-0 mt-0.5" />
        <div className="space-y-0.5">
          <span className="font-bold text-indigo-300">
            {format === 'split' ? '個別プロパティ形式：' : '一括ショートハンド：'}
          </span>
          <p className="text-slate-300 leading-relaxed text-[11px]">
            {format === 'split'
              ? 'animation-nameやanimation-durationなどを、項目ごとに分けて書く方法です。各値の役割を確認しやすく、学習や修正に向いています。'
              : '複数のanimation関連プロパティを、animation:の1行にまとめて書く方法です。同じ設定を短く記述できます。'}
          </p>
        </div>
      </div>

      {/* コード表示ブロック */}
      <div className="relative">
        <pre className="p-4 sm:p-5 rounded-xl bg-[#090d16] border border-slate-800/90 overflow-x-auto text-xs font-mono text-indigo-200/90 leading-relaxed max-h-[380px]">
          <code>{generatedCss}</code>
        </pre>

        {/* コピー完了トーストバッジ */}
        {copied && (
          <div className="absolute top-3 right-3 bg-emerald-500 text-slate-950 text-xs font-bold px-2.5 py-1 rounded-md shadow-lg flex items-center gap-1">
            <Check className="w-3.5 h-3.5" />
            <span>クリップボードにコピーしました</span>
          </div>
        )}
      </div>

      {/* 学習ヒント補足＆対応関係マップ */}
      <div className="space-y-2">
        <div className="p-3.5 bg-slate-900/70 rounded-xl border border-slate-800 text-[11px] text-slate-300 space-y-2.5">
          <div className="flex items-start gap-2">
            <FileCode2 className="w-4 h-4 text-indigo-400 flex-shrink-0 mt-0.5" />
            <div>
              <span className="font-bold text-white">
                {format === 'split' ? '【個別プロパティ形式の特徴】' : '【一括ショートハンドの特徴】'}
              </span>
              <p className="text-slate-300 mt-0.5 leading-relaxed">
                {format === 'split'
                  ? '各行でプロパティが明示されるため、コードレビューや保守で特定のdurationやtiming-functionのみを変更する際に誤認が起きにくくなります。'
                  : 'CSSの記述量を抑えてスッキリまとめられます。順序のルールを把握しておくことで、短縮されたCSSもスムーズに読めるようになります。'}
              </p>
            </div>
          </div>

          {/* ショートハンドの順序対応関係（Mapping Table） */}
          <div className="pt-2 border-t border-slate-800 space-y-2">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
              <span className="text-[10px] font-mono font-bold text-indigo-300 uppercase tracking-wider">
                このアプリで採用しているショートハンドの記述順:
              </span>
              <span className="text-[10px] text-slate-400 font-mono">
                ※ 時間は 1番目 = duration, 2番目 = delay
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-7 gap-1 text-[10px] font-mono">
              <div className="p-1.5 rounded bg-slate-950 border border-slate-800 text-center">
                <span className="text-slate-500 block text-[9px]">1. name</span>
                <span className="text-indigo-300 font-bold truncate block" title={currentKeyframeName}>
                  {currentKeyframeName}
                </span>
              </div>
              <div className="p-1.5 rounded bg-slate-950 border border-slate-800 text-center">
                <span className="text-slate-500 block text-[9px]">2. duration</span>
                <span className="text-emerald-300 font-bold">{config.duration}ms</span>
              </div>
              <div className="p-1.5 rounded bg-slate-950 border border-slate-800 text-center">
                <span className="text-slate-500 block text-[9px]">3. timing</span>
                <span className="text-amber-300 font-bold">{config.timingFunction}</span>
              </div>
              <div className="p-1.5 rounded bg-slate-950 border border-slate-800 text-center">
                <span className="text-slate-500 block text-[9px]">4. delay</span>
                <span className="text-sky-300 font-bold">{config.delay}ms</span>
              </div>
              <div className="p-1.5 rounded bg-slate-950 border border-slate-800 text-center">
                <span className="text-slate-500 block text-[9px]">5. count</span>
                <span className="text-purple-300 font-bold">{config.iterationCount}</span>
              </div>
              <div className="p-1.5 rounded bg-slate-950 border border-slate-800 text-center">
                <span className="text-slate-500 block text-[9px]">6. direction</span>
                <span className="text-rose-300 font-bold">{config.direction}</span>
              </div>
              <div className="p-1.5 rounded bg-slate-950 border border-slate-800 text-center">
                <span className="text-slate-500 block text-[9px]">7. fill-mode</span>
                <span className="text-teal-300 font-bold">{config.fillMode}</span>
              </div>
            </div>

            <p className="text-[10px] text-slate-400 leading-snug pt-1">
              ※ animationショートハンドは値の順序が完全に固定されているわけではありませんが、時間を表す値は「1つ目の時間がanimation-duration」「2つ目の時間がanimation-delay」として解釈されます。また、animation-nameにCSS全体で意味を持つキーワードと同じ名前を使うと解釈が分かりにくくなる場合があります。
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};

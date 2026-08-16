import React, { useState } from 'react';
import { MotionConfig } from '../../types';
import { generateNotificationCss } from '../../utils/motionCssGenerator';
import { Copy, Check, Code2, Sparkles, FileCode2 } from 'lucide-react';

interface MotionCodeViewerProps {
  config: MotionConfig;
}

export const MotionCodeViewer: React.FC<MotionCodeViewerProps> = ({ config }) => {
  const [format, setFormat] = useState<'split' | 'shorthand'>('split');
  const [copied, setCopied] = useState(false);

  const generatedCss = generateNotificationCss(config, format);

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

      {/* 学習ヒント補足 */}
      <div className="flex items-start gap-2 p-3 bg-slate-900/60 rounded-xl border border-slate-800 text-[11px] text-slate-400">
        <FileCode2 className="w-4 h-4 text-indigo-400 flex-shrink-0 mt-0.5" />
        <div>
          <span className="font-semibold text-slate-200">💡 CSS設計のポイント：</span>
          <span className="ml-1">
            {format === 'split'
              ? 'プロパティを個別に記述することで、チーム開発時の可読性が高まり、個別のdurationやtiming-functionの調整が容易になります。'
              : 'ショートハンド記法を使うとCSSのバイト数を削減できます。順序は [name] [duration] [timing-function] [delay] [iteration-count] [direction] [fill-mode] です。'}
          </span>
        </div>
      </div>
    </section>
  );
};

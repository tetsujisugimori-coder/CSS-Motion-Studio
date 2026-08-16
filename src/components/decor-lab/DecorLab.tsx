import React, { useState } from 'react';
import { Layers, Copy, Check, Sparkles, Box, Sun, Eye } from 'lucide-react';
import { AccessibleSlider } from '../common/AccessibleSlider';

export const DecorLab: React.FC = () => {
  const [borderRadius, setBorderRadius] = useState(16);
  const [shadowBlur, setShadowBlur] = useState(24);
  const [shadowSpread, setShadowSpread] = useState(-4);
  const [shadowOpacity, setShadowOpacity] = useState(0.35);
  const [gradientAngle, setGradientAngle] = useState(135);
  const [backdropBlur, setBackdropBlur] = useState(12);
  const [copied, setCopied] = useState(false);

  const shadowCss = `0 12px ${shadowBlur}px ${shadowSpread}px rgba(0, 0, 0, ${shadowOpacity})`;
  const gradientCss = `linear-gradient(${gradientAngle}deg, rgba(99, 102, 241, 0.25), rgba(168, 85, 247, 0.15))`;

  const generatedCss = `/* CSS Decor Lab: 装飾と視覚階層 */
.decor-card {
  border-radius: ${borderRadius}px;
  background: ${gradientCss};
  backdrop-filter: blur(${backdropBlur}px);
  -webkit-backdrop-filter: blur(${backdropBlur}px);
  border: 1px solid rgba(255, 255, 255, 0.15);
  box-shadow: ${shadowCss};
  color: #f8fafc;
  padding: 24px;
}`;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(generatedCss);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="space-y-6 pb-12" id="decor-lab-container">
      {/* 見出し */}
      <div className="border-b border-slate-800 pb-5">
        <div className="flex items-center gap-2 mb-1.5">
          <span className="text-xs font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 font-mono">
            EXHIBITION VOL.01
          </span>
          <span className="text-xs text-slate-400 font-mono">CSS Decor Lab</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
          Visual Hierarchy & Card Decoration
        </h1>
        <p className="text-sm text-cyan-300/90 mt-0.5">
          角丸・影・グラデーション・フィルターで設計するモダンスタイリング
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* プレビューエリア */}
        <div className="lg:col-span-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-400 font-mono">
              ライブプレビュー (Visual Canvas)
            </h2>
          </div>

          <div className="relative min-h-[380px] rounded-2xl border border-slate-800 bg-gradient-to-br from-slate-950 via-slate-900 to-indigo-950/40 p-8 flex items-center justify-center overflow-hidden shadow-2xl">
            {/* 背景の装飾オブジェクト（ブラーの効き具合確認用） */}
            <div className="absolute w-40 h-40 rounded-full bg-indigo-500/30 blur-2xl top-8 left-8" />
            <div className="absolute w-48 h-48 rounded-full bg-pink-500/20 blur-3xl bottom-6 right-6" />

            {/* 装飾対象カード */}
            <div
              className="relative z-10 max-w-sm w-full transition-all duration-150 p-6"
              style={{
                borderRadius: `${borderRadius}px`,
                background: gradientCss,
                backdropFilter: `blur(${backdropBlur}px)`,
                WebkitBackdropFilter: `blur(${backdropBlur}px)`,
                border: '1px solid rgba(255, 255, 255, 0.15)',
                boxShadow: shadowCss,
              }}
            >
              <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center mb-4 ring-1 ring-white/20">
                <Box className="w-5 h-5 text-cyan-300" />
              </div>
              <h3 className="text-base font-bold text-white mb-1">Modern Visual Card</h3>
              <p className="text-xs text-slate-200/90 leading-relaxed mb-4">
                境界線（border）、背景（gradient）、影（box-shadow）を組み合わせ、奥から手前に浮き出るような視覚深度を設計します。
              </p>
              <div className="flex items-center justify-between pt-3 border-t border-white/10 text-xs">
                <span className="text-cyan-300 font-mono text-[11px]">Radius: {borderRadius}px</span>
                <span className="text-slate-300 text-[11px]">Blur: {backdropBlur}px</span>
              </div>
            </div>
          </div>
        </div>

        {/* コントロール */}
        <div className="lg:col-span-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-400 font-mono">
              装飾プロパティ調整
            </h2>
          </div>

          <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 backdrop-blur-md space-y-5">
            <AccessibleSlider
              id="decor-radius"
              label="角丸 (border-radius)"
              cssProp="border-radius"
              value={borderRadius}
              defaultValue={16}
              min={0}
              max={32}
              unit="px"
              onChange={setBorderRadius}
              helpText="カードの丸み。0pxでシャープ、16px付近で柔らかなモダンUIになります。"
            />

            <AccessibleSlider
              id="decor-shadow-blur"
              label="影の拡散 (box-shadow blur)"
              cssProp="box-shadow blur"
              value={shadowBlur}
              defaultValue={24}
              min={0}
              max={60}
              unit="px"
              onChange={setShadowBlur}
              helpText="影のぼかし半径。大きいほど高い位置に浮いている印象になります。"
            />

            <AccessibleSlider
              id="decor-shadow-opacity"
              label="影の濃度 (box-shadow opacity)"
              cssProp="box-shadow alpha"
              value={shadowOpacity}
              defaultValue={0.35}
              min={0}
              max={0.8}
              step={0.05}
              onChange={setShadowOpacity}
              helpText="影の不透明度。強すぎると重たくなるため 0.2〜0.4 付近が適しています。"
            />

            <AccessibleSlider
              id="decor-gradient-angle"
              label="グラデーション角度"
              cssProp="linear-gradient(deg)"
              value={gradientAngle}
              defaultValue={135}
              min={0}
              max={360}
              step={15}
              unit="deg"
              onChange={setGradientAngle}
              helpText="光の射し込む方向。対角線（135deg等）が視線誘導に効果的です。"
            />

            <AccessibleSlider
              id="decor-backdrop-blur"
              label="すりガラス効果 (backdrop-filter)"
              cssProp="backdrop-filter: blur()"
              value={backdropBlur}
              defaultValue={12}
              min={0}
              max={24}
              unit="px"
              onChange={setBackdropBlur}
              helpText="背景透過時のぼかし強度。文字の可読性を確保するのに役立ちます。"
            />
          </div>
        </div>
      </div>

      {/* コード */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold text-slate-300 font-mono">GENERATED CSS</span>
          <button
            type="button"
            id="copy-decor-css-btn"
            onClick={handleCopy}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-semibold shadow-sm transition-all"
          >
            {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copied ? 'コピー完了！' : 'CSSをコピー'}</span>
          </button>
        </div>
        <pre className="p-4 rounded-xl bg-slate-950 border border-slate-800 text-xs font-mono text-cyan-300 overflow-x-auto">
          <code>{generatedCss}</code>
        </pre>
      </div>
    </div>
  );
};

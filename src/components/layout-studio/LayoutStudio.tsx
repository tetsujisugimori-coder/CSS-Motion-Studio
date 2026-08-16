import React, { useState } from 'react';
import { Sliders, Copy, Check, Grid, Move, Maximize, RotateCw } from 'lucide-react';
import { AccessibleSlider } from '../common/AccessibleSlider';

export const LayoutStudio: React.FC = () => {
  const [layoutMode, setLayoutMode] = useState<'flex' | 'grid'>('flex');
  const [justifyContent, setJustifyContent] = useState('center');
  const [alignItems, setAlignItems] = useState('center');
  const [gap, setGap] = useState(16);
  const [gridCols, setGridCols] = useState(3);
  const [rotate, setRotate] = useState(0);
  const [scale, setScale] = useState(1);
  const [translateX, setTranslateX] = useState(0);
  const [translateY, setTranslateY] = useState(0);
  const [copied, setCopied] = useState(false);

  const containerCss =
    layoutMode === 'flex'
      ? `display: flex;
  justify-content: ${justifyContent};
  align-items: ${alignItems};
  gap: ${gap}px;`
      : `display: grid;
  grid-template-columns: repeat(${gridCols}, minmax(0, 1fr));
  gap: ${gap}px;`;

  const transformCss = `transform: translate(${translateX}px, ${translateY}px) rotate(${rotate}deg) scale(${scale});
  transition: transform 0.2s ease-out;`;

  const generatedCss = `/* CSS Layout Studio: 配置と変形設計 */
.layout-container {
  ${containerCss}
}

.transformed-item {
  ${transformCss}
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
    <div className="space-y-6 pb-12" id="layout-studio-container">
      {/* 見出し */}
      <div className="border-b border-slate-800 pb-5">
        <div className="flex items-center gap-2 mb-1.5">
          <span className="text-xs font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 font-mono">
            EXHIBITION VOL.02
          </span>
          <span className="text-xs text-slate-400 font-mono">CSS Layout & Transform Studio</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
          Flexbox, Grid & Transform Architecture
        </h1>
        <p className="text-sm text-emerald-300/90 mt-0.5">
          配置システムと2D変形（回転・拡大縮小・平行移動）の連動設計
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* プレビュー */}
        <div className="lg:col-span-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-400 font-mono">
              レイアウトステージ (Stage)
            </h2>
            <span className="text-xs text-slate-400">中央のカードがTransform対象</span>
          </div>

          <div className="relative min-h-[380px] rounded-2xl border border-slate-800 bg-slate-950 p-6 flex flex-col justify-center overflow-hidden shadow-2xl">
            <div
              className="w-full h-full p-4 rounded-xl border border-dashed border-slate-800 bg-slate-900/40"
              style={{
                display: layoutMode,
                justifyContent: layoutMode === 'flex' ? justifyContent : undefined,
                alignItems: layoutMode === 'flex' ? alignItems : undefined,
                gridTemplateColumns:
                  layoutMode === 'grid' ? `repeat(${gridCols}, minmax(0, 1fr))` : undefined,
                gap: `${gap}px`,
              }}
            >
              {[1, 2, 3].map((num) => {
                const isTarget = num === 2;
                return (
                  <div
                    key={num}
                    className={`p-4 rounded-xl border text-center transition-all ${
                      isTarget
                        ? 'bg-emerald-600/20 border-emerald-500 text-emerald-200 shadow-lg shadow-emerald-500/10 ring-1 ring-emerald-500/50'
                        : 'bg-slate-800/80 border-slate-700 text-slate-400'
                    }`}
                    style={
                      isTarget
                        ? {
                            transform: `translate(${translateX}px, ${translateY}px) rotate(${rotate}deg) scale(${scale})`,
                          }
                        : undefined
                    }
                  >
                    <span className="text-xs font-mono font-bold block mb-1">Item 0{num}</span>
                    <span className="text-[11px] block text-slate-400">
                      {isTarget ? '★ 変形対象' : '静的要素'}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* コントロール */}
        <div className="lg:col-span-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-400 font-mono">
              配置 & 変形パラメータ
            </h2>
          </div>

          <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 backdrop-blur-md space-y-5">
            {/* レイアウト切り替え */}
            <div>
              <label className="text-xs font-medium text-slate-200 block mb-1.5">配置モデル (Display)</label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  id="layout-mode-flex"
                  onClick={() => setLayoutMode('flex')}
                  className={`p-2 rounded-lg border text-xs font-semibold flex items-center justify-center gap-2 ${
                    layoutMode === 'flex'
                      ? 'bg-emerald-600/30 border-emerald-500 text-white'
                      : 'bg-slate-950/40 border-slate-800 text-slate-400'
                  }`}
                >
                  <Move className="w-3.5 h-3.5" />
                  <span>Flexbox</span>
                </button>
                <button
                  type="button"
                  id="layout-mode-grid"
                  onClick={() => setLayoutMode('grid')}
                  className={`p-2 rounded-lg border text-xs font-semibold flex items-center justify-center gap-2 ${
                    layoutMode === 'grid'
                      ? 'bg-emerald-600/30 border-emerald-500 text-white'
                      : 'bg-slate-950/40 border-slate-800 text-slate-400'
                  }`}
                >
                  <Grid className="w-3.5 h-3.5" />
                  <span>CSS Grid</span>
                </button>
              </div>
            </div>

            <AccessibleSlider
              id="layout-gap"
              label="要素間隔 (gap)"
              cssProp="gap"
              value={gap}
              defaultValue={16}
              min={4}
              max={48}
              unit="px"
              onChange={setGap}
              helpText="子要素同士の余白ピクセル。"
            />

            {/* Transform Controls */}
            <div className="pt-2 border-t border-slate-800 space-y-4">
              <span className="text-xs font-bold text-emerald-300 block">Transform 変形操作</span>

              <AccessibleSlider
                id="transform-rotate"
                label="回転角度 (rotate)"
                cssProp="transform: rotate()"
                value={rotate}
                defaultValue={0}
                min={-180}
                max={180}
                unit="deg"
                onChange={setRotate}
              />

              <AccessibleSlider
                id="transform-scale"
                label="拡大縮小 (scale)"
                cssProp="transform: scale()"
                value={scale}
                defaultValue={1}
                min={0.5}
                max={1.5}
                step={0.05}
                onChange={setScale}
              />

              <div className="grid grid-cols-2 gap-4">
                <AccessibleSlider
                  id="transform-translateX"
                  label="X移動"
                  cssProp="translateX"
                  value={translateX}
                  defaultValue={0}
                  min={-50}
                  max={50}
                  unit="px"
                  onChange={setTranslateX}
                />
                <AccessibleSlider
                  id="transform-translateY"
                  label="Y移動"
                  cssProp="translateY"
                  value={translateY}
                  defaultValue={0}
                  min={-50}
                  max={50}
                  unit="px"
                  onChange={setTranslateY}
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* コード */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold text-slate-300 font-mono">GENERATED CSS</span>
          <button
            type="button"
            id="copy-layout-css-btn"
            onClick={handleCopy}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold shadow-sm transition-all"
          >
            {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copied ? 'コピー完了！' : 'CSSをコピー'}</span>
          </button>
        </div>
        <pre className="p-4 rounded-xl bg-slate-950 border border-slate-800 text-xs font-mono text-emerald-300 overflow-x-auto">
          <code>{generatedCss}</code>
        </pre>
      </div>
    </div>
  );
};

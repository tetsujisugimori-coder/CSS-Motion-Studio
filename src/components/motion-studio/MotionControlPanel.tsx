import React, { useState } from 'react';
import {
  MotionConfig,
  MotionPresetDetail,
  MotionPresetId,
  TimingFunction,
  AnimationIterationCount,
  AnimationDirection,
  AnimationFillMode,
} from '../../types';
import { MOTION_PRESETS, TIMING_FUNCTION_EXPLANATIONS } from '../../data/motionPresets';
import { AccessibleSlider } from '../common/AccessibleSlider';
import { HelpTooltip } from '../common/HelpTooltip';
import { AiMotionAssistant } from './AiMotionAssistant';
import {
  Sliders,
  Sparkles,
  Layers,
  Clock,
  Zap,
  Repeat,
  Compass,
  Palette,
  AlertTriangle,
  MoveUp,
  Maximize2,
  MoveRight,
  Activity,
  Check,
  Bot,
} from 'lucide-react';

interface MotionControlPanelProps {
  config: MotionConfig;
  onConfigChange: (newConfig: MotionConfig) => void;
  onSelectPreset: (presetId: MotionPresetId) => void;
}

export const MotionControlPanel: React.FC<MotionControlPanelProps> = ({
  config,
  onConfigChange,
  onSelectPreset,
}) => {
  const [activeTab, setActiveTab] = useState<'motion' | 'visual' | 'ai'>('motion');
  const currentPresetDetail = MOTION_PRESETS[config.preset];
  const defaults = currentPresetDetail.defaultConfig;

  // プリセット切替
  const handlePresetSelect = (id: MotionPresetId) => {
    onSelectPreset(id);
  };

  const updateConfig = <K extends keyof MotionConfig>(key: K, value: MotionConfig[K]) => {
    onConfigChange({
      ...config,
      [key]: value,
    });
  };

  const handleApplyGeneratedConfig = (partialConfig: Partial<MotionConfig>) => {
    onConfigChange({
      ...config,
      ...partialConfig,
    });
  };

  const timingFunctionOptions: { value: TimingFunction; label: string; desc: string }[] = [
    { value: 'ease-out', label: 'ease-out', desc: '徐々に減速（UI出現に最適）' },
    { value: 'ease-in-out', label: 'ease-in-out', desc: '加減速（往復・揺れ向け）' },
    { value: 'ease', label: 'ease', desc: '標準的な滑らかさ' },
    { value: 'ease-in', label: 'ease-in', desc: '徐々に加速（退出向け）' },
    { value: 'linear', label: 'linear', desc: '等速（機械的な動き）' },
  ];

  const iterationCountOptions: { value: AnimationIterationCount; label: string }[] = [
    { value: '1', label: '1回（推奨）' },
    { value: '2', label: '2回' },
    { value: '3', label: '3回' },
    { value: 'infinite', label: 'infinite（無限）' },
  ];

  const directionOptions: { value: AnimationDirection; label: string; desc: string }[] = [
    { value: 'normal', label: 'normal', desc: '通常順方向' },
    { value: 'reverse', label: 'reverse', desc: '逆再生' },
    { value: 'alternate', label: 'alternate', desc: '往復反転' },
  ];

  const fillModeOptions: { value: AnimationFillMode; label: string; desc: string }[] = [
    { value: 'forwards', label: 'forwards', desc: '終了時の100%状態を維持（推奨）' },
    { value: 'none', label: 'none', desc: '終了後に開始前状態へ戻る' },
    { value: 'backwards', label: 'backwards', desc: '開始遅延中に0%状態を適用' },
    { value: 'both', label: 'both', desc: '前後両方のスタイルを適用' },
  ];

  const presetList = [
    { id: 'fadeUp' as MotionPresetId, name: 'Calm Fade Up', jp: '穏やかな表示', icon: MoveUp },
    { id: 'popIn' as MotionPresetId, name: 'Pop In', jp: '強調表示', icon: Maximize2 },
    { id: 'slideIn' as MotionPresetId, name: 'Slide In', jp: '到着を伝える', icon: MoveRight },
    { id: 'gentleShake' as MotionPresetId, name: 'Gentle Shake', jp: '注意を促す', icon: Activity },
  ];

  return (
    <div
      className="bg-[#111827] border border-slate-800 rounded-2xl p-5 sm:p-6 space-y-6 shadow-xl"
      id="motion-control-panel"
    >
      {/* プリセット選択 */}
      <div>
        <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block mb-3 font-mono">
          1. Motion Presets（プリセット設計）
        </label>

        <div className="grid grid-cols-2 gap-2.5" role="radiogroup" aria-label="モーションプリセット">
          {presetList.map((item) => {
            const isSelected = config.preset === item.id;
            return (
              <button
                key={item.id}
                id={`preset-btn-${item.id}`}
                type="button"
                role="radio"
                aria-checked={isSelected}
                onClick={() => handlePresetSelect(item.id)}
                className={`p-3 rounded-lg border text-left transition-all cursor-pointer ${
                  isSelected
                    ? 'border-indigo-500 bg-indigo-500/10 ring-2 ring-indigo-500/20 shadow-md shadow-indigo-500/10'
                    : 'border-slate-800 bg-slate-800/30 hover:border-slate-600 hover:bg-slate-800/60'
                }`}
              >
                <span className={`block text-xs font-bold mb-1 ${isSelected ? 'text-indigo-300' : 'text-slate-200'}`}>
                  {item.name}
                </span>
                <span className="block text-[10px] text-slate-400 leading-tight">
                  {item.jp}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* サブパネル切り替え（モーション設定 vs 見た目設定 vs AIアシスタント） */}
      <div className="border-t border-slate-800 pt-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
          <div className="flex items-center gap-1.5 p-1 bg-slate-900/80 rounded-lg border border-slate-800 flex-wrap">
            <button
              type="button"
              id="tab-motion-settings"
              onClick={() => setActiveTab('motion')}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors flex items-center gap-1.5 cursor-pointer ${
                activeTab === 'motion'
                  ? 'bg-indigo-600 text-white shadow-sm shadow-indigo-600/30'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Zap className="w-3.5 h-3.5" />
              <span>モーション詳細設計</span>
            </button>
            <button
              type="button"
              id="tab-visual-settings"
              onClick={() => setActiveTab('visual')}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors flex items-center gap-1.5 cursor-pointer ${
                activeTab === 'visual'
                  ? 'bg-indigo-600 text-white shadow-sm shadow-indigo-600/30'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Palette className="w-3.5 h-3.5" />
              <span>見た目設定</span>
            </button>
            <button
              type="button"
              id="tab-ai-settings"
              onClick={() => setActiveTab('ai')}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors flex items-center gap-1.5 cursor-pointer ${
                activeTab === 'ai'
                  ? 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-sm shadow-indigo-600/30 font-bold'
                  : 'text-indigo-300 hover:text-white bg-indigo-950/40 hover:bg-indigo-900/40 border border-indigo-500/30'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5 text-indigo-300" />
              <span>AI 生成・診断 (Gemini Flash Lite)</span>
            </button>
          </div>

          <span className="text-[10px] font-mono text-slate-500 hidden sm:inline uppercase tracking-wider">
            {activeTab === 'motion'
              ? 'TIMING & TRANSFORM'
              : activeTab === 'visual'
              ? 'DECOR & ELEVATION'
              : 'GEMINI 3.5 FLASH LITE'}
          </span>
        </div>

        {activeTab === 'ai' ? (
          <AiMotionAssistant
            config={config}
            onApplyGeneratedConfig={handleApplyGeneratedConfig}
            onSelectPreset={onSelectPreset}
          />
        ) : activeTab === 'motion' ? (
          <div className="space-y-5" id="motion-detailed-settings-group">
            {/* プリセット固有パラメータ */}
            <div className="bg-slate-900/40 border border-slate-800/80 rounded-xl p-4 space-y-4">
              <div className="flex items-center justify-between pb-1 border-b border-slate-800/60">
                <span className="text-xs font-bold text-indigo-300 flex items-center gap-1.5 font-mono">
                  <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
                  <span>{currentPresetDetail.name} 固有パラメータ</span>
                </span>
                <span className="text-[10px] text-slate-500 font-mono tracking-wider uppercase">Keyframe Specs</span>
              </div>

              {config.preset === 'fadeUp' && (
                <div className="space-y-4">
                  <AccessibleSlider
                    id="slider-translateY"
                    label="上下の移動距離"
                    cssProp="transform: translateY()"
                    value={config.translateY}
                    defaultValue={defaults.translateY}
                    min={4}
                    max={60}
                    step={2}
                    unit="px"
                    onChange={(v) => updateConfig('translateY', v)}
                    helpText="通知が下から浮き上がる初期オフセット距離。大きすぎると大げさになります。"
                  />
                  <AccessibleSlider
                    id="slider-initialOpacity"
                    label="開始時の透明度"
                    cssProp="opacity (0%)"
                    value={config.initialOpacity}
                    defaultValue={defaults.initialOpacity}
                    min={0}
                    max={1}
                    step={0.05}
                    onChange={(v) => updateConfig('initialOpacity', v)}
                    helpText="出現前の透明度。通常は0（完全透明）から開始します。"
                  />
                </div>
              )}

              {config.preset === 'popIn' && (
                <div className="space-y-4">
                  <AccessibleSlider
                    id="slider-initialScale"
                    label="開始時の拡大率"
                    cssProp="transform: scale()"
                    value={config.initialScale}
                    defaultValue={defaults.initialScale}
                    min={0.5}
                    max={1.5}
                    step={0.02}
                    onChange={(v) => updateConfig('initialScale', v)}
                    helpText="拡大アニメーション開始時のサイズ。0.94付近だと控えめで上質なスナップ感になります。"
                  />
                  <AccessibleSlider
                    id="slider-initialOpacity"
                    label="開始時の透明度"
                    cssProp="opacity (0%)"
                    value={config.initialOpacity}
                    defaultValue={defaults.initialOpacity}
                    min={0}
                    max={1}
                    step={0.05}
                    onChange={(v) => updateConfig('initialOpacity', v)}
                    helpText="出現前の透明度。"
                  />
                </div>
              )}

              {config.preset === 'slideIn' && (
                <div className="space-y-4">
                  <AccessibleSlider
                    id="slider-translateX"
                    label="横の移動距離"
                    cssProp="transform: translateX()"
                    value={config.translateX}
                    defaultValue={defaults.translateX}
                    min={8}
                    max={120}
                    step={4}
                    unit="px"
                    onChange={(v) => updateConfig('translateX', v)}
                    helpText="右端から滑り込む距離。距離が長すぎると画面外から飛び込む印象を与えます。"
                  />
                  <AccessibleSlider
                    id="slider-initialOpacity"
                    label="開始時の透明度"
                    cssProp="opacity (0%)"
                    value={config.initialOpacity}
                    defaultValue={defaults.initialOpacity}
                    min={0}
                    max={1}
                    step={0.05}
                    onChange={(v) => updateConfig('initialOpacity', v)}
                    helpText="出現前の透明度。"
                  />
                </div>
              )}

              {config.preset === 'gentleShake' && (
                <div className="space-y-4">
                  <AccessibleSlider
                    id="slider-shakeDistance"
                    label="横揺れ幅"
                    cssProp="translateX offset"
                    value={config.shakeDistance}
                    defaultValue={defaults.shakeDistance}
                    min={2}
                    max={16}
                    step={1}
                    unit="px"
                    onChange={(v) => updateConfig('shakeDistance', v)}
                    helpText="警告時に左右に揺れる最大振幅。"
                  />
                  <AccessibleSlider
                    id="slider-shakeRotate"
                    label="回転角度"
                    cssProp="rotate offset"
                    value={config.shakeRotate}
                    defaultValue={defaults.shakeRotate}
                    min={0.5}
                    max={6}
                    step={0.5}
                    unit="deg"
                    onChange={(v) => updateConfig('shakeRotate', v)}
                    helpText="揺れのリアリティを出すための微細な傾き。"
                  />
                  <AccessibleSlider
                    id="slider-initialOpacity"
                    label="開始時の透明度"
                    cssProp="opacity (0%)"
                    value={config.initialOpacity}
                    defaultValue={defaults.initialOpacity}
                    min={0}
                    max={1}
                    step={0.05}
                    onChange={(v) => updateConfig('initialOpacity', v)}
                    helpText="出現前の透明度。"
                  />
                </div>
              )}
            </div>

            {/* 共通アニメーション設定 */}
            <div className="space-y-4">
              <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block font-mono">
                Animation Settings（共通プロパティ）
              </label>

              {/* duration & delay */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <AccessibleSlider
                  id="slider-duration"
                  label="duration (再生時間)"
                  cssProp="animation-duration"
                  value={config.duration}
                  defaultValue={defaults.duration}
                  min={100}
                  max={2000}
                  step={20}
                  unit="ms"
                  onChange={(v) => updateConfig('duration', v)}
                  helpText="動き全体にかける時間。通知UIの目安は250〜450ms。"
                />

                <AccessibleSlider
                  id="slider-delay"
                  label="delay (開始遅延)"
                  cssProp="animation-delay"
                  value={config.delay}
                  defaultValue={defaults.delay}
                  min={0}
                  max={1000}
                  step={50}
                  unit="ms"
                  onChange={(v) => updateConfig('delay', v)}
                  helpText="トリガーから動き始めるまでの遅延時間。"
                />
              </div>

              {/* timing-function (イージング) */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs mb-1">
                  <div className="flex items-center gap-1.5">
                    <label className="text-slate-300 font-medium">timing-function <span className="text-slate-500">(加速・減速)</span></label>
                  </div>
                  <span className="text-[11px] text-indigo-400 font-mono">{config.timingFunction}</span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
                  {timingFunctionOptions.map((opt) => (
                    <button
                      key={opt.value}
                      id={`timing-btn-${opt.value}`}
                      type="button"
                      onClick={() => updateConfig('timingFunction', opt.value)}
                      className={`p-2 rounded-lg border text-left text-xs transition-all cursor-pointer ${
                        config.timingFunction === opt.value
                          ? 'bg-indigo-500/10 border-indigo-500 text-indigo-200 ring-1 ring-indigo-500/30 font-semibold'
                          : 'bg-slate-800/40 border-slate-700/60 text-slate-400 hover:text-slate-200 hover:border-slate-600'
                      }`}
                    >
                      <span className="font-mono text-xs block font-semibold">{opt.label}</span>
                      <span className="text-[10px] text-slate-500 block leading-tight">{opt.desc}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* iteration-count & direction */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* iteration-count */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <label className="text-slate-300 font-medium">iteration-count <span className="text-slate-500">(回数)</span></label>
                  </div>

                  <div className="grid grid-cols-2 gap-1.5">
                    {iterationCountOptions.map((opt) => (
                      <button
                        key={opt.value}
                        id={`iteration-btn-${opt.value}`}
                        type="button"
                        onClick={() => updateConfig('iterationCount', opt.value)}
                        className={`px-2.5 py-1.5 rounded-lg border text-xs text-center transition-all cursor-pointer ${
                          config.iterationCount === opt.value
                            ? 'bg-indigo-500/10 border-indigo-500 text-indigo-200 font-semibold ring-1 ring-indigo-500/30'
                            : 'bg-slate-800/40 border-slate-700/60 text-slate-400 hover:text-slate-200'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>

                  {config.iterationCount === 'infinite' && (
                    <div className="p-2 bg-amber-950/40 border border-amber-800/40 rounded-lg text-[11px] text-amber-300 flex items-start gap-1.5">
                      <AlertTriangle className="w-3.5 h-3.5 flex-shrink-0 mt-0.5 text-amber-400" />
                      <span>
                        <strong>注意：</strong>
                        通知が常時動き続けると、ユーザーの集中を阻害するため実際のUIでは非推奨です。
                      </span>
                    </div>
                  )}
                </div>

                {/* direction */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <label className="text-slate-300 font-medium">direction <span className="text-slate-500">(向き)</span></label>
                  </div>

                  <div className="grid grid-cols-3 gap-1.5">
                    {directionOptions.map((opt) => (
                      <button
                        key={opt.value}
                        id={`direction-btn-${opt.value}`}
                        type="button"
                        onClick={() => updateConfig('direction', opt.value)}
                        className={`px-2 py-1.5 rounded-lg border text-xs text-center transition-all cursor-pointer ${
                          config.direction === opt.value
                            ? 'bg-indigo-500/10 border-indigo-500 text-indigo-200 font-semibold ring-1 ring-indigo-500/30'
                            : 'bg-slate-800/40 border-slate-700/60 text-slate-400 hover:text-slate-200'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                  <p className="text-[10px] text-slate-500">
                    {directionOptions.find((d) => d.value === config.direction)?.desc}
                  </p>
                </div>
              </div>

              {/* fill-mode */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs mb-1">
                  <label className="text-slate-300 font-medium">fill-mode <span className="text-slate-500">(終了後の状態)</span></label>
                  <span className="text-[11px] text-indigo-400 font-mono">{config.fillMode}</span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                  {fillModeOptions.map((opt) => (
                    <button
                      key={opt.value}
                      id={`fillmode-btn-${opt.value}`}
                      type="button"
                      onClick={() => updateConfig('fillMode', opt.value)}
                      className={`p-2 rounded-lg border text-left text-xs transition-all cursor-pointer ${
                        config.fillMode === opt.value
                          ? 'border-indigo-500/50 bg-indigo-500/10 text-indigo-300 font-semibold ring-1 ring-indigo-500/30'
                          : 'border-slate-700 bg-slate-800/50 text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      <span className="font-mono text-xs font-semibold block">{opt.label}</span>
                      <span className="text-[10px] text-slate-500 block leading-tight">{opt.desc}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        ) : (
          /* 見た目設定（第一弾とのつながり） */
          <div className="space-y-5" id="visual-settings-group">
            <div className="p-3 bg-indigo-950/30 border border-indigo-500/30 rounded-xl text-xs text-indigo-200">
              <span className="font-semibold block mb-0.5 font-mono text-[10px] tracking-wider uppercase text-indigo-400">
                Vol.01 CSS Decor Lab Integration
              </span>
              通知カードの「可読性」と「浮遊感」を担保するため、角丸（border-radius）、影（box-shadow）、ブラー（backdrop-filter）の視覚階層を整えます。
            </div>

            {/* テーマ / 背景色 */}
            <div className="space-y-2">
              <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block font-mono">
                Visual Theme（背景テーマ）
              </label>
              <div className="grid grid-cols-3 sm:grid-cols-5 gap-2">
                {[
                  { id: 'slate', name: 'Slate Dark', color: 'bg-slate-800' },
                  { id: 'light', name: 'Light Solid', color: 'bg-slate-100' },
                  { id: 'midnight', name: 'Midnight', color: 'bg-slate-950' },
                  { id: 'emerald', name: 'Forest Dark', color: 'bg-emerald-950' },
                  { id: 'indigo', name: 'Deep Indigo', color: 'bg-indigo-950' },
                ].map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    id={`theme-btn-${t.id}`}
                    onClick={() => updateConfig('theme', t.id as any)}
                    className={`p-2 rounded-xl border text-center transition-all flex flex-col items-center gap-1.5 cursor-pointer ${
                      config.theme === t.id
                        ? 'border-indigo-500 bg-indigo-500/10 ring-1 ring-indigo-500/40 text-white'
                        : 'border-slate-800 bg-slate-800/30 text-slate-400 hover:border-slate-700'
                    }`}
                  >
                    <div className={`w-5 h-5 rounded-full border border-white/20 ${t.color}`} />
                    <span className="text-[11px] font-medium leading-tight text-slate-200">{t.name}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* アクセントカラー */}
            <div className="space-y-2">
              <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block font-mono">
                Accent Color（ステータスカラー）
              </label>
              <div className="flex items-center gap-2 flex-wrap">
                {[
                  { id: 'emerald', name: '成功 (Emerald)', bg: 'bg-emerald-500' },
                  { id: 'blue', name: '情報 (Sky Blue)', bg: 'bg-sky-500' },
                  { id: 'amber', name: '警告 (Amber)', bg: 'bg-amber-500' },
                  { id: 'rose', name: 'エラー (Rose)', bg: 'bg-rose-500' },
                  { id: 'violet', name: '特別 (Violet)', bg: 'bg-indigo-500' },
                ].map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    id={`accent-btn-${c.id}`}
                    onClick={() => updateConfig('accentColor', c.id as any)}
                    className={`px-3 py-1.5 rounded-lg border text-xs flex items-center gap-2 transition-all cursor-pointer ${
                      config.accentColor === c.id
                        ? 'border-indigo-500 bg-indigo-500/10 text-white ring-1 ring-indigo-500/40 font-semibold'
                        : 'border-slate-800 bg-slate-800/30 text-slate-400 hover:border-slate-700'
                    }`}
                  >
                    <span className={`w-2.5 h-2.5 rounded-full ${c.bg}`} />
                    <span>{c.name}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* 角丸と枠線 */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <AccessibleSlider
                id="slider-borderRadius"
                label="角丸の丸み"
                cssProp="border-radius"
                value={config.borderRadius}
                defaultValue={12}
                min={0}
                max={24}
                step={2}
                unit="px"
                onChange={(v) => updateConfig('borderRadius', v)}
                note="[Vol.01 補足] 角丸の大きさで通知の柔らかさと洗練度を制御します。"
              />

              <AccessibleSlider
                id="slider-borderWidth"
                label="枠線の太さ"
                cssProp="border-width"
                value={config.borderWidth}
                defaultValue={1}
                min={0}
                max={2}
                step={1}
                unit="px"
                onChange={(v) => updateConfig('borderWidth', v)}
                note="[Vol.01 補足] 薄いボーダーで背景とのコントラストと境界を担保します。"
              />
            </div>

            {/* 影の強さ & ブラー */}
            <div className="space-y-3">
              <div>
                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block mb-2 font-mono">
                  box-shadow（影の強さ・深度）
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-1.5">
                  {[
                    { id: 'none', label: 'none' },
                    { id: 'subtle', label: 'subtle' },
                    { id: 'medium', label: 'medium' },
                    { id: 'strong', label: 'strong' },
                    { id: 'glow', label: 'glow' },
                  ].map((s) => (
                    <button
                      key={s.id}
                      type="button"
                      id={`shadow-btn-${s.id}`}
                      onClick={() => updateConfig('shadowIntensity', s.id as any)}
                      className={`px-2 py-1.5 rounded-lg border text-xs text-center transition-all cursor-pointer font-mono ${
                        config.shadowIntensity === s.id
                          ? 'bg-indigo-500/10 border-indigo-500 text-indigo-300 font-semibold ring-1 ring-indigo-500/40'
                          : 'bg-slate-800/40 border-slate-700/60 text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      {s.label}
                    </button>
                  ))}
                </div>
              </div>

              <AccessibleSlider
                id="slider-backdropBlur"
                label="すりガラス効果（ブラー）"
                cssProp="backdrop-filter: blur()"
                value={config.backdropBlur}
                defaultValue={8}
                min={0}
                max={16}
                step={2}
                unit="px"
                onChange={(v) => updateConfig('backdropBlur', v)}
                note="[Vol.01 補足] 背景ブラーは控えめ（4〜10px）にし、通知文字の可読性を最優先します。"
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

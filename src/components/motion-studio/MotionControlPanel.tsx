import React, { useState } from 'react';
import {
  MotionConfig,
  MotionPresetDetail,
  MotionPresetId,
  ExitPresetId,
  TimingFunction,
  AnimationIterationCount,
  AnimationDirection,
  AnimationFillMode,
  AccentColor,
  ThemeType,
  ShadowIntensity,
} from '../../types';
import {
  MOTION_PRESETS,
  EXIT_PRESETS,
  ACCENT_COLOR_DEFINITIONS,
  TIMING_FUNCTION_EXPLANATIONS,
  PROPERTY_GUIDE_MAP,
  EXCESSIVE_MOTION_EXAMPLES,
} from '../../data/motionPresets';
import { AccessibleSlider } from '../common/AccessibleSlider';
import { HelpTooltip } from '../common/HelpTooltip';
import { AiMotionAssistant } from './AiMotionAssistant';
import { AdvancedAnimationPreview } from './AdvancedAnimationPreview';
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
  ArrowRight,
  LogOut,
  Timer,
  Info,
  Flame,
  RotateCcw,
} from 'lucide-react';

interface MotionControlPanelProps {
  config: MotionConfig;
  onConfigChange: (newConfig: MotionConfig) => void;
  onSelectPreset: (presetId: MotionPresetId) => void;
  onActivePropertyChange?: (info: { title: string; target: string; tip: string } | null) => void;
  onRequestExitPreview?: () => void;
  reducedMotion?: boolean;
}

export const MotionControlPanel: React.FC<MotionControlPanelProps> = ({
  config,
  onConfigChange,
  onSelectPreset,
  onActivePropertyChange,
  onRequestExitPreview,
  reducedMotion = false,
}) => {
  const [activeTab, setActiveTab] = useState<'lifecycle' | 'visual' | 'advanced' | 'excessive' | 'ai'>('lifecycle');
  const [activeExcessiveId, setActiveExcessiveId] = useState<string | null>(null);
  const currentPresetDetail = MOTION_PRESETS[config.preset];

  // プリセット切替
  const handlePresetSelect = (id: MotionPresetId) => {
    onSelectPreset(id);
    setActiveExcessiveId(null);
    notifyPropertyHelp('preset');
  };

  const updateConfig = <K extends keyof MotionConfig>(key: K, value: MotionConfig[K]) => {
    onConfigChange({
      ...config,
      [key]: value,
    });
    notifyPropertyHelp(key as string);
  };

  // やりすぎ設定を試す
  const handleApplyExcessive = (example: typeof EXCESSIVE_MOTION_EXAMPLES[0]) => {
    setActiveExcessiveId(example.id);
    onConfigChange({
      ...config,
      ...example.configOverrides,
    });
  };

  // 推奨設定に戻す
  const handleResetToPresetDefault = () => {
    setActiveExcessiveId(null);
    onConfigChange({
      ...MOTION_PRESETS[config.preset].defaultConfig,
      accentColor: config.accentColor,
      theme: config.theme,
    });
  };

  const notifyPropertyHelp = (key: string) => {
    if (onActivePropertyChange && PROPERTY_GUIDE_MAP[key]) {
      onActivePropertyChange(PROPERTY_GUIDE_MAP[key]);
      setTimeout(() => {
        onActivePropertyChange(null);
      }, 4000);
    }
  };

  const timingFunctionOptions: { value: TimingFunction; label: string; desc: string }[] = [
    { value: 'ease-out', label: 'ease-out', desc: '徐々に減速（UI出現に最適）' },
    { value: 'ease-in-out', label: 'ease-in-out', desc: '加減速（往復・揺れ向け）' },
    { value: 'ease', label: 'ease', desc: '標準的な滑らかさ' },
    { value: 'ease-in', label: 'ease-in', desc: '徐々に加速（退出向け）' },
    { value: 'linear', label: 'linear', desc: '等速（機械的な動き）' },
  ];

  const iterationCountOptions: { value: AnimationIterationCount; label: string; isExperiment?: boolean }[] = [
    { value: '1', label: '1回（推奨）' },
    { value: '2', label: '2回', isExperiment: true },
    { value: '3', label: '3回', isExperiment: true },
    { value: 'infinite', label: 'infinite（無限）', isExperiment: true },
  ];

  const directionOptions: { value: AnimationDirection; label: string; desc: string; isExperiment?: boolean }[] = [
    { value: 'normal', label: 'normal', desc: '通常順方向' },
    { value: 'reverse', label: 'reverse', desc: '逆再生', isExperiment: true },
    { value: 'alternate', label: 'alternate', desc: '往復反転', isExperiment: true },
  ];

  const fillModeOptions: { value: AnimationFillMode; label: string; desc: string; isCaution?: boolean }[] = [
    { value: 'forwards', label: 'forwards', desc: '終了後に到達キーフレームを保持（UI標準推奨）' },
    { value: 'none', label: 'none', desc: '終了後はアニメーション外の通常CSSへ復帰', isCaution: true },
    { value: 'backwards', label: 'backwards', desc: '開始遅延中に開始側キーフレームを適用' },
    { value: 'both', label: 'both', desc: '遅延中の開始側適用 ＋ 終了後の到達側保持' },
  ];

  const holdDurationOptions: { value: number; label: string; desc: string }[] = [
    { value: 2000, label: '2秒 (短い)', desc: '簡単な通知・クイック操作' },
    { value: 3000, label: '3秒 (推奨)', desc: '一般的なトースト通知の標準' },
    { value: 5000, label: '5秒 (長め)', desc: 'メッセージがやや長い場合' },
    { value: 8000, label: '8秒 (じっくり)', desc: '重要・慎重に読ませたい通知' },
    { value: 0, label: '手動で閉じる', desc: '✕ボタンを押すまで常時維持（自動退出なし）' },
  ];

  const exitPresetList: { id: ExitPresetId; label: string; desc: string }[] = [
    { id: 'fadeOut', label: 'Fade Out', desc: 'その場で自然に消滅' },
    { id: 'slideOutRight', label: 'Slide Out Right', desc: '右へ滑り抜けて消滅' },
    { id: 'fadeDown', label: 'Fade Down', desc: '少し下に沈んで消滅' },
    { id: 'scaleDown', label: 'Scale Down', desc: '奥へ小さくすぼんで消滅' },
  ];

  const presetList = [
    { id: 'fadeUp' as MotionPresetId, name: 'Calm Fade Up', jp: '穏やかな表示', icon: MoveUp },
    { id: 'popIn' as MotionPresetId, name: 'Pop In', jp: '強調表示', icon: Maximize2 },
    { id: 'slideIn' as MotionPresetId, name: 'Slide In', jp: '到着を伝える', icon: MoveRight },
    { id: 'gentleShake' as MotionPresetId, name: 'Gentle Shake', jp: '注意を促す', icon: Activity },
  ];

  const accentColors: AccentColor[] = ['indigo', 'emerald', 'blue', 'amber', 'rose', 'violet'];

  return (
    <div
      className="bg-[#111827] border border-slate-800 rounded-2xl p-5 sm:p-6 space-y-6 shadow-xl"
      id="motion-control-panel"
    >
      {/* 1. 出現プリセット選択 */}
      <div>
        <div className="flex items-center justify-between mb-2.5">
          <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest font-mono flex items-center gap-1.5">
            <Zap className="w-3.5 h-3.5 text-indigo-400" />
            <span>1. Enter Presets（出現プリセット設計）</span>
          </label>
          <span className="text-[10px] text-slate-400 font-mono">Step 1 of Lifecycle</span>
        </div>

        <div className="grid grid-cols-2 gap-2.5" role="radiogroup" aria-label="モーションプリセット">
          {presetList.map((item) => {
            const isSelected = config.preset === item.id;
            const ItemIcon = item.icon;
            return (
              <button
                key={item.id}
                id={`preset-btn-${item.id}`}
                type="button"
                role="radio"
                aria-checked={isSelected}
                onClick={() => handlePresetSelect(item.id)}
                className={`p-3 rounded-xl border text-left transition-all cursor-pointer flex items-start gap-2.5 ${
                  isSelected
                    ? 'border-indigo-500 bg-indigo-500/10 ring-2 ring-indigo-500/30 shadow-md shadow-indigo-500/15'
                    : 'border-slate-800 bg-slate-800/40 hover:border-slate-700 hover:bg-slate-800/80'
                }`}
              >
                <div
                  className={`w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0 ${
                    isSelected ? 'bg-indigo-600 text-white' : 'bg-slate-700/60 text-slate-400'
                  }`}
                >
                  <ItemIcon className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <span className={`block text-xs font-bold ${isSelected ? 'text-indigo-300' : 'text-slate-200'}`}>
                    {item.name}
                  </span>
                  <span className="block text-[10px] text-slate-400 leading-tight mt-0.5">
                    {item.jp}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* タブナビゲーション */}
      <div className="flex border-b border-slate-800 gap-1 pb-1 flex-wrap">
        <button
          type="button"
          id="tab-btn-lifecycle"
          onClick={() => setActiveTab('lifecycle')}
          className={`flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-t-lg transition-colors cursor-pointer ${
            activeTab === 'lifecycle'
              ? 'text-indigo-400 border-b-2 border-indigo-400 bg-indigo-500/10'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/40'
          }`}
        >
          <Clock className="w-3.5 h-3.5" />
          <span>ライフサイクル</span>
        </button>

        <button
          type="button"
          id="tab-btn-visual"
          onClick={() => setActiveTab('visual')}
          className={`flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-t-lg transition-colors cursor-pointer ${
            activeTab === 'visual'
              ? 'text-indigo-400 border-b-2 border-indigo-400 bg-indigo-500/10'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/40'
          }`}
        >
          <Palette className="w-3.5 h-3.5" />
          <span>アクセント & 装飾</span>
        </button>

        <button
          type="button"
          id="tab-btn-advanced"
          onClick={() => setActiveTab('advanced')}
          className={`flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-t-lg transition-colors cursor-pointer ${
            activeTab === 'advanced'
              ? 'text-indigo-400 border-b-2 border-indigo-400 bg-indigo-500/10'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/40'
          }`}
        >
          <Sliders className="w-3.5 h-3.5" />
          <span>詳細CSSプロパティ</span>
        </button>

        <button
          type="button"
          id="tab-btn-excessive"
          onClick={() => setActiveTab('excessive')}
          className={`flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-t-lg transition-colors cursor-pointer ${
            activeTab === 'excessive'
              ? 'text-rose-400 border-b-2 border-rose-400 bg-rose-500/10'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/40'
          }`}
        >
          <Flame className="w-3.5 h-3.5 text-rose-400" />
          <span>やりすぎ比較</span>
        </button>

        <button
          type="button"
          id="tab-btn-ai"
          onClick={() => setActiveTab('ai')}
          className={`flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-t-lg transition-colors cursor-pointer sm:ml-auto ${
            activeTab === 'ai'
              ? 'text-purple-400 border-b-2 border-purple-400 bg-purple-500/10'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/40'
          }`}
        >
          <Sparkles className="w-3.5 h-3.5 text-purple-400" />
          <span>AI アシスタント</span>
        </button>
      </div>

      {/* タブ 1: ライフサイクル（出現・維持・退出） */}
      {activeTab === 'lifecycle' && (
        <div className="space-y-6">
          {/* 1. 出現 (Enter) パラメータ */}
          <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800 space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-slate-800">
              <h4 className="text-xs font-bold text-emerald-400 flex items-center gap-1.5 font-mono uppercase">
                <span className="w-2 h-2 rounded-full bg-emerald-400" />
                Phase 1: 出現アニメーション (Enter)
              </h4>
              <span className="text-[10px] text-slate-400">@keyframes {config.preset}</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <AccessibleSlider
                id="control-duration"
                label="出現時間 (duration)"
                value={config.duration}
                min={100}
                max={1200}
                step={20}
                unit="ms"
                onChange={(val) => updateConfig('duration', val)}
                description="250ms〜400ms が自然で心地よい出現の目安"
              />

              <AccessibleSlider
                id="control-delay"
                label="開始遅延 (delay)"
                value={config.delay}
                min={0}
                max={800}
                step={20}
                unit="ms"
                onChange={(val) => updateConfig('delay', val)}
                description="トリガーから動き始めるまでの待ち時間"
              />
            </div>

            {/* イージング選択 */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs font-semibold text-slate-300">
                  イージング (timing-function)
                </label>
                <span className="text-[10px] text-indigo-400 font-mono">
                  {config.timingFunction}
                </span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
                {timingFunctionOptions.map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => updateConfig('timingFunction', opt.value)}
                    className={`px-2.5 py-1.5 text-xs rounded-lg border text-left transition-all cursor-pointer ${
                      config.timingFunction === opt.value
                        ? 'bg-indigo-600/30 border-indigo-500 text-white font-semibold'
                        : 'bg-slate-800/40 border-slate-700/50 text-slate-300 hover:bg-slate-800'
                    }`}
                  >
                    <span className="font-mono text-[11px] block">{opt.label}</span>
                    <span className="text-[9px] text-slate-400 block leading-tight">{opt.desc}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* プリセット固有パラメータ */}
            <div className="pt-2 border-t border-slate-800">
              {config.preset === 'fadeUp' && (
                <AccessibleSlider
                  id="control-translate-y"
                  label="垂直移動量 (translateY)"
                  value={config.translateY}
                  min={4}
                  max={60}
                  step={2}
                  unit="px"
                  onChange={(val) => updateConfig('translateY', val)}
                  description="下から浮き上がる距離（12〜20px 推奨）"
                />
              )}

              {config.preset === 'popIn' && (
                <AccessibleSlider
                  id="control-initial-scale"
                  label="初期縮小率 (scale)"
                  value={config.initialScale}
                  min={0.6}
                  max={1.4}
                  step={0.02}
                  onChange={(val) => updateConfig('initialScale', val)}
                  description="0.90〜0.95 付近がスナップ感のある推奨値"
                />
              )}

              {config.preset === 'slideIn' && (
                <AccessibleSlider
                  id="control-translate-x"
                  label="水平移動量 (translateX)"
                  value={config.translateX}
                  min={8}
                  max={100}
                  step={4}
                  unit="px"
                  onChange={(val) => updateConfig('translateX', val)}
                  description="右側から滑り込む距離（24〜40px 推奨）"
                />
              )}

              {config.preset === 'gentleShake' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <AccessibleSlider
                    id="control-shake-distance"
                    label="揺れ幅 (shakeDistance)"
                    value={config.shakeDistance}
                    min={2}
                    max={16}
                    step={1}
                    unit="px"
                    onChange={(val) => updateConfig('shakeDistance', val)}
                    description="左右の振動幅（3〜6px 推奨）"
                  />
                  <AccessibleSlider
                    id="control-shake-rotate"
                    label="回転角度 (shakeRotate)"
                    value={config.shakeRotate}
                    min={0.5}
                    max={5}
                    step={0.5}
                    unit="deg"
                    onChange={(val) => updateConfig('shakeRotate', val)}
                    description="わずかな傾き角度"
                  />
                </div>
              )}
            </div>
          </div>

          {/* 2. 表示維持 (Hold / Display Duration) */}
          <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800 space-y-3">
            <div className="flex items-center justify-between pb-2 border-b border-slate-800">
              <h4 className="text-xs font-bold text-sky-400 flex items-center gap-1.5 font-mono uppercase">
                <span className="w-2 h-2 rounded-full bg-sky-400" />
                Phase 2: 表示維持時間 (Display Duration / Hold)
              </h4>
              <span className="text-[10px] text-slate-400">進行バー連動</span>
            </div>

            <p className="text-[11px] text-slate-400 leading-relaxed">
              ユーザーが通知メッセージを読むための滞在時間です。この時間の経過とともにカード下部の進行バーが減少し、完了後に退出アニメーションへ移行します。
            </p>

            {config.holdDuration === 0 && (
              <div className="p-2 rounded-lg bg-sky-950/40 border border-sky-500/30 text-[11px] text-sky-300 flex items-center gap-2">
                <Info className="w-3.5 h-3.5 text-sky-400 flex-shrink-0" />
                <span>「手動で閉じる」が選択されています。通知カード右上の ✕ ボタン、または Phase 3 の「退出をテスト」で退出を実行できます。</span>
              </div>
            )}

            {config.iterationCount === 'infinite' && (
              <div className="p-2 rounded-lg bg-amber-950/40 border border-amber-500/30 text-[11px] text-amber-300 flex items-center gap-2">
                <Info className="w-3.5 h-3.5 text-amber-400 flex-shrink-0" />
                <span>出現が「infinite（無限）」に設定されているため、自動で維持・退出へ進みません。カード右上の ✕ ボタン、または「退出をテスト」で退出を実行できます。</span>
              </div>
            )}

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {holdDurationOptions.map((opt) => {
                const isSelected = config.holdDuration === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => updateConfig('holdDuration', opt.value)}
                    className={`p-2.5 rounded-lg border text-left transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-sky-600/20 border-sky-500 text-white ring-1 ring-sky-500/40'
                        : 'bg-slate-800/40 border-slate-700/50 text-slate-300 hover:bg-slate-800'
                    }`}
                  >
                    <span className={`block text-xs font-bold ${isSelected ? 'text-sky-300' : 'text-slate-200'}`}>
                      {opt.label}
                    </span>
                    <span className="block text-[10px] text-slate-400 mt-0.5 leading-tight">
                      {opt.desc}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 3. 退出 (Exit) パラメータ */}
          <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800 space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-slate-800 flex-wrap gap-2">
              <h4 className="text-xs font-bold text-rose-400 flex items-center gap-1.5 font-mono uppercase">
                <span className="w-2 h-2 rounded-full bg-rose-400" />
                Phase 3: 退出アニメーション (Exit)
              </h4>
              <div className="flex items-center gap-2">
                {onRequestExitPreview && (
                  <button
                    type="button"
                    id="test-exit-animation-btn"
                    onClick={onRequestExitPreview}
                    className="px-2.5 py-1 bg-rose-600/30 hover:bg-rose-600/50 text-rose-200 border border-rose-500/40 rounded-lg text-xs font-semibold flex items-center gap-1 cursor-pointer transition-all active:scale-95 shadow-sm"
                    title="現在の退出アニメーションを単体でテスト再生"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span>退出をテスト</span>
                  </button>
                )}
                <span className="text-[10px] text-slate-400">閉じる/タイムアウト時</span>
              </div>
            </div>

            {/* 退出プリセット */}
            <div>
              <label className="text-xs font-semibold text-slate-300 block mb-1.5">
                退出スタイル (exitPreset)
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {exitPresetList.map((item) => {
                  const isSelected = config.exitPreset === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => updateConfig('exitPreset', item.id)}
                      className={`p-2.5 rounded-lg border text-left transition-all cursor-pointer ${
                        isSelected
                          ? 'bg-rose-600/20 border-rose-500 text-white ring-1 ring-rose-500/40'
                          : 'bg-slate-800/40 border-slate-700/50 text-slate-300 hover:bg-slate-800'
                      }`}
                    >
                      <span className={`block text-xs font-bold ${isSelected ? 'text-rose-300' : 'text-slate-200'}`}>
                        {item.label}
                      </span>
                      <span className="block text-[10px] text-slate-400 mt-0.5 leading-tight">
                        {item.desc}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 退出時間 */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <AccessibleSlider
                id="control-exit-duration"
                label="退出時間 (exit duration)"
                value={config.exitDuration}
                min={100}
                max={600}
                step={20}
                unit="ms"
                onChange={(val) => updateConfig('exitDuration', val)}
                description="出現時間より少し短め（200〜300ms）が小気味よい退出になります"
              />

              <div>
                <label className="text-xs font-semibold text-slate-300 block mb-1.5">
                  退出イージング (exit timing)
                </label>
                <div className="flex gap-2">
                  {(['ease-in', 'ease-out', 'ease-in-out'] as TimingFunction[]).map((tf) => (
                    <button
                      key={tf}
                      type="button"
                      onClick={() => updateConfig('exitTimingFunction', tf)}
                      className={`flex-1 py-1.5 text-xs font-mono rounded-lg border transition-all cursor-pointer ${
                        config.exitTimingFunction === tf
                          ? 'bg-rose-600/30 border-rose-500 text-white font-bold'
                          : 'bg-slate-800/40 border-slate-700/50 text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      {tf}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* タブ 2: アクセント & 装飾 (Visual Basics) */}
      {activeTab === 'visual' && (
        <div className="space-y-5">
          {/* accentColor の選択 */}
          <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800 space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-white flex items-center gap-2">
                <Palette className="w-4 h-4 text-indigo-400" />
                <span>アクセントカラー (accentColor)</span>
              </label>
              <span className="text-[10px] font-mono text-indigo-300">
                {ACCENT_COLOR_DEFINITIONS[config.accentColor]?.label}
              </span>
            </div>

            {/* この値がどの部分に効くかの補足 */}
            <div className="p-2.5 rounded-lg bg-indigo-950/40 border border-indigo-500/20 text-[11px] text-indigo-200/90 leading-relaxed">
              💡 <strong>反映対象：</strong> アイコンの枠と背景、アクションボタン（元に戻す等）、滞在時間の進行バー、上部のアクセントボーダーライン、および生成CSSの <code>--accent-color</code> に適用されます。
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {accentColors.map((colKey) => {
                const item = ACCENT_COLOR_DEFINITIONS[colKey];
                const isSelected = config.accentColor === colKey;
                return (
                  <button
                    key={colKey}
                    type="button"
                    onClick={() => updateConfig('accentColor', colKey)}
                    className={`p-2.5 rounded-lg border text-left transition-all cursor-pointer flex items-center gap-2.5 ${
                      isSelected
                        ? 'border-indigo-400 bg-slate-800 ring-2 ring-indigo-500/30'
                        : 'border-slate-800 bg-slate-800/40 hover:bg-slate-800/70 hover:border-slate-700'
                    }`}
                  >
                    <span
                      className="w-4 h-4 rounded-full flex-shrink-0 shadow-sm"
                      style={{ backgroundColor: item.hex }}
                    />
                    <div className="min-w-0">
                      <span className="text-xs font-semibold text-slate-200 block truncate">
                        {item.label.split(' ')[0]}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* テーマと外観 */}
          <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800 space-y-4">
            <div>
              <label className="text-xs font-bold text-slate-300 block mb-2">
                カード背景テーマ (theme)
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                {(
                  [
                    { id: 'slate', name: 'Dark Slate' },
                    { id: 'light', name: 'Clean Light' },
                    { id: 'midnight', name: 'Midnight' },
                    { id: 'emerald', name: 'Deep Emerald' },
                    { id: 'indigo', name: 'Deep Indigo' },
                  ] as { id: ThemeType; name: string }[]
                ).map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => updateConfig('theme', t.id)}
                    className={`py-1.5 px-2 text-xs rounded-lg border text-center transition-all cursor-pointer ${
                      config.theme === t.id
                        ? 'bg-indigo-600 text-white font-semibold border-indigo-500'
                        : 'bg-slate-800/40 border-slate-700 text-slate-300 hover:bg-slate-800'
                    }`}
                  >
                    {t.name}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-4 pt-2 border-t border-slate-800">
              <AccessibleSlider
                id="control-border-radius"
                label="角丸 (border-radius)"
                value={config.borderRadius}
                min={0}
                max={24}
                step={2}
                unit="px"
                onChange={(val) => updateConfig('borderRadius', val)}
                description="10〜16px で現代的なカード形状になります"
              />

              <AccessibleSlider
                id="control-backdrop-blur"
                label="背景ブラー (backdrop-filter)"
                value={config.backdropBlur}
                min={0}
                max={16}
                step={2}
                unit="px"
                onChange={(val) => updateConfig('backdropBlur', val)}
                description="ガラスのような質感（すりガラス効果。背後の文字や図形がぼやけます）"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-semibold text-slate-300 block mb-1.5">
                  影の強度 (box-shadow)
                </label>
                <div className="flex gap-1.5">
                  {(['none', 'subtle', 'medium', 'strong', 'glow'] as ShadowIntensity[]).map((sh) => (
                    <button
                      key={sh}
                      type="button"
                      onClick={() => updateConfig('shadowIntensity', sh)}
                      className={`flex-1 py-1 text-[11px] font-mono rounded border transition-all cursor-pointer ${
                        config.shadowIntensity === sh
                          ? 'bg-indigo-600 border-indigo-500 text-white font-bold'
                          : 'bg-slate-800/40 border-slate-700 text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      {sh}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-300 block mb-1.5">
                  境界線幅 (border-width)
                </label>
                <div className="flex gap-2">
                  {[0, 1, 2].map((bw) => (
                    <button
                      key={bw}
                      type="button"
                      onClick={() => updateConfig('borderWidth', bw)}
                      className={`flex-1 py-1 text-xs font-mono rounded border transition-all cursor-pointer ${
                        config.borderWidth === bw
                          ? 'bg-indigo-600 border-indigo-500 text-white font-bold'
                          : 'bg-slate-800/40 border-slate-700 text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      {bw}px
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* タブ 3: 詳細CSSプロパティ（iteration, direction, fill-mode, delay） */}
      {activeTab === 'advanced' && (
        <div className="space-y-5">
          {/* 独立したリアルタイムCSS実験プレビュー */}
          <AdvancedAnimationPreview
            config={config}
            onConfigChange={onConfigChange}
            reducedMotion={reducedMotion}
          />

          {/* 高度なパラメータ操作群 */}
          <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800 space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-slate-800">
              <h4 className="text-xs font-bold text-white flex items-center gap-2">
                <Sliders className="w-4 h-4 text-indigo-400" />
                <span>高度なアニメーションプロパティ調整</span>
              </h4>
              <span className="text-[10px] text-slate-400 font-mono">Parameters</span>
            </div>

            {/* iterationCount */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs font-semibold text-slate-300">
                  繰り返し回数 (animation-iteration-count)
                </label>
                <span className="text-[10px] text-indigo-400 font-mono">{config.iterationCount}</span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {iterationCountOptions.map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => updateConfig('iterationCount', opt.value)}
                    className={`p-2 rounded-lg border text-center transition-all cursor-pointer ${
                      config.iterationCount === opt.value
                        ? 'bg-indigo-600/30 border-indigo-500 text-white font-bold'
                        : 'bg-slate-800/40 border-slate-700/50 text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    <span className="text-xs block">{opt.label}</span>
                    {opt.isExperiment && (
                      <span className="text-[9px] text-amber-400 block mt-0.5">⚠️ 実験用</span>
                    )}
                  </button>
                ))}
              </div>
              {config.iterationCount === 'infinite' && (
                <div className="mt-2 p-2 rounded bg-amber-950/60 border border-amber-600/50 text-[11px] text-amber-200 flex items-center gap-1.5">
                  <AlertTriangle className="w-3.5 h-3.5 text-amber-400 flex-shrink-0" />
                  <span>
                    <strong>[実験用・通常UI非推奨]:</strong> 通知が永久に点滅・移動し続けるため、ローディングスピナー等を除き通常UI通知では非推奨です。
                  </span>
                </div>
              )}
            </div>

            {/* direction */}
            <div className="pt-2 border-t border-slate-800">
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs font-semibold text-slate-300">
                  再生方向 (animation-direction)
                </label>
                <span className="text-[10px] text-indigo-400 font-mono">{config.direction}</span>
              </div>
              <div className="grid grid-cols-3 gap-2">
                {directionOptions.map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => updateConfig('direction', opt.value)}
                    className={`p-2 rounded-lg border text-center transition-all cursor-pointer ${
                      config.direction === opt.value
                        ? 'bg-indigo-600/30 border-indigo-500 text-white font-bold'
                        : 'bg-slate-800/40 border-slate-700/50 text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    <span className="text-xs font-mono block">{opt.label}</span>
                    <span className="text-[9px] text-slate-400 block mt-0.5">{opt.desc}</span>
                  </button>
                ))}
              </div>
              {config.direction === 'reverse' && (
                <div className="mt-2 p-2 rounded bg-amber-950/60 border border-amber-600/50 text-[11px] text-amber-200 flex items-center gap-1.5">
                  <AlertTriangle className="w-3.5 h-3.5 text-amber-400 flex-shrink-0" />
                  <span>
                    <strong>[実験用]:</strong> 出現キーフレーム（Enter）が100%から0%へ逆向きに再生されます。これはExitキーフレームへ切り替わるのではなく、Enter用キーフレームを逆再生している点にご注意ください。
                  </span>
                </div>
              )}
            </div>

            {/* fillMode */}
            <div className="pt-2 border-t border-slate-800">
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs font-semibold text-slate-300">
                  確定スタイル保持 (animation-fill-mode)
                </label>
                <span className="text-[10px] text-indigo-400 font-mono">{config.fillMode}</span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {fillModeOptions.map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => updateConfig('fillMode', opt.value)}
                    className={`p-2 rounded-lg border text-left transition-all cursor-pointer ${
                      config.fillMode === opt.value
                        ? 'bg-indigo-600/30 border-indigo-500 text-white font-bold'
                        : 'bg-slate-800/40 border-slate-700/50 text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    <span className="text-xs font-mono block">{opt.label}</span>
                    <span className="text-[9px] text-slate-400 block mt-0.5 leading-tight">{opt.desc}</span>
                  </button>
                ))}
              </div>
              {config.fillMode === 'none' && (
                <div className="mt-2 p-2 rounded bg-amber-950/60 border border-amber-600/50 text-[11px] text-amber-200 flex items-center gap-1.5">
                  <AlertTriangle className="w-3.5 h-3.5 text-amber-400 flex-shrink-0" />
                  <span>
                    <strong>[通常UI非推奨]:</strong> アニメーション終了後に要素本来の通常CSSへ復帰するため、通知が突然初期位置や透明状態へ戻り、チラついて消える原因になります。通常のUIでは <code>forwards</code> を推奨します。
                  </span>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* タブ 4: やりすぎ比較（Excessive Motion Comparison） */}
      {activeTab === 'excessive' && (
        <div className="space-y-4">
          <div className="p-3.5 rounded-xl bg-rose-950/40 border border-rose-500/30 space-y-1.5">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-bold text-rose-300 flex items-center gap-1.5 font-mono">
                <Flame className="w-4 h-4 text-rose-400" />
                <span>やりすぎ比較（技術的に可能 ≠ 優れたUX）</span>
              </h4>
              {activeExcessiveId && (
                <button
                  type="button"
                  id="reset-excessive-all-btn"
                  onClick={handleResetToPresetDefault}
                  className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded text-[11px] font-semibold flex items-center gap-1 transition-all cursor-pointer border border-slate-700"
                >
                  <RotateCcw className="w-3 h-3 text-indigo-400" />
                  <span>推奨値へ戻す</span>
                </button>
              )}
            </div>
            <p className="text-[11px] text-rose-200/80 leading-relaxed">
              CSSアニメーションは大きな数値や無限ループも自由に指定できますが、実際のプロダクトではユーザーの集中を奪い、認知負荷を高めてしまいます。「やりすぎな例」をプレビューで試して、適切な加減を学びましょう。
            </p>
          </div>

          <div className="space-y-3">
            {EXCESSIVE_MOTION_EXAMPLES.map((item) => {
              const isActive = activeExcessiveId === item.id;
              return (
                <div
                  key={item.id}
                  className={`p-3.5 rounded-xl border transition-all ${
                    isActive
                      ? 'border-rose-500 bg-rose-950/20 ring-1 ring-rose-500/40 shadow-lg'
                      : 'border-slate-800 bg-slate-900/60 hover:border-slate-700'
                  }`}
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-2">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-white">{item.title}</span>
                        {isActive && (
                          <span className="text-[9px] font-mono font-bold px-1.5 py-0.5 rounded bg-rose-500/20 text-rose-300 border border-rose-500/40 animate-pulse">
                            プレビュー適用中
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-2 mt-0.5">
                        <span className="text-[10px] font-mono text-slate-400">{item.badProperty}:</span>
                        <code className="text-[10px] font-mono text-rose-300 bg-slate-950 px-1.5 py-0.5 rounded border border-slate-800">
                          {item.badValue}
                        </code>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 self-start sm:self-auto flex-shrink-0">
                      <button
                        type="button"
                        id={`try-excessive-btn-${item.id}`}
                        onClick={() => handleApplyExcessive(item)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer flex items-center gap-1 ${
                          isActive
                            ? 'bg-rose-600 text-white shadow-md shadow-rose-600/30 ring-2 ring-rose-400'
                            : 'bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700'
                        }`}
                      >
                        <Flame className="w-3.5 h-3.5 text-rose-400" />
                        <span>{isActive ? '再生中（再試行）' : '試す'}</span>
                      </button>

                      {isActive && (
                        <button
                          type="button"
                          onClick={handleResetToPresetDefault}
                          className="px-2.5 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg text-xs font-medium transition-all flex items-center gap-1 border border-slate-700 cursor-pointer"
                          title="プリセットの初期推奨値に戻す"
                        >
                          <RotateCcw className="w-3 h-3" />
                          <span className="hidden sm:inline">戻す</span>
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="p-2.5 rounded-lg bg-[#090d16] border border-slate-800/80 text-[11px] space-y-1">
                    <p className="text-slate-300 leading-snug">
                      <strong className="text-rose-400 font-mono text-[10px] uppercase mr-1">弊害:</strong>
                      {item.whyBad}
                    </p>
                    <p className="text-slate-400 text-[10px]">
                      <span className="text-indigo-400 font-semibold">実感ポイント: </span>
                      {item.reason}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* タブ 5: AI アシスタント */}
      {activeTab === 'ai' && (
        <AiMotionAssistant
          currentConfig={config}
          onApplyGeneratedConfig={(newConfig) => {
            onConfigChange(newConfig);
            setActiveTab('lifecycle');
          }}
        />
      )}
    </div>
  );
};

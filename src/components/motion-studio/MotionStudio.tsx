import React, { useState } from 'react';
import { MotionConfig, MotionPresetId } from '../../types';
import { MOTION_PRESETS } from '../../data/motionPresets';
import { MotionHero } from './MotionHero';
import { MotionPreviewStage } from './MotionPreviewStage';
import { MotionControlPanel } from './MotionControlPanel';
import { MotionCodeViewer } from './MotionCodeViewer';
import { MotionPatternsSection } from '../patterns/MotionPatternsSection';

interface MotionStudioProps {
  reducedMotion: boolean;
}

export const MotionStudio: React.FC<MotionStudioProps> = ({ reducedMotion }) => {
  const initialPresetId: MotionPresetId = 'fadeUp';
  const [config, setConfig] = useState<MotionConfig>(
    MOTION_PRESETS[initialPresetId].defaultConfig
  );
  const [exitPreviewRequestKey, setExitPreviewRequestKey] = useState<number>(0);
  const [activePropertyTip, setActivePropertyTip] = useState<{
    title: string;
    target: string;
    tip: string;
  } | null>(null);

  const currentPresetDetail = MOTION_PRESETS[config.preset];

  // プリセット切り替え時（推奨デフォルト値に更新しつつ、現在のテーマは保持）
  const handleSelectPreset = (presetId: MotionPresetId) => {
    const preset = MOTION_PRESETS[presetId];
    setConfig({
      ...preset.defaultConfig,
      theme: config.theme,
      accentColor: preset.defaultConfig.accentColor,
      borderRadius: config.borderRadius,
      shadowIntensity: config.shadowIntensity,
      borderWidth: config.borderWidth,
      backdropBlur: config.backdropBlur,
    });
  };

  // 再生ボタン
  const handleReplay = () => {
    // Stage側で key トリガーまたは内部ハンドラが実行される
  };

  // 退出のみをプレビューするトリガー
  const handleRequestExitPreview = () => {
    setExitPreviewRequestKey((prev) => prev + 1);
  };

  // リセットボタン（現在のプリセットの推奨値へ戻す）
  const handleReset = () => {
    setConfig(currentPresetDetail.defaultConfig);
  };

  return (
    <div className="space-y-10 pb-16" id="motion-studio-container">
      {/* 1. 見出しエリア */}
      <MotionHero currentPreset={currentPresetDetail} />

      {/* 2 & 3. プレビューと操作パネル（PC: 2カラム、モバイル: 縦並び） */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* ライブプレビューエリア (5 cols on lg) */}
        <div className="lg:col-span-6 xl:col-span-5 space-y-4 lg:sticky lg:top-20">
          <div className="flex items-center justify-between">
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-400 font-mono">
              2. ライブプレビュー (Live Stage)
            </h2>
            <span className="text-[11px] text-indigo-300 font-medium">出現・維持・退出サイクル</span>
          </div>

          <MotionPreviewStage
            config={config}
            currentPreset={currentPresetDetail}
            onReplay={handleReplay}
            onReset={handleReset}
            reducedMotion={reducedMotion}
            activePropertyTip={activePropertyTip}
            exitPreviewRequestKey={exitPreviewRequestKey}
          />
        </div>

        {/* 操作パネル (7 cols on lg) */}
        <div className="lg:col-span-6 xl:col-span-7 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-400 font-mono">
              3. モーション & ライフサイクル操作パネル
            </h2>
            <span className="text-[11px] text-slate-400">リアルタイム調整</span>
          </div>

          <MotionControlPanel
            config={config}
            onConfigChange={setConfig}
            onSelectPreset={handleSelectPreset}
            onActivePropertyChange={setActivePropertyTip}
            onRequestExitPreview={handleRequestExitPreview}
            reducedMotion={reducedMotion}
          />
        </div>
      </div>

      {/* 4. CSSコードエリア */}
      <div className="pt-2">
        <MotionCodeViewer config={config} />
      </div>

      {/* 5. 状態変化に追従するモーション（Transition小展示セクション） */}
      <MotionPatternsSection reducedMotion={reducedMotion} />
    </div>
  );
};

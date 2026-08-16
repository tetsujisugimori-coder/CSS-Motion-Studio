import React, { useState, useEffect } from 'react';
import { MotionConfig, MotionPresetId } from '../../types';
import { MOTION_PRESETS } from '../../data/motionPresets';
import { MotionHero } from './MotionHero';
import { MotionPreviewStage } from './MotionPreviewStage';
import { MotionControlPanel } from './MotionControlPanel';
import { MotionCodeViewer } from './MotionCodeViewer';

interface MotionStudioProps {
  reducedMotion: boolean;
}

export const MotionStudio: React.FC<MotionStudioProps> = ({ reducedMotion }) => {
  const initialPresetId: MotionPresetId = 'fadeUp';
  const [config, setConfig] = useState<MotionConfig>(
    MOTION_PRESETS[initialPresetId].defaultConfig
  );
  const [isVisible, setIsVisible] = useState<boolean>(true);
  const [animationKey, setAnimationKey] = useState<number>(0);

  const currentPresetDetail = MOTION_PRESETS[config.preset];

  // プリセット切り替え時
  const handleSelectPreset = (presetId: MotionPresetId) => {
    const preset = MOTION_PRESETS[presetId];
    setConfig({
      ...preset.defaultConfig,
      // 現在の見た目テーマ設定は引き継ぎつつ、アニメーション値をプリセット推奨値に切り替え
      theme: config.theme,
      accentColor: preset.defaultConfig.accentColor,
      borderRadius: config.borderRadius,
      shadowIntensity: config.shadowIntensity,
      borderWidth: config.borderWidth,
      backdropBlur: config.backdropBlur,
    });
    setIsVisible(true);
    setAnimationKey((prev) => prev + 1);
  };

  // 再生ボタン
  const handleReplay = () => {
    setIsVisible(true);
    setAnimationKey((prev) => prev + 1);
  };

  // リセットボタン（現在のプリセットの推奨値へ戻す）
  const handleReset = () => {
    setConfig(currentPresetDetail.defaultConfig);
    setIsVisible(true);
    setAnimationKey((prev) => prev + 1);
  };

  // 閉じるボタン
  const handleClose = () => {
    setIsVisible(false);
  };

  return (
    <div className="space-y-6 pb-12" id="motion-studio-container">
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
            <span className="text-[11px] text-indigo-300">実機挙動シミュレーション</span>
          </div>

          <MotionPreviewStage
            config={config}
            currentPreset={currentPresetDetail}
            isVisible={isVisible}
            onClose={handleClose}
            onReplay={handleReplay}
            onReset={handleReset}
            animationKey={animationKey}
            reducedMotion={reducedMotion}
          />
        </div>

        {/* 操作パネル (7 cols on lg) */}
        <div className="lg:col-span-6 xl:col-span-7 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-400 font-mono">
              3. モーション & スタイル操作パネル
            </h2>
            <span className="text-[11px] text-slate-400">リアルタイム調整</span>
          </div>

          <MotionControlPanel
            config={config}
            onConfigChange={setConfig}
            onSelectPreset={handleSelectPreset}
          />
        </div>
      </div>

      {/* 4. CSSコードエリア */}
      <div className="pt-2">
        <MotionCodeViewer config={config} />
      </div>
    </div>
  );
};

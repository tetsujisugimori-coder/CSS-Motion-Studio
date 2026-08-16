import { MotionConfig, ExitPresetId } from '../types';
import { ACCENT_COLOR_DEFINITIONS } from '../data/motionPresets';

/**
 * 出現アニメーション用の @keyframes CSS を生成
 */
export function generateEnterKeyframesCss(config: MotionConfig): string {
  const { preset, translateY, initialScale, translateX, shakeDistance, shakeRotate, initialOpacity } = config;

  switch (preset) {
    case 'fadeUp':
      return `@keyframes notifyEnterFadeUp {
  0% {
    opacity: ${initialOpacity};
    transform: translateY(${translateY}px);
  }
  100% {
    opacity: 1;
    transform: translateY(0);
  }
}`;

    case 'popIn':
      return `@keyframes notifyEnterPopIn {
  0% {
    opacity: ${initialOpacity};
    transform: scale(${initialScale});
  }
  100% {
    opacity: 1;
    transform: scale(1);
  }
}`;

    case 'slideIn':
      return `@keyframes notifyEnterSlideIn {
  0% {
    opacity: ${initialOpacity};
    transform: translateX(${translateX}px);
  }
  100% {
    opacity: 1;
    transform: translateX(0);
  }
}`;

    case 'gentleShake':
      return `@keyframes notifyEnterGentleShake {
  0% {
    opacity: ${initialOpacity};
    transform: translateX(0) rotate(0deg);
  }
  20% {
    opacity: 1;
    transform: translateX(-${shakeDistance}px) rotate(-${shakeRotate}deg);
  }
  40% {
    transform: translateX(${shakeDistance}px) rotate(${shakeRotate}deg);
  }
  60% {
    transform: translateX(-${Math.max(1, Math.round(shakeDistance / 2))}px) rotate(-${(shakeRotate / 2).toFixed(1)}deg);
  }
  80% {
    transform: translateX(${Math.max(1, Math.round(shakeDistance / 2))}px) rotate(${(shakeRotate / 2).toFixed(1)}deg);
  }
  100% {
    opacity: 1;
    transform: translateX(0) rotate(0deg);
  }
}`;
  }
}

/**
 * 退出アニメーション用の @keyframes CSS を生成
 */
export function generateExitKeyframesCss(exitPreset: ExitPresetId): string {
  switch (exitPreset) {
    case 'fadeOut':
      return `@keyframes notifyExitFadeOut {
  0% {
    opacity: 1;
    transform: translateY(0);
  }
  100% {
    opacity: 0;
    transform: translateY(0);
  }
}`;

    case 'slideOutRight':
      return `@keyframes notifyExitSlideOutRight {
  0% {
    opacity: 1;
    transform: translateX(0);
  }
  100% {
    opacity: 0;
    transform: translateX(60px);
  }
}`;

    case 'fadeDown':
      return `@keyframes notifyExitFadeDown {
  0% {
    opacity: 1;
    transform: translateY(0);
  }
  100% {
    opacity: 0;
    transform: translateY(20px);
  }
}`;

    case 'scaleDown':
      return `@keyframes notifyExitScaleDown {
  0% {
    opacity: 1;
    transform: scale(1);
  }
  100% {
    opacity: 0;
    transform: scale(0.9);
  }
}`;
  }
}

/**
 * 出現・維持・退出の全動的 Keyframes CSS
 */
export function generateAllKeyframesCss(config: MotionConfig): string {
  const enterKeyframes = generateEnterKeyframesCss(config);
  const exitKeyframes = generateExitKeyframesCss(config.exitPreset);

  const progressKeyframe = `@keyframes notifyProgressBar {
  0% {
    width: 100%;
  }
  100% {
    width: 0%;
  }
}`;

  return `${enterKeyframes}\n\n${exitKeyframes}\n\n${progressKeyframe}`;
}

export function getEnterKeyframeName(preset: MotionConfig['preset']): string {
  switch (preset) {
    case 'fadeUp':
      return 'notifyEnterFadeUp';
    case 'popIn':
      return 'notifyEnterPopIn';
    case 'slideIn':
      return 'notifyEnterSlideIn';
    case 'gentleShake':
      return 'notifyEnterGentleShake';
  }
}

export function getExitKeyframeName(exitPreset: ExitPresetId): string {
  switch (exitPreset) {
    case 'fadeOut':
      return 'notifyExitFadeOut';
    case 'slideOutRight':
      return 'notifyExitSlideOutRight';
    case 'fadeDown':
      return 'notifyExitFadeDown';
    case 'scaleDown':
      return 'notifyExitScaleDown';
  }
}

export function getShadowCssValue(intensity: MotionConfig['shadowIntensity']): string {
  switch (intensity) {
    case 'none':
      return 'none';
    case 'subtle':
      return '0 4px 12px -2px rgba(0, 0, 0, 0.25)';
    case 'medium':
      return '0 10px 25px -5px rgba(0, 0, 0, 0.35), 0 8px 10px -6px rgba(0, 0, 0, 0.25)';
    case 'strong':
      return '0 20px 35px -8px rgba(0, 0, 0, 0.5), 0 12px 16px -8px rgba(0, 0, 0, 0.4)';
    case 'glow':
      return '0 0 24px -4px var(--accent-glow, rgba(99, 102, 241, 0.4)), 0 8px 20px -4px rgba(0, 0, 0, 0.4)';
  }
}

/**
 * 完成された CSS コード文字列を生成
 */
export function generateNotificationCss(
  config: MotionConfig,
  format: 'split' | 'shorthand' = 'split'
): string {
  const enterKeyframeName = getEnterKeyframeName(config.preset);
  const exitKeyframeName = getExitKeyframeName(config.exitPreset);
  const allKeyframes = generateAllKeyframesCss(config);
  const shadowValue = getShadowCssValue(config.shadowIntensity);
  const accentDef = ACCENT_COLOR_DEFINITIONS[config.accentColor] || ACCENT_COLOR_DEFINITIONS.indigo;

  const enterAnimationProp =
    format === 'split'
      ? `  /* 出現アニメーション (Enter) */
  animation-name: ${enterKeyframeName};
  animation-duration: ${config.duration}ms;
  animation-timing-function: ${config.timingFunction};
  animation-delay: ${config.delay}ms;
  animation-iteration-count: ${config.iterationCount};
  animation-direction: ${config.direction};
  animation-fill-mode: ${config.fillMode};`
      : `  /* 出現アニメーション (Enter Shorthand) */
  /* [name] [duration] [timing-function] [delay] [iteration-count] [direction] [fill-mode] */
  animation: ${enterKeyframeName} ${config.duration}ms ${config.timingFunction} ${config.delay}ms ${config.iterationCount} ${config.direction} ${config.fillMode};`;

  const exitAnimationProp =
    format === 'split'
      ? `  /* 退出アニメーション (Exit) */
  animation-name: ${exitKeyframeName};
  animation-duration: ${config.exitDuration}ms;
  animation-timing-function: ${config.exitTimingFunction};
  animation-fill-mode: forwards;`
      : `  /* 退出アニメーション (Exit Shorthand) */
  animation: ${exitKeyframeName} ${config.exitDuration}ms ${config.exitTimingFunction} 0ms 1 normal forwards;`;

  return `/* ==========================================================================
   EXHIBIT 03: Notification Motion Lab - Production CSS
   Lifecycle: Enter (出現) -> Hold (維持) -> Exit (退出)
   ========================================================================== */

/* 1. CSS カスタムプロパティ (アクセントカラー・テーマトークン) */
:root {
  --accent-color: ${accentDef.hex};           /* アイコン枠・ボタン・進行バー・ライン */
  --accent-bg: ${accentDef.bgSubtle};         /* アイコン薄背景 */
  --accent-border: ${accentDef.borderSubtle}; /* アイコン境界・ボタン枠 */
  --accent-glow: ${accentDef.glow};           /* グローシャドウ */
}

/* 2. 通知カードの基本スタイル */
.notification-card {
  position: relative;
  display: flex;
  align-items: flex-start;
  gap: 14px;
  max-width: 380px;
  width: 100%;
  padding: 16px;
  border-radius: ${config.borderRadius}px;
  background: rgba(30, 41, 59, 0.90);
  backdrop-filter: blur(${config.backdropBlur}px);
  -webkit-backdrop-filter: blur(${config.backdropBlur}px);
  border: ${config.borderWidth}px solid rgba(255, 255, 255, 0.12);
  border-top: 2px solid var(--accent-color); /* 上部アクセントライン */
  box-shadow: ${shadowValue};
  color: #f8fafc;
  overflow: hidden;
  will-change: transform, opacity;
}

/* 3. ライフサイクル状態クラス */
/* 3-1. 出現 (Enter) */
.notification-card.is-entering {
${enterAnimationProp}
}

/* 3-2. 表示維持 (Hold) */
.notification-card.is-holding {
  opacity: 1;
  transform: none;
}

/* 3-3. 退出 (Exit) */
.notification-card.is-exiting {
${exitAnimationProp}
}

/* 4. アクセントカラー連携コンポーネント */
.notification-icon-box {
  width: 36px;
  height: 36px;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  background: var(--accent-bg);
  border: 1px solid var(--accent-border);
  color: var(--accent-color);
}

.notification-action-btn {
  background: var(--accent-color);
  color: #ffffff;
  padding: 4px 10px;
  border-radius: 6px;
  font-size: 11px;
  font-weight: 600;
  border: none;
  cursor: pointer;
  transition: opacity 0.15s ease, transform 0.15s ease;
}
.notification-action-btn:hover {
  opacity: 0.9;
  transform: translateY(-1px);
}

/* 5. 表示維持プログレスバー (滞在時間を可視化) */
.notification-progress-bar-container {
  position: absolute;
  bottom: 0;
  left: 0;
  width: 100%;
  height: 3px;
  background: rgba(255, 255, 255, 0.08);
}

.notification-progress-bar {
  height: 100%;
  background: var(--accent-color);
  ${
    config.holdDuration > 0
      ? `animation: notifyProgressBar ${config.holdDuration}ms linear 1 forwards;`
      : 'width: 100%;'
  }
}

/* 6. @keyframes 定義 */
${allKeyframes}

/* 7. アクセシビリティ (prefers-reduced-motion: reduce) */
@media (prefers-reduced-motion: reduce) {
  .notification-card.is-entering,
  .notification-card.is-exiting {
    animation: none !important;
    transform: none !important;
    opacity: 1 !important;
  }
  .notification-progress-bar {
    animation: none !important;
  }
}`;
}

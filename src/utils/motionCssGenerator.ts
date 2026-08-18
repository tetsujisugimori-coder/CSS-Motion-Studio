import { MotionConfig, ExitPresetId } from '../types';
import { ACCENT_COLOR_DEFINITIONS } from '../data/motionPresets';

export type MotionKeyframeNamespace = 'public' | 'stage' | 'advanced';

/**
 * プリセットと名前空間に応じた出現用キーフレーム名を取得
 */
export function getEnterKeyframeName(
  preset: MotionConfig['preset'],
  namespace: MotionKeyframeNamespace = 'public'
): string {
  switch (preset) {
    case 'fadeUp':
      if (namespace === 'stage') return 'motionStageEnterFadeUp';
      if (namespace === 'advanced') return 'advancedPreviewEnterFadeUp';
      return 'notifyEnterFadeUp';
    case 'popIn':
      if (namespace === 'stage') return 'motionStageEnterPopIn';
      if (namespace === 'advanced') return 'advancedPreviewEnterPopIn';
      return 'notifyEnterPopIn';
    case 'slideIn':
      if (namespace === 'stage') return 'motionStageEnterSlideIn';
      if (namespace === 'advanced') return 'advancedPreviewEnterSlideIn';
      return 'notifyEnterSlideIn';
    case 'gentleShake':
      if (namespace === 'stage') return 'motionStageEnterGentleShake';
      if (namespace === 'advanced') return 'advancedPreviewEnterGentleShake';
      return 'notifyEnterGentleShake';
  }
}

/**
 * 退出プリセットと名前空間に応じた退出用キーフレーム名を取得
 */
export function getExitKeyframeName(
  exitPreset: ExitPresetId,
  namespace: MotionKeyframeNamespace = 'public'
): string {
  switch (exitPreset) {
    case 'fadeOut':
      if (namespace === 'stage') return 'motionStageExitFadeOut';
      if (namespace === 'advanced') return 'advancedPreviewExitFadeOut';
      return 'notifyExitFadeOut';
    case 'slideOutRight':
      if (namespace === 'stage') return 'motionStageExitSlideOutRight';
      if (namespace === 'advanced') return 'advancedPreviewExitSlideOutRight';
      return 'notifyExitSlideOutRight';
    case 'fadeDown':
      if (namespace === 'stage') return 'motionStageExitFadeDown';
      if (namespace === 'advanced') return 'advancedPreviewExitFadeDown';
      return 'notifyExitFadeDown';
    case 'scaleDown':
      if (namespace === 'stage') return 'motionStageExitScaleDown';
      if (namespace === 'advanced') return 'advancedPreviewExitScaleDown';
      return 'notifyExitScaleDown';
  }
}

/**
 * プログレスバー用キーフレーム名を取得
 */
export function getProgressBarKeyframeName(namespace: MotionKeyframeNamespace = 'public'): string {
  if (namespace === 'stage') return 'motionStageProgressBar';
  if (namespace === 'advanced') return 'advancedProgressBar';
  return 'notifyProgressBar';
}

/**
 * 出現アニメーション用の @keyframes CSS を生成
 */
export function generateEnterKeyframesCss(
  config: MotionConfig,
  namespace: MotionKeyframeNamespace = 'public'
): string {
  const { preset, translateY, initialScale, translateX, shakeDistance, shakeRotate, initialOpacity } = config;
  const keyframeName = getEnterKeyframeName(preset, namespace);

  switch (preset) {
    case 'fadeUp':
      return `@keyframes ${keyframeName} {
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
      return `@keyframes ${keyframeName} {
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
      return `@keyframes ${keyframeName} {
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
      return `@keyframes ${keyframeName} {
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
export function generateExitKeyframesCss(
  exitPreset: ExitPresetId,
  namespace: MotionKeyframeNamespace = 'public'
): string {
  const keyframeName = getExitKeyframeName(exitPreset, namespace);

  switch (exitPreset) {
    case 'fadeOut':
      return `@keyframes ${keyframeName} {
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
      return `@keyframes ${keyframeName} {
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
      return `@keyframes ${keyframeName} {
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
      return `@keyframes ${keyframeName} {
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
export function generateAllKeyframesCss(
  config: MotionConfig,
  namespace: MotionKeyframeNamespace = 'public'
): string {
  const enterKeyframes = generateEnterKeyframesCss(config, namespace);
  const exitKeyframes = generateExitKeyframesCss(config.exitPreset, namespace);
  const progressBarName = getProgressBarKeyframeName(namespace);

  const progressKeyframe = `@keyframes ${progressBarName} {
  0% {
    width: 100%;
  }
  100% {
    width: 0%;
  }
}`;

  if (namespace === 'stage') {
    const reducedKeyframes = `@keyframes motionStageReducedEnter {
  from {
    opacity: 0;
  }
  to {
    opacity: 1;
  }
}

@keyframes motionStageReducedExit {
  from {
    opacity: 1;
  }
  to {
    opacity: 0;
  }
}`;
    return `${enterKeyframes}\n\n${exitKeyframes}\n\n${progressKeyframe}\n\n${reducedKeyframes}`;
  }

  return `${enterKeyframes}\n\n${exitKeyframes}\n\n${progressKeyframe}`;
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

/**
 * direction から開始側キーフレーム（0% または 100%）を判定
 */
export function getAnimationStartKeyframe(direction: MotionConfig['direction']): '0%' | '100%' {
  return direction === 'reverse' ? '100%' : '0%';
}

/**
 * direction と iterationCount から最終到達キーフレーム（0%、100%、または none (infinite)）を判定
 */
export function getAnimationEndKeyframe(
  direction: MotionConfig['direction'],
  iterationCount: MotionConfig['iterationCount']
): '0%' | '100%' | 'none (infinite)' {
  if (iterationCount === 'infinite') {
    return 'none (infinite)';
  }

  const count = parseInt(iterationCount, 10) || 1;

  if (direction === 'normal') {
    return '100%';
  }

  if (direction === 'reverse') {
    return '0%';
  }

  // alternate
  // 1回: 0% -> 100%
  // 2回: 0% -> 100% -> 0%
  // 3回: 0% -> 100% -> 0% -> 100%
  return count % 2 === 1 ? '100%' : '0%';
}

/**
 * 現在の高度なアニメーション組み合わせ（反復・方向・fill-mode・遅延）の解説文を自動生成
 */
export function describeAdvancedAnimationCombination(
  config: Pick<MotionConfig, 'iterationCount' | 'direction' | 'fillMode' | 'delay'>
): string {
  const { iterationCount, direction, fillMode, delay } = config;

  if (iterationCount === 'infinite') {
    const dirText =
      direction === 'normal'
        ? '順方向（0%→100%）'
        : direction === 'reverse'
        ? '逆方向（100%→0%）'
        : '往復反転（0%⇄100%）';
    const delayText =
      delay > 0
        ? `開始遅延（${delay}ms）${fillMode === 'backwards' || fillMode === 'both' ? '中は開始側キーフレームを適用し、' : 'を経て'}`
        : '';
    return `${delayText}${dirText}で停止するまで反復再生します。無限ループのため終了後の保持状態は発生しません。`;
  }

  const count = parseInt(iterationCount, 10) || 1;
  const startSide = getAnimationStartKeyframe(direction);
  const endSide = getAnimationEndKeyframe(direction, iterationCount);

  // 再生プロセスの説明
  let processText = '';
  if (direction === 'normal') {
    processText = `${startSide}から${endSide}へ${count === 1 ? '1回' : `${count}回`}再生し`;
  } else if (direction === 'reverse') {
    processText = `${startSide}から${endSide}へ逆方向に${count === 1 ? '1回' : `${count}回`}再生し`;
  } else {
    // alternate
    if (count === 1) {
      processText = '0%から100%へ1回再生（1回のためnormalと同等）し';
    } else if (count === 2) {
      processText = '順方向の後に逆方向を再生（0%→100%→0%）し';
    } else if (count === 3) {
      processText = '順→逆→順の3回を再生（0%→100%→0%→100%）し';
    } else {
      processText = `往復反転で${count}回再生（最終到達: ${endSide}）し`;
    }
  }

  // 終了後（fill-mode）の説明
  let endResultText = '';
  if (fillMode === 'forwards') {
    endResultText = `終了後は到達した${endSide}側を保持します。`;
  } else if (fillMode === 'none') {
    endResultText = '終了後は通常CSS（アニメーション外の指定値）へ戻ります。';
  } else if (fillMode === 'backwards') {
    endResultText = '終了後は通常CSSへ戻ります。';
  } else if (fillMode === 'both') {
    endResultText = `終了後は到達した${endSide}側を保持します。`;
  }

  // 開始遅延（delay）と backwards/both の影響
  let delayPrefix = '';
  if (delay > 0) {
    if (fillMode === 'backwards' || fillMode === 'both') {
      delayPrefix = `開始遅延（${delay}ms）中は開始側（${startSide}）のスタイルを適用し、`;
    } else {
      delayPrefix = `開始遅延（${delay}ms）を経て、`;
    }
  }

  return `${delayPrefix}${processText}、${endResultText}`;
}

/**
 * 現在の組み合わせで注意・解説すべきポイント一覧を取得
 */
export function getAdvancedCombinationNotices(
  config: Pick<MotionConfig, 'iterationCount' | 'direction' | 'fillMode' | 'delay'>
): { id: string; type: 'info' | 'warning'; title: string; message: string }[] {
  const notices: { id: string; type: 'info' | 'warning'; title: string; message: string }[] = [];

  // alternate + 1回
  if (config.direction === 'alternate' && config.iterationCount === '1') {
    notices.push({
      id: 'alternate-once',
      type: 'info',
      title: 'alternate × 1回',
      message:
        'alternateは反復ごとに方向を切り替えます。1回だけではnormalと同じ動きです。往復を確認するには2回以上を選択してください。',
    });
  }

  // reverse
  if (config.direction === 'reverse') {
    notices.push({
      id: 'reverse-enter',
      type: 'info',
      title: 'reverse（逆再生）の仕組み',
      message:
        '出現用キーフレームを逆向きに再生するため、表示状態から透明・移動状態へ向かいます。これはExit用キーフレームへ切り替わるのではなく、Enter用キーフレームを逆再生した結果です。',
    });
  }

  // delay = 0ms かつ backwards/both
  if (config.delay === 0 && (config.fillMode === 'backwards' || config.fillMode === 'both')) {
    notices.push({
      id: 'delay-zero-backwards',
      type: 'info',
      title: '開始遅延が0ms',
      message:
        '開始遅延が0msのため、backwardsによる遅延中のスタイルを目視できません。開始遅延を500ms以上にすると確認しやすくなります。',
    });
  }

  // fill-mode: none の補足
  if (config.fillMode === 'none') {
    notices.push({
      id: 'fill-mode-none-rule',
      type: 'info',
      title: 'fill-mode: none の挙動',
      message:
        'fill-mode: noneでは、アニメーション終了後に0%へ戻るのではなく、アニメーション外で指定された通常のCSSへ戻ります。',
    });
  }

  return notices;
}

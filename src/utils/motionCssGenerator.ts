import { MotionConfig } from '../types';

export function generateKeyframesCss(config: MotionConfig): string {
  const { preset, translateY, initialScale, translateX, shakeDistance, shakeRotate, initialOpacity } = config;

  switch (preset) {
    case 'fadeUp':
      return `@keyframes notifyFadeUp {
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
      return `@keyframes notifyPopIn {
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
      return `@keyframes notifySlideIn {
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
      return `@keyframes notifyGentleShake {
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

export function getKeyframeName(preset: MotionConfig['preset']): string {
  switch (preset) {
    case 'fadeUp':
      return 'notifyFadeUp';
    case 'popIn':
      return 'notifyPopIn';
    case 'slideIn':
      return 'notifySlideIn';
    case 'gentleShake':
      return 'notifyGentleShake';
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
      return '0 0 24px -4px rgba(99, 102, 241, 0.4), 0 8px 20px -4px rgba(0, 0, 0, 0.4)';
  }
}

export function generateNotificationCss(
  config: MotionConfig,
  format: 'split' | 'shorthand' = 'split'
): string {
  const keyframeName = getKeyframeName(config.preset);
  const keyframesCode = generateKeyframesCss(config);
  const shadowValue = getShadowCssValue(config.shadowIntensity);

  const animationProperties =
    format === 'split'
      ? `  /* === Animation Properties (個別指定) === */
  animation-name: ${keyframeName};
  animation-duration: ${config.duration}ms;
  animation-timing-function: ${config.timingFunction};
  animation-delay: ${config.delay}ms;
  animation-iteration-count: ${config.iterationCount};
  animation-direction: ${config.direction};
  animation-fill-mode: ${config.fillMode};
  will-change: transform, opacity;`
      : `  /* === Animation Shorthand (一括指定) === */
  /* [name] [duration] [timing-function] [delay] [iteration-count] [direction] [fill-mode] */
  animation: ${keyframeName} ${config.duration}ms ${config.timingFunction} ${config.delay}ms ${config.iterationCount} ${config.direction} ${config.fillMode};
  will-change: transform, opacity;`;

  return `/* 1. 通知カードの基本スタイル (Visual Basics) */
.notification-card {
  display: flex;
  align-items: flex-start;
  gap: 12px;
  max-width: 380px;
  width: 100%;
  padding: 16px;
  border-radius: ${config.borderRadius}px; /* Vol.01: 角丸設計 */
  background: rgba(30, 41, 59, 0.85);
  backdrop-filter: blur(${config.backdropBlur}px); /* Vol.01: 背景ブラー */
  border: ${config.borderWidth}px solid rgba(255, 255, 255, 0.12);
  box-shadow: ${shadowValue}; /* Vol.01: 影の階層設計 */
  color: #f8fafc;

${animationProperties}
}

/* 2. キーフレーム定義 (Keyframes Motion) */
${keyframesCode}

/* 3. アクセシビリティ対応 (Accessibility / Reduced Motion) */
@media (prefers-reduced-motion: reduce) {
  .notification-card {
    /* 視覚的負荷を軽減するため、移動や拡大を抑えて静的または短時間フェードに置換 */
    animation: none;
    opacity: 1;
    transform: none;
  }
}`;
}

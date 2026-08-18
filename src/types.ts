export type MotionPresetId = 'fadeUp' | 'popIn' | 'slideIn' | 'gentleShake';

export type ExitPresetId = 'fadeOut' | 'slideOutRight' | 'fadeDown' | 'scaleDown';

export type TimingFunction =
  | 'ease'
  | 'ease-in'
  | 'ease-out'
  | 'ease-in-out'
  | 'linear';

export type AnimationDirection = 'normal' | 'reverse' | 'alternate';

export type AnimationFillMode = 'none' | 'forwards' | 'backwards' | 'both';

export type AnimationIterationCount = '1' | '2' | '3' | 'infinite';

export type AccentColor = 'indigo' | 'emerald' | 'blue' | 'amber' | 'rose' | 'violet';

export type ThemeType = 'slate' | 'light' | 'midnight' | 'emerald' | 'indigo';

export type ShadowIntensity = 'none' | 'subtle' | 'medium' | 'strong' | 'glow';

export interface MotionConfig {
  // 1. 出現アニメーション (Enter)
  preset: MotionPresetId;
  duration: number; // 通常UI: 100〜1200ms、やりすぎ比較: 最大1500ms
  delay: number; // ms (0 - 1000)
  timingFunction: TimingFunction;
  iterationCount: AnimationIterationCount;
  direction: AnimationDirection;
  fillMode: AnimationFillMode;

  // プリセット固有パラメータ
  translateY: number; // px (4 - 60) for fadeUp
  initialScale: number; // (0.5 - 1.5) for popIn
  translateX: number; // px (8 - 120) for slideIn
  shakeDistance: number; // px (2 - 16) for gentleShake
  shakeRotate: number; // deg (0.5 - 6) for gentleShake
  initialOpacity: number; // 0 - 1

  // 2. 表示維持時間 (Hold Duration / Display Duration)
  // 0 = 自動で閉じない（手動のみ）、2000 = 2秒、3000 = 3秒、5000 = 5秒、8000 = 8秒
  holdDuration: number; // ms (0 | 2000 | 3000 | 5000 | 8000)

  // 3. 退出アニメーション (Exit)
  exitPreset: ExitPresetId;
  exitDuration: number; // ms (100 - 800)
  exitTimingFunction: TimingFunction;

  // 4. 見た目・アクセント設計
  theme: ThemeType;
  accentColor: AccentColor;
  borderRadius: number; // px (0 - 24)
  shadowIntensity: ShadowIntensity;
  borderWidth: number; // px (0 - 2)
  backdropBlur: number; // px (0 - 16)
}

export interface MotionPresetDetail {
  id: MotionPresetId;
  name: string;
  jpName: string;
  shortDesc: string;
  propertiesUsed: string[];
  purpose: string;
  caution: string;
  defaultConfig: MotionConfig;
}

export interface ExitPresetDetail {
  id: ExitPresetId;
  name: string;
  jpName: string;
  shortDesc: string;
}

export interface AccentColorDefinition {
  id: AccentColor;
  label: string;
  hex: string;
  bgSubtle: string;
  borderSubtle: string;
  ring: string;
  badge: string;
  glow: string;
  tailwindText: string;
}

// Side Drawer 用の設定型
export interface DrawerConfig {
  duration: number; // ms (150 - 600)
  timingFunction: TimingFunction;
  width: number; // px (260 - 400)
}

// Popover の起点
export type PopoverTransformOrigin =
  | 'top left'
  | 'top center'
  | 'top right'
  | 'center';

// Popover 用の設定型
export interface PopoverConfig {
  duration: number; // ms (100 - 450)
  timingFunction: TimingFunction;
  initialScale: number; // (0.8 - 0.98)
  initialOpacity: number; // (0 - 0.6)
  transformOrigin: PopoverTransformOrigin;
}

// やりすぎ設定（Excessive Motion）定義型
export interface ExcessiveMotionItem {
  id: string;
  title: string;
  badProperty: string;
  badValue: string;
  reason: string;
  whyBad: string;
  configOverrides: Partial<MotionConfig>;
}

